import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { AidPassNetwork } from '../server/midnight';

const network = new AidPassNetwork();
const checks: { check: string; passed: boolean }[] = [];
try {
  const initial = await network.initialize();
  assert.equal(initial.issued, 3);
  checks.push({ check: 'Deploy, register three credentials, and open round', passed: true });
  const claimed = await network.action('claim', 'nethmi');
  assert.equal(claimed.claimed, 1);
  checks.push({ check: 'Generate ZK membership proof and confirm claim on chain', passed: true });
  await assert.rejects(() => network.action('claim', 'nethmi'));
  checks.push({ check: 'Reject duplicate claim', passed: true });
  await assert.rejects(() => network.action('claim', 'unregistered'));
  checks.push({ check: 'Reject unapproved credential', passed: true });
  const voucher = await network.voucherFor('nethmi');
  assert.ok(voucher);
  const served = await network.action('redeem', undefined, JSON.stringify(voucher));
  assert.equal(served.redeemed, 1);
  checks.push({ check: 'Generate redemption proof and confirm merchant redemption', passed: true });
  await assert.rejects(() => network.action('redeem', undefined, JSON.stringify(voucher)));
  checks.push({ check: 'Reject repeat redemption', passed: true });
  const snapshot = await network.snapshot();
  await mkdir('docs/evidence', { recursive: true });
  await writeFile(
    'docs/evidence/midnight-local.json',
    JSON.stringify(
      {
        recordedAt: new Date().toISOString(),
        network: 'Midnight local devnet (undeployed)',
        compiler: '0.37.0',
        runtime: '0.22.0',
        midnightJs: '6.0.0',
        proofServer: '9.0.2',
        deployTxId: network.deployTxId,
        checks,
        snapshot,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify(
      {
        result: 'PASS',
        contractAddress: network.contractAddress,
        checks: checks.length,
        confirmedCalls: snapshot.events.length,
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Local network test failed');
  process.exitCode = 1;
} finally {
  await network.stop();
}
