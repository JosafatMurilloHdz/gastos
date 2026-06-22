import type { SQLiteDatabase } from 'expo-sqlite';
import type { AccountType, PlanRecurrente } from '../types/models';
import { toTimestampISO } from '../utils/date';

type PlanRow = {
  id: string;
  concepto: string;
  monto_previsto: number;
  dias_semana: string;
  cuenta_tipo: AccountType | null;
  categoria: string | null;
  activo: 0 | 1;
  created_at: string;
  updated_at: string;
};

function parseDiasSemana(raw: string): number[] {
  return raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 6);
}

function toPlanRecurrente(row: PlanRow): PlanRecurrente {
  return {
    id: row.id,
    concepto: row.concepto,
    montoPrevisto: row.monto_previsto,
    diasSemana: parseDiasSemana(row.dias_semana),
    cuentaTipo: row.cuenta_tipo,
    categoria: row.categoria,
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const RecurringPlansRepository = {
  getAll(db: SQLiteDatabase, includeInactive = true): PlanRecurrente[] {
    const sql = includeInactive
      ? 'SELECT id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at FROM Planes_Recurrentes ORDER BY created_at ASC'
      : 'SELECT id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at FROM Planes_Recurrentes WHERE activo = 1 ORDER BY created_at ASC';
    const rows = db.getAllSync<PlanRow>(sql);
    return rows.map(toPlanRecurrente);
  },

  getById(db: SQLiteDatabase, id: string): PlanRecurrente | null {
    const row = db.getFirstSync<PlanRow>(
      'SELECT id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at FROM Planes_Recurrentes WHERE id = ?',
      [id],
    );
    return row ? toPlanRecurrente(row) : null;
  },

  insert(
    db: SQLiteDatabase,
    data: Omit<PlanRecurrente, 'createdAt' | 'updatedAt'>,
  ): PlanRecurrente {
    const now = toTimestampISO();
    const diasStr = [...data.diasSemana].sort((a, b) => a - b).join(',');
    db.runSync(
      `INSERT INTO Planes_Recurrentes
         (id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.concepto,
        data.montoPrevisto,
        diasStr,
        data.cuentaTipo,
        data.categoria,
        data.activo,
        now,
        now,
      ],
    );
    return { ...data, createdAt: now, updatedAt: now };
  },

  update(
    db: SQLiteDatabase,
    id: string,
    data: Partial<Omit<PlanRecurrente, 'id' | 'createdAt' | 'updatedAt'>>,
  ): void {
    const now = toTimestampISO();
    const updates: string[] = [];
    const params: (string | number | null)[] = [];

    if (data.concepto !== undefined) {
      updates.push('concepto = ?');
      params.push(data.concepto);
    }
    if (data.montoPrevisto !== undefined) {
      updates.push('monto_previsto = ?');
      params.push(data.montoPrevisto);
    }
    if (data.diasSemana !== undefined) {
      updates.push('dias_semana = ?');
      params.push([...data.diasSemana].sort((a, b) => a - b).join(','));
    }
    if (data.cuentaTipo !== undefined) {
      updates.push('cuenta_tipo = ?');
      params.push(data.cuentaTipo);
    }
    if (data.categoria !== undefined) {
      updates.push('categoria = ?');
      params.push(data.categoria);
    }
    if (data.activo !== undefined) {
      updates.push('activo = ?');
      params.push(data.activo);
    }

    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);

    db.runSync(
      `UPDATE Planes_Recurrentes SET ${updates.join(', ')} WHERE id = ?`,
      params,
    );
  },

  remove(db: SQLiteDatabase, id: string): void {
    db.runSync('DELETE FROM Planes_Recurrentes WHERE id = ?', [id]);
  },
};
