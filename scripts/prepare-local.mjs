import { mkdir, writeFile } from 'node:fs/promises';
// The official isolated dev chain prefunds account 1. This is a PUBLIC test
// fixture, never a personal wallet. Store its derived seed only in .private/.
await mkdir('.private', { recursive: true });
const devAccount = Buffer.alloc(32);
devAccount.writeUInt32BE(1, 28);
await writeFile('.private/local-genesis.seed', devAccount.toString('hex'), {
  mode: 0o600,
  flag: 'wx',
}).catch((error) => {
  if (error.code !== 'EEXIST') throw error;
});
console.log('Local-only genesis fixture prepared in ignored .private/. No seed printed.');
