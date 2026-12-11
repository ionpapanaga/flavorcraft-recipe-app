import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'runtime-data.json');
const SEED_FILE = path.join(__dirname, 'initialRecipes.json');

async function ensureStore() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initial = await fs.readFile(SEED_FILE, 'utf-8');
    await fs.writeFile(DATA_FILE, initial, 'utf-8');
  }
}

export async function readStore() {
  await ensureStore();
  const text = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(text);
}

export async function writeStore(payload) {
  await fs.writeFile(DATA_FILE, JSON.stringify(payload, null, 2), 'utf-8');
}
