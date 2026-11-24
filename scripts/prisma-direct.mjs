import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

const prismaCli = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage: node scripts/prisma-direct.mjs <prisma command> [arguments...]');
  process.exit(2);
}

const env = { ...process.env };
if (env.DIRECT_URL) env.DATABASE_URL = env.DIRECT_URL;
const result = spawnSync(process.execPath, [prismaCli, command, ...args], { env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
