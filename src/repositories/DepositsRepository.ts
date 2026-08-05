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

  /**
   * Trae todos los depósitos cuya `fecha` está en el rango inclusivo
   * `[fechaInicio, fechaFin]`, ordenados ascendente por fecha. Usa el
   * índice `idx_depositos_fecha`. Reemplaza el filtrado en memoria de
   * `HistoryService.getMovementsByRange` que truncaba a 2000 registros.
   */
  getByDateRange(
    db: SQLiteDatabase,
    fechaInicio: string,
    fechaFin: string,
  ): Deposit[] {
    const rows = db.getAllSync<DepositRow>(
      `SELECT id, cuenta_tipo, monto, fecha, created_at, concepto
       FROM Depositos
       WHERE fecha >= ? AND fecha <= ?
       ORDER BY fecha ASC, created_at ASC`,
      [fechaInicio, fechaFin],
    );
    return rows.map(toDeposit);
  },

  getById(db: SQLiteDatabase, id: string): Deposit | null {
    const row = db.getFirstSync<DepositRow>(
      'SELECT id, cuenta_tipo, monto, fecha, created_at, concepto FROM Depositos WHERE id = ?',
      [id],
    );
    return row ? toDeposit(row) : null;
  },

  updateById(
    db: SQLiteDatabase,
    id: string,
    data: {
      cuentaTipo: AccountType;
      monto: number;
      fecha: string;
      concepto: string | null;
    },
  ): void {
    db.runSync(
      'UPDATE Depositos SET cuenta_tipo = ?, monto = ?, fecha = ?, concepto = ? WHERE id = ?',
      [data.cuentaTipo, data.monto, data.fecha, data.concepto, id],
    );
  },

  deleteById(db: SQLiteDatabase, id: string): void {
    db.runSync('DELETE FROM Depositos WHERE id = ?', [id]);
  },
};
