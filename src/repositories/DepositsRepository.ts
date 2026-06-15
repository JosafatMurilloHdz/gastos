import type { SQLiteDatabase } from 'expo-sqlite';
import type { AccountType, Deposit } from '../types/models';
import { toTimestampISO } from '../utils/date';

type DepositRow = {
  id: string;
  cuenta_tipo: AccountType;
  monto: number;
  fecha: string;
  created_at: string;
  concepto: string | null;
};

function toDeposit(row: DepositRow): Deposit {
  return {
    id: row.id,
    cuentaTipo: row.cuenta_tipo,
    monto: row.monto,
    fecha: row.fecha,
    createdAt: row.created_at,
    concepto: row.concepto,
  };
}

export const DepositsRepository = {
  insert(db: SQLiteDatabase, data: Omit<Deposit, 'createdAt'>): Deposit {
    const now = toTimestampISO();
    db.runSync(
      'INSERT INTO Depositos (id, cuenta_tipo, monto, fecha, created_at, concepto) VALUES (?, ?, ?, ?, ?, ?)',
      [data.id, data.cuentaTipo, data.monto, data.fecha, now, data.concepto],
    );
    return { ...data, createdAt: now };
  },

  getAll(db: SQLiteDatabase, limit?: number): Deposit[] {
    if (limit) {
      const rows = db.getAllSync<DepositRow>(
        'SELECT id, cuenta_tipo, monto, fecha, created_at, concepto FROM Depositos ORDER BY created_at DESC LIMIT ?',
        [limit],
      );
      return rows.map(toDeposit);
    }
    const rows = db.getAllSync<DepositRow>(
      'SELECT id, cuenta_tipo, monto, fecha, created_at, concepto FROM Depositos ORDER BY created_at DESC',
    );
    return rows.map(toDeposit);
  },
};
