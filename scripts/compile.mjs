import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
const args = ['contracts/aidpass.compact', 'contracts/managed/aidpass'];
let result;
if (process.platform === 'win32') {
  const local = resolve('.tools/compactc/compactc')
    .replaceAll('\\', '/')
    .replace(/^([A-Z]):/i, (_, drive) => `/mnt/${drive.toLowerCase()}`);
  const cwd = process
    .cwd()
    .replaceAll('\\', '/')
    .replace(/^([A-Z]):/i, (_, drive) => `/mnt/${drive.toLowerCase()}`);
  const command = existsSync('.tools/compactc/compactc')
    ? `cd '${cwd}' && '${local}' ${args.join(' ')}`
    : `cd '${cwd}' && compact compile ${args.join(' ')}`;
  result = spawnSync('wsl', ['-d', 'Ubuntu', '--', 'bash', '-lc', command], { stdio: 'inherit' });
} else {
  const command =
    process.env.COMPACTC ||
    (existsSync('.tools/compactc/compactc') ? resolve('.tools/compactc/compactc') : 'compact');
  result = spawnSync(command, command === 'compact' ? ['compile', ...args] : args, {
    stdio: 'inherit',
  });
}
process.exit(result.status ?? 1);
