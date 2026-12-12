import { spawnSync } from 'node:child_process';
const action = process.argv[2];
if (!['up', 'down', 'status'].includes(action)) throw new Error('Use up, down, or status.');
const args = action === 'up' ? ['up', '-d', '--wait'] : action === 'status' ? ['ps'] : ['down'];
let result;
if (process.platform === 'win32') {
  const cwd = process
    .cwd()
    .replaceAll('\\', '/')
    .replace(/^([A-Z]):/i, (_, drive) => `/mnt/${drive.toLowerCase()}`);
  result = spawnSync(
    'wsl',
    [
      '-d',
      'Ubuntu',
      '-u',
      'root',
      '--',
      'bash',
      '-lc',
      `service docker start >/dev/null && cd '${cwd}' && docker compose --progress plain -p aidpass ${args.join(' ')}`,
    ],
    { stdio: 'inherit' },
  );
} else {
  result = spawnSync('docker', ['compose', '--progress', 'plain', '-p', 'aidpass', ...args], {
    stdio: 'inherit',
  });
}
process.exit(result.status ?? 1);
