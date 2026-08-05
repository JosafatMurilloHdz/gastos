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
  categoria: string | null;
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
    categoria: row.categoria,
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
         (id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.monto,
        data.concepto,
        data.conceptoId,
        data.cuentaTipo,
        data.fecha,
        now,
        data.notas,
        data.categoria,
      ],
    );
    return { ...data, createdAt: now };
  },

  getByDate(db: SQLiteDatabase, fecha: string): RealExpense[] {
    const rows = db.getAllSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria
       FROM Gastos_Reales
       WHERE fecha = ?
       ORDER BY created_at DESC`,
      [fecha],
    );
    return rows.map(toRealExpense);
  },

  /**
   * Trae todos los gastos reales cuya `fecha` está en el rango inclusivo
   * `[fechaInicio, fechaFin]`, ordenados ascendente por fecha. Pensado para
   * reemplazar loops N+1 (un query por día) en `PlanningService`.
   */
  getByDateRange(
    db: SQLiteDatabase,
    fechaInicio: string,
    fechaFin: string,
  ): RealExpense[] {
    const rows = db.getAllSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria
       FROM Gastos_Reales
       WHERE fecha >= ? AND fecha <= ?
       ORDER BY fecha ASC, created_at ASC`,
      [fechaInicio, fechaFin],
    );
    return rows.map(toRealExpense);
  },

  getAll(db: SQLiteDatabase, limit?: number): RealExpense[] {
    if (limit) {
      const rows = db.getAllSync<RealExpenseRow>(
        `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria
         FROM Gastos_Reales
         ORDER BY created_at DESC
         LIMIT ?`,
        [limit],
      );
      return rows.map(toRealExpense);
    }
    const rows = db.getAllSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria
       FROM Gastos_Reales
       ORDER BY created_at DESC`,
    );
    return rows.map(toRealExpense);
  },

    getById(db: SQLiteDatabase, id: string): RealExpense | null {
    const row = db.getFirstSync<RealExpenseRow>(
      `SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria
       FROM Gastos_Reales
       WHERE id = ?`,
      [id],
    );
    return row ? toRealExpense(row) : null;
  },

  /**
   * Actualiza los campos editables de un gasto real por id. NO toca
   * `Cuentas.saldo` — la capa de servicio (`ExpenseService.updateExpense`)
   * es responsable de reconciliar los saldos dentro de una transacción.
   *
   * ⚠️ NO usar desde `features/` ni `components/`. El ajuste de saldos
   *    es una regla de negocio (AGENTS.md §4.9) y DEBE ejecutarse dentro
   *    de la capa de servicios en una transacción que abarque también
   *    `AccountsRepository.updateSaldo`.
   */
  updateById(
    db: SQLiteDatabase,
    id: string,
    fields: {
      monto?: number;
      concepto?: string;
      conceptoId?: string | null;
      cuentaTipo?: AccountType;
      fecha?: string;
      notas?: string | null;
      categoria?: string | null;
    },
  ): void {
    const setClauses: string[] = [];
    const params: (string | number | null)[] = [];
    if (fields.monto !== undefined) {
      setClauses.push('monto = ?');
      params.push(fields.monto);
    }
    if (fields.concepto !== undefined) {
      setClauses.push('concepto = ?');
      params.push(fields.concepto);
    }
    if (fields.conceptoId !== undefined) {
      setClauses.push('concepto_id = ?');
      params.push(fields.conceptoId);
    }
    if (fields.cuentaTipo !== undefined) {
      setClauses.push('cuenta_tipo = ?');
      params.push(fields.cuentaTipo);
    }
    if (fields.fecha !== undefined) {
      setClauses.push('fecha = ?');
      params.push(fields.fecha);
    }
    if (fields.notas !== undefined) {
      setClauses.push('notas = ?');
      params.push(fields.notas);
    }
    if (fields.categoria !== undefined) {
      setClauses.push('categoria = ?');
      params.push(fields.categoria);
    }
    if (setClauses.length === 0) return;
    params.push(id);
    db.runSync(
      `UPDATE Gastos_Reales SET ${setClauses.join(', ')} WHERE id = ?`,
      params,
    );
  },

  /**
   * Borra un gasto por id sin tocar `Cuentas.saldo`.
   *
   * ⚠️ NO usar desde `features/` ni `components/`. La reversión de saldo
   *    es una regla de negocio (AGENTS.md §4.9) y DEBE ejecutarse dentro
   *    de `ExpenseService.deleteExpense` (capa services) en una
   *    transacción que abarque también `AccountsRepository.updateSaldo`.
   */
  deleteById(db: SQLiteDatabase, id: string): void {
    db.runSync('DELETE FROM Gastos_Reales WHERE id = ?', [id]);
  },
};
