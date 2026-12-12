import { describe, it, expect } from 'vitest';
import {
  AidPassSandbox,
  createSeededSandbox,
  freshSession,
  parseVoucher,
} from '../src/lib/sandbox';
import { hex, randomSecret, unhex } from '../src/lib/encoding';
import { Contract, pureCircuits } from '../contracts/managed/aidpass/contract/index.js';
import { createCircuitContext, createConstructorContext } from '@midnight-ntwrk/compact-runtime';
import { witnesses } from '../contracts/witnesses';

describe('AidPass compiler-generated Compact contract', () => {
  it('claims privately, rejects repeat claims, redeems once, and survives replay', async () => {
    const engine = await createSeededSandbox();
    await engine.apply('claim', 'nethmi');
    const voucher = await engine.voucherFor('nethmi');
    expect(voucher).not.toBeNull();
    const before = engine.snapshot();
    await expect(engine.apply('claim', 'nethmi')).rejects.toThrow(/already claimed/);
    expect(engine.snapshot()).toEqual(before);
    await engine.apply('redeem', undefined, JSON.stringify(voucher));
    await expect(engine.apply('redeem', undefined, JSON.stringify(voucher))).rejects.toThrow(
      /already redeemed/,
    );
    expect(engine.snapshot().claimed).toBe(1);
    expect(engine.snapshot().redeemed).toBe(1);
    const publicJson = JSON.stringify(engine.snapshot());
    for (const student of engine.session.students) {
      expect(publicJson).not.toContain(student.secret);
      expect(publicJson).not.toContain(student.voucher);
      expect(publicJson).not.toContain(student.name);
    }
    const replayed = await new AidPassSandbox(
      JSON.parse(JSON.stringify(engine.session)),
    ).initialize();
    expect(replayed.snapshot()).toEqual(engine.snapshot());
  });

  it('rejects unapproved credentials and enforces issuer and merchant roles', async () => {
    const engine = await createSeededSandbox();
    await expect(engine.apply('claim', 'unregistered')).rejects.toThrow(/not in the approved/);
    await expect(
      engine.apply('closeCampaign', undefined, undefined, undefined, hex(randomSecret())),
    ).rejects.toThrow(/issuer authorisation/);
    await engine.apply('claim', 'kavindu');
    const voucher = await engine.voucherFor('kavindu');
    await expect(
      engine.apply('redeem', undefined, JSON.stringify(voucher), undefined, hex(randomSecret())),
    ).rejects.toThrow(/merchant authorisation/);
    const altered = { ...voucher!, secret: hex(randomSecret()) };
    await expect(engine.apply('redeem', undefined, JSON.stringify(altered))).rejects.toThrow(
      /invalid voucher secret/,
    );
    expect(engine.snapshot().redeemed).toBe(0);
  });

  it('freezes enrolment, enforces capacity, and allows existing vouchers after closure', async () => {
    const engine = await createSeededSandbox(freshSession(1));
    await expect(engine.apply('registerCredential', 'unregistered')).rejects.toThrow(
      /registration is closed/,
    );
    await engine.apply('claim', 'nethmi');
    await expect(engine.apply('claim', 'amaya')).rejects.toThrow(/capacity reached/);
    await engine.apply('closeCampaign');
    await expect(engine.apply('claim', 'kavindu')).rejects.toThrow(/not open/);
    await engine.apply('redeem', undefined, JSON.stringify(await engine.voucherFor('nethmi')));
    expect(engine.snapshot().redeemed).toBe(1);
  });

  it('rejects duplicate enrolment and a round opened with no approved credentials', async () => {
    const engine = await new AidPassSandbox(freshSession()).initialize();
    await expect(engine.apply('openCampaign')).rejects.toThrow(/register a credential first/);
    await engine.apply('registerCredential', 'nethmi');
    await expect(engine.apply('registerCredential', 'nethmi')).rejects.toThrow(
      /already registered/,
    );
  });

  it('rejects a valid membership path used with someone else’s secret', async () => {
    const session = freshSession();
    const actor = unhex(session.issuer);
    const approved = unhex(session.students[0].secret);
    const maliciousWitnesses = {
      ...witnesses,
      membershipPath: (context: Parameters<typeof witnesses.membershipPath>[0]) => {
        const path = context.ledger.eligibility.findPathForLeaf(
          pureCircuits.credentialCommitment(approved),
        )!;
        return [context.privateState, path] as ReturnType<typeof witnesses.membershipPath>;
      },
    };
    const contract = new Contract(maliciousWitnesses);
    const ps = { actor, student: randomSecret(), voucher: randomSecret() };
    const zero = '0'.repeat(64);
    const init = await contract.initialState(
      createConstructorContext(ps, zero),
      unhex(session.campaign),
      pureCircuits.roleCommitment(actor),
      pureCircuits.roleCommitment(unhex(session.merchant)),
      30n,
    );
    let state = init.currentContractState.data;
    const context = (circuitId: string) =>
      createCircuitContext({
        circuitId,
        contractAddress: zero,
        coinPublicKeyOrZswapState: zero,
        contractState: state,
        privateState: ps,
      });
    state = (
      await contract.circuits.registerCredential(
        context('registerCredential'),
        pureCircuits.credentialCommitment(approved),
      )
    ).context.callContext.currentQueryContext.state;
    state = (await contract.circuits.openCampaign(context('openCampaign'))).context.callContext
      .currentQueryContext.state;
    await expect(contract.circuits.claim(context('claim'))).rejects.toThrow(/path does not match/);
  });

  it('binds nullifiers to campaigns and rejects malformed or cross-campaign vouchers', async () => {
    const a = freshSession();
    const b = { ...freshSession(), students: structuredClone(a.students) };
    const first = await createSeededSandbox(a);
    const second = await createSeededSandbox(b);
    await first.apply('claim', 'nethmi');
    await second.apply('claim', 'nethmi');
    const va = await first.voucherFor('nethmi');
    const vb = await second.voucherFor('nethmi');
    expect(va!.nullifier).not.toBe(vb!.nullifier);
    expect(() => parseVoucher(JSON.stringify(va), b.campaign)).toThrow(/different round/);
    expect(() => parseVoucher('not-json', a.campaign)).toThrow(/complete voucher JSON/);
  });
});
