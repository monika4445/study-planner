import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { buildSeedData } from '../src/api/seed.js'
import { todayISO } from '../src/domain/dates.js'

const DB_FILE = new URL('../db.json', import.meta.url)
const SEED_FILE = new URL('../public/api/seed.json', import.meta.url)

if (existsSync(DB_FILE)) {
  console.log('db.json already exists, keeping your saved data.')
} else {
  const seed = JSON.parse(readFileSync(SEED_FILE, 'utf8'))
  writeFileSync(DB_FILE, JSON.stringify(buildSeedData(seed, todayISO()), null, 2))
  console.log('Created db.json with demo data.')
}
