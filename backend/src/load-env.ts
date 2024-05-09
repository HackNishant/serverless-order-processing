import { config as loadDotenv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// Monorepo root .env (preferred), backend/.env, or cwd .env when run from various folders
loadDotenv({ path: path.resolve(here, '../../.env') });
loadDotenv({ path: path.resolve(here, '../.env') });
loadDotenv({ path: path.resolve(process.cwd(), '.env') });
