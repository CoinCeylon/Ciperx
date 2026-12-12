import { expect, it } from 'vitest';
import { auditMetadata } from '../src/lib/audit';
import { createSeededSandbox } from '../src/lib/sandbox';

it('anchors only public aggregates, labels the execution mode, and binds the root and counts', async () => {
  const engine = await createSeededSandbox();
  const snapshot = engine.snapshot();
  const metadata = await auditMetadata({ ...snapshot, ...{ privateSession: engine.session } });
  const json = JSON.stringify(metadata);
  expect(metadata.mode).toBe('sandbox');
  for (const student of engine.session.students) {
    expect(json).not.toContain(student.secret);
    expect(json).not.toContain(student.voucher);
    expect(json).not.toContain(student.name);
  }
  expect(metadata).toEqual(await auditMetadata(snapshot));
  expect((await auditMetadata({ ...snapshot, root: 'altered' })).digest).not.toBe(metadata.digest);
  expect((await auditMetadata({ ...snapshot, claimed: 1 })).digest).not.toBe(metadata.digest);
});
