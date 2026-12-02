import { config } from 'dotenv';
import { resolve } from 'node:path';

// This is required to make config variables be available in `process.env`
config({ path: resolve(__dirname, '.env.tests') });
