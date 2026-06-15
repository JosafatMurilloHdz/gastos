import type { SQLiteDatabase } from 'expo-sqlite';
import { generateId } from '../utils/id';
import { toTimestampISO } from '../utils/date';
import type { AccountType } from '../types/models';

const DEFAULT_ACCOUNTS: AccountType[] = [
  'EFECTIVO',
  'TARJETA_DEBITO',
  'TARJETA_CREDITO',
  'AHORRO',
];

export function seedAccounts(db: SQLiteDatabase): void {
  const existing = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM Cuentas',
  );
  const count = existing?.count ?? 0;

  if (count >= DEFAULT_ACCOUNTS.length) return;

  const now = toTimestampISO();
  for (const tipo of DEFAULT_ACCOUNTS) {
    const present = db.getFirstSync<{ id: string }>(
      'SELECT id FROM Cuentas WHERE tipo = ?',
      [tipo],
    );
    if (present) continue;
    db.runSync(
      'INSERT INTO Cuentas (id, tipo, saldo, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [generateId(), tipo, 0, now, now],
    );
  }
}

export async function seedInitialData(db: SQLiteDatabase): Promise<void> {
  seedAccounts(db);
}
