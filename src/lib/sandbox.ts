import { createCircuitContext, createConstructorContext } from '@midnight-ntwrk/compact-runtime';
import {
  Contract,
  ledger,
  pureCircuits,
  Phase,
} from '../../contracts/managed/aidpass/contract/index.js';
import { witnesses, type AidPassPrivateState } from '../../contracts/witnesses';
import { digest, hex, randomSecret, unhex } from './encoding';
import type { Action, AuditEvent, PublicSnapshot, SandboxSession, Voucher } from './types';

const ZERO = '0'.repeat(64);
export const STORAGE_KEY = 'aidpass:sandbox:v1';

export function freshSession(capacity = 30): SandboxSession {
  return {
    version: 1,
    campaign: hex(randomSecret()),
    issuer: hex(randomSecret()),
    merchant: hex(randomSecret()),
    capacity,
    students: [
      {
        id: 'nethmi',
        name: 'Nethmi',
        initials: 'NP',
        eligible: true,
        secret: hex(randomSecret()),
        voucher: hex(randomSecret()),
      },
      {
        id: 'kavindu',
        name: 'Kavindu',
        initials: 'KS',
        eligible: true,
        secret: hex(randomSecret()),
        voucher: hex(randomSecret()),
      },
      {
        id: 'amaya',
        name: 'Amaya',
        initials: 'AF',
        eligible: true,
        secret: hex(randomSecret()),
        voucher: hex(randomSecret()),
      },
      {
        id: 'unregistered',
        name: 'Unregistered applicant',
        initials: 'UA',
        eligible: false,
        secret: hex(randomSecret()),
        voucher: hex(randomSecret()),
      },
    ],
    log: [],
  };
}

export class AidPassSandbox {
  readonly contract = new Contract<AidPassPrivateState>(witnesses);
  private state!: Parameters<typeof ledger>[0];
  private events: AuditEvent[] = [];
  constructor(readonly session: SandboxSession) {}

  private privateState(studentId?: string, actor?: string): AidPassPrivateState {
    const student =
      this.session.students.find((s) => s.id === studentId) ?? this.session.students[0];
    return {
      actor: unhex(actor ?? this.session.issuer),
      student: unhex(student.secret),
      voucher: unhex(student.voucher),
    };
  }

  async initialize() {
    if (
      this.session.version !== 1 ||
      this.session.students.length !== 4 ||
      this.session.log.length > 600
    )
      throw new Error('Invalid local demonstration data. Reset this demonstration.');
    const initial = await this.contract.initialState(
      createConstructorContext(this.privateState(), ZERO),
      unhex(this.session.campaign),
      pureCircuits.roleCommitment(unhex(this.session.issuer)),
      pureCircuits.roleCommitment(unhex(this.session.merchant)),
      BigInt(this.session.capacity),
    );
    this.state = initial.currentContractState.data;
    const previous = [...this.session.log];
    this.session.log = [];
    for (const entry of previous)
      await this.apply(entry.action, entry.studentId, entry.value, entry.at);
    return this;
  }

  private context(circuitId: string, privateState: AidPassPrivateState) {
    return createCircuitContext({
      circuitId,
      contractAddress: ZERO,
      coinPublicKeyOrZswapState: ZERO,
      contractState: this.state,
      privateState,
    });
  }

  /** Executes the real compiler-generated circuit, but does NOT create a ZK proof or submit a transaction. */
  async apply(
    action: Action,
    studentId?: string,
    value?: string,
    at = new Date().toISOString(),
    actorOverride?: string,
  ) {
    const actor =
      actorOverride ?? (action === 'redeem' ? this.session.merchant : this.session.issuer);
    const ps = this.privateState(studentId, actor);
    let nullifier: string | undefined;
    let credential: string | undefined;
    if (action === 'redeem' && value) {
      const voucher = parseVoucher(value, this.session.campaign);
      ps.voucher = unhex(voucher.secret);
      nullifier = voucher.nullifier;
    }
    const ctx = this.context(action, ps);
    let result;
    switch (action) {
      case 'registerCredential': {
        const student = this.session.students.find((s) => s.id === studentId);
        if (!student) throw new Error('Choose a student credential.');
        const leaf = pureCircuits.credentialCommitment(unhex(student.secret));
        credential = hex(leaf);
        result = await this.contract.circuits.registerCredential(ctx, leaf);
        break;
      }
      case 'openCampaign':
        result = await this.contract.circuits.openCampaign(ctx);
        break;
      case 'closeCampaign':
        result = await this.contract.circuits.closeCampaign(ctx);
        break;
      case 'claim': {
        if (!this.session.students.some((s) => s.id === studentId))
          throw new Error('Choose a credential.');
        result = await this.contract.circuits.claim(ctx);
        nullifier = hex(result.result);
        break;
      }
      case 'redeem': {
        if (!nullifier) throw new Error('Paste a voucher first.');
        result = await this.contract.circuits.redeem(ctx, unhex(nullifier));
        break;
      }
    }
    // Commit state only on success. Failed execution never changes the ledger or event log.
    this.state = result.context.callContext.currentQueryContext.state;
    const sequence = this.events.length + 1;
    const record = {
      sequence,
      action,
      at,
      ...(nullifier ? { nullifier } : {}),
      ...(credential ? { credential } : {}),
    };
    const eventDigest = await digest(
      JSON.stringify({ previous: this.events.at(-1)?.digest ?? ZERO, ...record }),
    );
    this.events.push({ ...record, digest: eventDigest });
    this.session.log.push({ action, studentId, value, at });
    return this.snapshot();
  }

  snapshot(): PublicSnapshot {
    const state = ledger(this.state);
    return {
      campaign: this.session.campaign,
      phase: Phase[state.phase] as PublicSnapshot['phase'],
      capacity: Number(state.capacity),
      issued: Number(state.issued),
      claimed: Number(state.claimed),
      redeemed: Number(state.redeemed),
      root: state.eligibility.root().field.toString(16),
      vouchers: Array.from(state.vouchers).map(([key, commitment]) => ({
        nullifier: hex(key),
        commitment: hex(commitment),
        spent: state.spent.member(key),
      })),
      events: [...this.events],
      mode: 'sandbox',
    };
  }

  async voucherFor(studentId: string): Promise<Voucher | null> {
    const student = this.session.students.find((s) => s.id === studentId);
    if (!student) return null;
    const result = await this.contract.circuits.claimNullifier(
      this.context('claimNullifier', this.privateState(studentId)),
      unhex(student.secret),
    );
    const nullifier = hex(result.result);
    if (!ledger(this.state).vouchers.member(unhex(nullifier))) return null;
    return { version: 1, campaign: this.session.campaign, nullifier, secret: student.voucher };
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session));
  }
}

export function parseVoucher(value: string, campaign: string): Voucher {
  let input: Partial<Voucher>;
  try {
    input = JSON.parse(value);
  } catch {
    throw new Error('Paste the complete voucher JSON from the student’s AidPass.');
  }
  if (
    !input ||
    input.version !== 1 ||
    input.campaign !== campaign ||
    typeof input.nullifier !== 'string' ||
    typeof input.secret !== 'string'
  )
    throw new Error('This voucher belongs to a different round or has an invalid format.');
  unhex(input.nullifier);
  unhex(input.secret);
  return input as Voucher;
}

export async function createSeededSandbox(session = freshSession()) {
  const engine = await new AidPassSandbox(session).initialize();
  for (const student of session.students.filter((s) => s.eligible))
    await engine.apply('registerCredential', student.id);
  await engine.apply('openCampaign');
  return engine;
}
