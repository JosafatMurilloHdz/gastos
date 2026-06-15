import type { SQLiteDatabase } from 'expo-sqlite';
import type { AccountType, RealExpense } from '../types/models';
import { toTimestampISO } from '../utils/date';

type RealExpenseRow = {
  id: string;
  monto: number;
  concepto: string;
  concepto_id: string | null;
  cuenta_tipo: AccountType;
  fecha: string;
  created_at: string;
  notas: string | null;
};

function toRealExpense(row: RealExpenseRow): RealExpense {
  return {
    id: row.id,
    monto: row.monto,
    concepto: row.concepto,
    conceptoId: row.concepto_id,
    cuentaTipo: row.cuenta_tipo,
    fecha: row.fecha,
    createdAt: row.created_at,
    notas: row.notas,
  };
}

export const RealExpensesRepository = {
  insert(
    db: SQLiteDatabase,
    data: Omit<RealExpense, 'createdAt'>,
  ): RealExpense {
    const now = toTimestampISO();
    db.runSync(
      `INSERT INTO Gastos_Reales
         (id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.monto,
        data.concepto,
        data.conceptoId,
        data.cuentaTipo,
        data.fecha,
        now,
        data.notas,
      ],
    );
    return { ...data, createdAt: now };
  },

  getByDate(db: SQLiteDatabase, fecha: string): RealExpense[] {
    const rows = db.getAllSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas
       FROM Gastos_Reales
       WHERE fecha = ?
       ORDER BY created_at DESC`,
      [fecha],
    );
    return rows.map(toRealExpense);
  },

  getAll(db: SQLiteDatabase, limit?: number): RealExpense[] {
    if (limit) {
      const rows = db.getAllSync<RealExpenseRow>(
        `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas
         FROM Gastos_Reales
         ORDER BY created_at DESC
         LIMIT ?`,
        [limit],
      );
      return rows.map(toRealExpense);
    }
    const rows = db.getAllSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas
       FROM Gastos_Reales
       ORDER BY created_at DESC`,
    );
    return rows.map(toRealExpense);
  },

  delete(db: SQLiteDatabase, id: string): RealExpense | null {
    const row = db.getFirstSync<RealExpenseRow>(
      'SELECT * FROM Gastos_Reales WHERE id = ?',
      [id],
    );
    if (!row) return null;
    db.runSync('DELETE FROM Gastos_Reales WHERE id = ?', [id]);
    return toRealExpense(row);
  },
};
