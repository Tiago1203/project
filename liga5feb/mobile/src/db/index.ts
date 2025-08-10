import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, SEED_SQL } from './schema';

export function openDb() {
  return SQLite.openDatabaseSync('liga5feb.db');
}

export async function ensureDbReady() {
  const db = openDb();
  db.exec(CREATE_TABLES_SQL);
  db.exec(SEED_SQL);
  return db;
}