import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const filename = process.argv[2];
if (!filename) {
  console.error('Usage: node scripts/verify-audit.mjs <audit.json>');
  process.exit(1);
}
const parsed = JSON.parse(await readFile(filename, 'utf8'));
const report = parsed.snapshot ?? parsed;
if (!Array.isArray(report.events)) throw new Error('Report is missing its activity list.');
let previous = '0'.repeat(64);
const counts = { registerCredential: 0, claim: 0, redeem: 0 };
for (const [index, event] of report.events.entries()) {
  const { digest, txHash: _txHash, ...record } = event;
  if (record.sequence !== index + 1) throw new Error('Sequence is not contiguous.');
  const actual = createHash('sha256')
    .update(JSON.stringify({ previous, ...record }))
    .digest('hex');
  if (actual !== digest) throw new Error(`Digest mismatch at activity ${record.sequence}.`);
  previous = digest;
  if (record.action in counts) counts[record.action]++;
}
if (
  counts.registerCredential !== report.issued ||
  counts.claim !== report.claimed ||
  counts.redeem !== report.redeemed
)
  throw new Error('Totals do not match the application activity list.');
if (report.claimed > report.capacity || report.redeemed > report.claimed)
  throw new Error('Programme totals exceed limits.');
console.log(
  `PASS: ${report.events.length} activity records, counts consistent. Mode: ${report.mode}. This checks integrity, not issuer honesty or chain authenticity.`,
);
