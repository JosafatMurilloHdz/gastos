import type { SQLiteDatabase } from 'expo-sqlite';
import type { AccountType, Transfer } from '../types/models';
import { toTimestampISO } from '../utils/date';

type TransferRow = {
  id: string;
  origen_tipo: AccountType;
  destino_tipo: AccountType;
  monto: number;
  fecha: string;
  created_at: string;
  concepto: string | null;
};

function toTransfer(row: TransferRow): Transfer {
  return {
    id: row.id,
    origenTipo: row.origen_tipo,
    destinoTipo: row.destino_tipo,
    monto: row.monto,
    fecha: row.fecha,
    createdAt: row.created_at,
    concepto: row.concepto,
  };
}

export const TransfersRepository = {
  insert(db: SQLiteDatabase, data: Omit<Transfer, 'createdAt'>): Transfer {
    const now = toTimestampISO();
    db.runSync(
      'INSERT INTO Transferencias (id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        data.id,
        data.origenTipo,
        data.destinoTipo,
        data.monto,
        data.fecha,
        now,
        data.concepto,
      ],
    );
    return { ...data, createdAt: now };
  },

  getAll(db: SQLiteDatabase, limit?: number): Transfer[] {
    if (limit) {
      const rows = db.getAllSync<TransferRow>(
        'SELECT id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto FROM Transferencias ORDER BY created_at DESC LIMIT ?',
        [limit],
      );
      return rows.map(toTransfer);
    }
    const rows = db.getAllSync<TransferRow>(
      'SELECT id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto FROM Transferencias ORDER BY created_at DESC',
    );
    return rows.map(toTransfer);
  },

  /**
   * Trae todas las transferencias cuya `fecha` está en el rango inclusivo
   * `[fechaInicio, fechaFin]`, ordenadas ascendente por fecha. Usa el
   * índice `idx_transferencias_fecha`. Reemplaza el filtrado en memoria
   * de `HistoryService.getMovementsByRange` que truncaba a 2000 registros.
   */
  getByDateRange(
    db: SQLiteDatabase,
    fechaInicio: string,
    fechaFin: string,
  ): Transfer[] {
    const rows = db.getAllSync<TransferRow>(
      `SELECT id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto
       FROM Transferencias
       WHERE fecha >= ? AND fecha <= ?
       ORDER BY fecha ASC, created_at ASC`,
      [fechaInicio, fechaFin],
    );
    return rows.map(toTransfer);
  },

  getById(db: SQLiteDatabase, id: string): Transfer | null {
    const row = db.getFirstSync<TransferRow>(
      'SELECT id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto FROM Transferencias WHERE id = ?',
      [id],
    );
    return row ? toTransfer(row) : null;
  },

  updateById(
    db: SQLiteDatabase,
    id: string,
    data: {
      origenTipo: AccountType;
      destinoTipo: AccountType;
      monto: number;
      fecha: string;
      concepto: string | null;
    },
  ): void {
    db.runSync(
      'UPDATE Transferencias SET origen_tipo = ?, destino_tipo = ?, monto = ?, fecha = ?, concepto = ? WHERE id = ?',
      [data.origenTipo, data.destinoTipo, data.monto, data.fecha, data.concepto, id],
    );
  },

  deleteById(db: SQLiteDatabase, id: string): void {
    db.runSync('DELETE FROM Transferencias WHERE id = ?', [id]);
  },
};
