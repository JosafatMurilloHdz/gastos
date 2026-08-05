import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';
import { seedInitialData } from './seed';

const DB_NAME = 'gastos.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = SQLite.openDatabaseSync(DB_NAME);
    db.execSync('PRAGMA journal_mode = WAL;');
    db.execSync('PRAGMA foreign_keys = ON;');
    db.execSync('PRAGMA secure_delete = ON;');
    await runMigrations(db);
    await seedInitialData(db);
    dbInstance = db;
    return db;
  })();

  return initPromise;
}

export function getDatabaseSync(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    throw new Error(
      'La base de datos aún no fue inicializada. Llama primero a getDatabase().',
    );
  }
  return dbInstance;
}
