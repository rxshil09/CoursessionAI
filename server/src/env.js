import dotenv from 'dotenv';
import fs from 'fs';

// Load .env by default, and .env.local if present
if (fs.existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
}
dotenv.config({ path: '.env' });

