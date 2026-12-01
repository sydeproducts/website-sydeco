import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';

// `@next/env` is CommonJS, so a named import fails at runtime with
// "Named export 'loadEnvConfig' not found". Use the default export instead.
const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

if (!process.env.SHADOW_DATABASE_URL) {
  console.error('SHADOW_DATABASE_URL is required to compare migrations with the Prisma schema.');
  process.exit(2);
}

const prismaCli = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const result = spawnSync(process.execPath, [
  prismaCli,
  'migrate', 'diff',
  '--from-migrations', 'prisma/migrations',
  '--to-schema-datamodel', 'prisma/schema.prisma',
  '--shadow-database-url', process.env.SHADOW_DATABASE_URL,
  '--exit-code',
], { env: process.env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
