import { getDatabase } from '../database/connection';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { DepositsRepository } from '../repositories/DepositsRepository';
import { TransfersRepository } from '../repositories/TransfersRepository';
import type { DailySummary, Movement } from '../types/models';

export interface RangeSummary {
  gastado: number;
  depositado: number;
  neto: number;
}

export interface TopConceptItem {
  nombre: string;
  monto: number;
  count: number;
}

export const HistoryService = {
  async getMovements(limit?: number): Promise<Movement[]> {
    const db = await getDatabase();
    // BUG-024: limit se aplica DESPUÉS del merge + sort. Antes
    // pasábamos `limit` a cada `getAll(db, limit)`, que retornaba
    // hasta 3*limit movimientos en total (3 tablas). Ahora
    // cargamos todos los movimientos de cada tabla y aplicamos
    // el limit sobre el array final ya ordenado. No usado por
    // la UI hoy (la lista usa `getMovementsByRange`), pero es
    // API pública del service y un bug-trap para integraciones
    // futuras.
    const expenses = RealExpensesRepository.getAll(db);
    const deposits = DepositsRepository.getAll(db);
    const transfers = TransfersRepository.getAll(db);
    const merged: Movement[] = [
      ...expenses.map((e) => ({ ...e, type: 'EXPENSE' as const })),
      ...deposits.map((d) => ({ ...d, type: 'DEPOSIT' as const })),
      ...transfers.map((t) => ({ ...t, type: 'TRANSFER' as const })),
    ];
    merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return limit !== undefined ? merged.slice(0, limit) : merged;
  },

  /**
   * Trae todos los movimientos en el rango `[fechaInicio, fechaFin]`.
   *
   * Antes (BUG-1): cargaba los últimos 2000 movimientos y filtraba en
   * memoria → con un año de >2000 gastos, la vista anual y los totales
   * del SummaryCard mostraban datos incompletos.
   *
   * Ahora: 3 queries con índice por fecha (uno por tabla) y merge en
   * memoria. Cubre todo el rango sin truncar, sin perder performance
   * porque los índices `idx_reales_fecha`, `idx_depositos_fecha` y
   * `idx_transferencias_fecha` ya existían (AGENTS.md §4).
   */
  async getMovementsByRange(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<Movement[]> {
    const db = await getDatabase();
    const expenses = RealExpensesRepository.getByDateRange(
      db,
      fechaInicio,
      fechaFin,
    );
    const deposits = DepositsRepository.getByDateRange(
      db,
      fechaInicio,
      fechaFin,
    );
    const transfers = TransfersRepository.getByDateRange(
      db,
      fechaInicio,
      fechaFin,
    );
    const merged: Movement[] = [
      ...expenses.map((e) => ({ ...e, type: 'EXPENSE' as const })),
      ...deposits.map((d) => ({ ...d, type: 'DEPOSIT' as const })),
      ...transfers.map((t) => ({ ...t, type: 'TRANSFER' as const })),
    ];
    merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return merged;
  },

  async getRangeSummary(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<RangeSummary> {
    const movements = await this.getMovementsByRange(fechaInicio, fechaFin);
    let gastado = 0;
    let depositado = 0;
    for (const m of movements) {
      if (m.type === 'EXPENSE') gastado += m.monto;
      else if (m.type === 'DEPOSIT') depositado += m.monto;
    }
    return { gastado, depositado, neto: depositado - gastado };
  },

  async getDailyTotalsByRange(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<Map<string, number>> {
    const movements = await this.getMovementsByRange(fechaInicio, fechaFin);
    const map = new Map<string, number>();
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      map.set(m.fecha, (map.get(m.fecha) ?? 0) + m.monto);
    }
    return map;
  },

  async getTopConceptsByRange(
    fechaInicio: string,
    fechaFin: string,
    limit: number,
  ): Promise<TopConceptItem[]> {
    const movements = await this.getMovementsByRange(fechaInicio, fechaFin);
    const map = new Map<string, { monto: number; count: number }>();
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      const current = map.get(m.concepto) ?? { monto: 0, count: 0 };
      current.monto += m.monto;
      current.count += 1;
      map.set(m.concepto, current);
    }
    return Array.from(map.entries())
      .map(([nombre, v]) => ({ nombre, monto: v.monto, count: v.count }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, limit);
  },

  summarizeByDay(movements: Movement[]): Map<string, DailySummary> {
    const map = new Map<string, DailySummary>();
    for (const m of movements) {
      const current = map.get(m.fecha) ?? {
        fecha: m.fecha,
        gastado: 0,
        depositado: 0,
        neto: 0,
      };
      if (m.type === 'EXPENSE') {
        current.gastado += m.monto;
      } else if (m.type === 'DEPOSIT') {
        current.depositado += m.monto;
      }
      current.neto = current.depositado - current.gastado;
      map.set(m.fecha, current);
    }
    return map;
  },

  groupByDay(movements: Movement[]): Map<string, Movement[]> {
    const map = new Map<string, Movement[]>();
    for (const m of movements) {
      const list = map.get(m.fecha) ?? [];
      list.push(m);
      map.set(m.fecha, list);
    }
    return map;
  },
};
