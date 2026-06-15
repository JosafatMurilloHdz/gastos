import type { SQLiteDatabase } from 'expo-sqlite';
import type { Account, AccountType } from '../types/models';
import { toTimestampISO } from '../utils/date';

type AccountRow = {
  id: string;
  tipo: AccountType;
  saldo: number;
  created_at: string;
  updated_at: string;
};

function toAccount(row: AccountRow): Account {
  return {
    id: row.id,
    tipo: row.tipo,
    saldo: row.saldo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const AccountsRepository = {
  getAll(db: SQLiteDatabase): Account[] {
    const rows = db.getAllSync<AccountRow>(
      'SELECT id, tipo, saldo, created_at, updated_at FROM Cuentas ORDER BY tipo ASC',
    );
    return rows.map(toAccount);
  },

  getByType(db: SQLiteDatabase, tipo: AccountType): Account | null {
    const row = db.getFirstSync<AccountRow>(
      'SELECT id, tipo, saldo, created_at, updated_at FROM Cuentas WHERE tipo = ?',
      [tipo],
    );
    return row ? toAccount(row) : null;
  },

  updateSaldo(db: SQLiteDatabase, tipo: AccountType, newSaldo: number): void {
    db.runSync(
      'UPDATE Cuentas SET saldo = ?, updated_at = ? WHERE tipo = ?',
      [newSaldo, toTimestampISO(), tipo],
    );
  },
};
