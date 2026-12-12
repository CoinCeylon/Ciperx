import { createHash } from 'node:crypto';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
const version = '0.37.0';
const expected = '883166d4f9aff4eca22173728335d6697dc5ff00ca447892905b57d903391f27';
if (!['win32', 'linux'].includes(process.platform) || process.arch !== 'x64')
  throw new Error(
    'This helper installs Linux x64 or Windows WSL x64. On macOS/ARM use the official Compact manager with version 0.37.0.',
  );
await mkdir('.tools/compactc', { recursive: true });
const response = await fetch(
  `https://github.com/midnightntwrk/compact/releases/download/compactc-v${version}/compactc_v${version}_x86_64-unknown-linux-musl.zip`,
);
if (!response.ok) throw new Error(`Compiler download failed: ${response.status}`);
const bytes = Buffer.from(await response.arrayBuffer());
if (createHash('sha256').update(bytes).digest('hex') !== expected)
  throw new Error('Compiler checksum mismatch.');
await writeFile('.tools/compactc.zip', bytes);
const extract =
  process.platform === 'win32'
    ? spawnSync('tar', ['-xf', '.tools/compactc.zip', '-C', '.tools/compactc'], {
        stdio: 'inherit',
      })
    : spawnSync('unzip', ['-q', '-o', '.tools/compactc.zip', '-d', '.tools/compactc'], {
        stdio: 'inherit',
      });
if (extract.status !== 0)
  throw new Error('Extraction failed. Linux requires unzip; Windows requires its built-in tar.');
const executables = ['compactc', 'compactc.bin', 'zkir-v3'];
if (process.platform === 'win32') {
  const folder = resolve('.tools/compactc')
    .replaceAll('\\', '/')
    .replace(/^([A-Z]):/i, (_, drive) => `/mnt/${drive.toLowerCase()}`);
  const result = spawnSync(
    'wsl',
    ['-d', 'Ubuntu', '--', 'chmod', '+x', ...executables.map((name) => `${folder}/${name}`)],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) throw new Error('Ubuntu WSL is required to run the Linux compiler.');
} else {
  for (const file of executables) await chmod(`.tools/compactc/${file}`, 0o755);
}
console.log(`Compact compiler ${version} installed locally and checksum verified.`);
