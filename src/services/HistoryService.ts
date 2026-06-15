import { getDatabase } from '../database/connection';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { DepositsRepository } from '../repositories/DepositsRepository';
import { TransfersRepository } from '../repositories/TransfersRepository';
import type { DailySummary, Movement } from '../types/models';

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
