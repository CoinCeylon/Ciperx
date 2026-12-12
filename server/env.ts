import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

// Configuration is optional for the bundled local-devnet fixture. Existing
// shell variables take precedence, and no environment values are logged.
if (existsSync('.env')) loadEnvFile('.env');
