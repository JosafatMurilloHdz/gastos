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
  async getMovements(limit = 200): Promise<Movement[]> {
    const db = await getDatabase();
    const expenses = RealExpensesRepository.getAll(db, limit);
    const deposits = DepositsRepository.getAll(db, limit);
    const transfers = TransfersRepository.getAll(db, limit);
    const merged: Movement[] = [
      ...expenses.map((e) => ({ ...e, type: 'EXPENSE' as const })),
      ...deposits.map((d) => ({ ...d, type: 'DEPOSIT' as const })),
      ...transfers.map((t) => ({ ...t, type: 'TRANSFER' as const })),
    ];
    merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return merged;
  },

  async getMovementsByRange(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<Movement[]> {
    const all = await this.getMovements(2000);
    return all.filter((m) => m.fecha >= fechaInicio && m.fecha <= fechaFin);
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
