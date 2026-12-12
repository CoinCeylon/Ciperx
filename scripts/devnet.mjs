import { spawnSync } from 'node:child_process';
const action = process.argv[2];
if (!['up', 'down', 'status'].includes(action)) throw new Error('Use up, down, or status.');
const args = action === 'up' ? ['up', '-d', '--wait'] : action === 'status' ? ['ps'] : ['down'];
let result;
const nativeDocker = spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], {
  stdio: 'ignore',
  timeout: 10000,
});
if (nativeDocker.status === 0) {
  result = spawnSync('docker', ['compose', '--progress', 'plain', '-p', 'aidpass', ...args], {
    stdio: 'inherit',
  });
} else if (process.platform === 'win32') {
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
      `if ! docker info >/dev/null 2>&1; then service docker start >/dev/null || exit 1; fi; cd '${cwd.replaceAll("'", "'\"'\"'")}' && docker compose --progress plain -p aidpass ${args.join(' ')}`,
    ],
    { stdio: 'inherit' },
  );
} else {
  console.error(
    'Docker is unavailable or its engine is stopped. Start Docker, check docker info and docker compose version, then try again.',
  );
  process.exit(1);
}
process.exit(result.status ?? 1);
