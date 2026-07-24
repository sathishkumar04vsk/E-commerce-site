import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const dbFile = path.join(dataDir, 'db.json');
const seedFile = path.join(dataDir, 'seed.json');

export function readDb() {
  return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}

export function writeDb(db) {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

export function resetDb() {
  fs.copyFileSync(seedFile, dbFile);
}
