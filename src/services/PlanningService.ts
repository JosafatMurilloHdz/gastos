import { getDatabase } from '../database/connection';
import { RecurringPlansRepository } from '../repositories/RecurringPlansRepository';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { notifyDataChanged } from './DataSync';
import { generateId } from '../utils/id';
import { addDaysISO, parseISO } from '../utils/date';
import type {
  AccountType,
  PlanRecurrente,
  PlannedVsActualDay,
  PlannedVsActualItem,
  PlannedVsActualResult,
  RealExpense,
} from '../types/models';

export interface CreateRecurringPlanInput {
  concepto: string;
  montoPrevisto: number;
  diasSemana: number[];
  cuentaTipo?: AccountType | null;
  categoria?: string | null;
}

function normalize(concepto: string): string {
  return concepto.trim().toLowerCase();
}

function buildItem(
  concepto: string,
  planeado: number,
  real: number,
): PlannedVsActualItem {
  const delta = real - planeado;
  let status: PlannedVsActualItem['status'];
  if (planeado > 0 && real > 0) {
    status = delta > 0 ? 'matched-over' : 'matched-ok';
  } else if (planeado > 0) {
    status = 'planned-only';
  } else {
    status = 'actual-only';
  }
  return { concepto, planeado, real, delta, status };
}

export const PlanningService = {
  async getRecurringPlans(): Promise<PlanRecurrente[]> {
    const db = await getDatabase();
    return RecurringPlansRepository.getAll(db);
  },

  async createRecurringPlan(
    input: CreateRecurringPlanInput,
  ): Promise<PlanRecurrente> {
    const concepto = input.concepto.trim().toLowerCase();
    if (concepto.length === 0) {
      throw new Error('El concepto es obligatorio');
    }
    if (!Number.isFinite(input.montoPrevisto) || input.montoPrevisto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    if (input.diasSemana.length === 0) {
      throw new Error('Selecciona al menos un día de la semana');
    }
    const db = await getDatabase();
    const created = RecurringPlansRepository.insert(db, {
      id: generateId(),
      concepto,
      montoPrevisto: input.montoPrevisto,
      diasSemana: [...input.diasSemana],
      cuentaTipo: input.cuentaTipo ?? null,
      categoria: input.categoria ?? null,
      activo: 1,
    });
    notifyDataChanged();
    return created;
  },

  async updateRecurringPlan(
    id: string,
    input: Partial<CreateRecurringPlanInput>,
  ): Promise<void> {
    const db = await getDatabase();
    const update: Partial<PlanRecurrente> = {};
    if (input.concepto !== undefined) {
      update.concepto = input.concepto.trim().toLowerCase();
    }
    if (input.montoPrevisto !== undefined) {
      // BUG-016: validar que el monto sea finito y > 0, igual que en
      // `createRecurringPlan` (línea 58). Sin este check, un Infinity/NaN
      // pasa al UPDATE y termina persistido en SQLite (el CHECK constraint
      // del schema lo atrapa con un mensaje críptico, no en español).
      if (
        !Number.isFinite(input.montoPrevisto) ||
        input.montoPrevisto <= 0
      ) {
        throw new Error('El monto debe ser mayor a 0');
      }
      update.montoPrevisto = input.montoPrevisto;
    }
    if (input.diasSemana !== undefined) {
      update.diasSemana = [...input.diasSemana];
    }
    if (input.cuentaTipo !== undefined) {
      update.cuentaTipo = input.cuentaTipo ?? null;
    }
    if (input.categoria !== undefined) {
      update.categoria = input.categoria ?? null;
    }
    RecurringPlansRepository.update(db, id, update);
    notifyDataChanged();
  },

  async removeRecurringPlan(id: string): Promise<void> {
    const db = await getDatabase();
    RecurringPlansRepository.remove(db, id);
    notifyDataChanged();
  },

  async getPlannedVsActual(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<PlannedVsActualResult> {
    const db = await getDatabase();
    const plans = RecurringPlansRepository.getAll(db, true).filter(
      (p) => p.activo === 1,
    );

    // Una única query en rango en lugar de N queries (1 por día).
    // Válido porque el índice `idx_reales_fecha` cubre el rango.
    const allActuals = RealExpensesRepository.getByDateRange(
      db,
      fechaInicio,
      fechaFin,
    );
    const actualsByDate = new Map<string, RealExpense[]>();
    for (const a of allActuals) {
      const arr = actualsByDate.get(a.fecha) ?? [];
      arr.push(a);
      actualsByDate.set(a.fecha, arr);
    }

    const days: PlannedVsActualDay[] = [];
    let cursor = fechaInicio;
    while (cursor <= fechaFin) {
      const dow = parseISO(cursor).getDay();
      const plansForDay = plans.filter((p) => p.diasSemana.includes(dow));

      const actualRows = actualsByDate.get(cursor) ?? [];

      const map = new Map<string, { planeado: number; real: number; display: string }>();
      for (const p of plansForDay) {
        const key = normalize(p.concepto);
        const current = map.get(key) ?? { planeado: 0, real: 0, display: p.concepto };
        current.planeado += p.montoPrevisto;
        current.display = p.concepto;
        map.set(key, current);
      }
      for (const a of actualRows) {
        const key = normalize(a.concepto);
        const current = map.get(key) ?? { planeado: 0, real: 0, display: a.concepto };
        current.real += a.monto;
        current.display = a.concepto;
        map.set(key, current);
      }

      const items: PlannedVsActualItem[] = Array.from(map.values())
        .map((v) => buildItem(v.display, v.planeado, v.real))
        .sort((a, b) => Math.max(b.planeado, b.real) - Math.max(a.planeado, a.real));

      const totalPlaneado = items.reduce((s, i) => s + i.planeado, 0);
      const totalReal = items.reduce((s, i) => s + i.real, 0);

      days.push({
        fecha: cursor,
        items,
        totalPlaneado,
        totalReal,
        totalDelta: totalReal - totalPlaneado,
      });

      cursor = addDaysISO(cursor, 1);
    }

    // BUG-017: el `while` siempre poblaba `days[]` con un objeto por día del
    // rango, aunque no tuviera plans ni gastos. La UI chequea
    // `data.days.length === 0` para mostrar el empty state ("No hay datos en
    // este período"), pero esa rama era inalcanzable: en una semana sin
    // actividad, `days.length` era 7 (con 7 cards vacías) en vez de 0.
    // Filtramos los días sin items ANTES de calcular los totales, para que
    // la suma refleje solo los días con actividad real.
    const daysWithItems = days.filter((d) => d.items.length > 0);
    const totalPlaneado = daysWithItems.reduce(
      (s, d) => s + d.totalPlaneado,
      0,
    );
    const totalReal = daysWithItems.reduce((s, d) => s + d.totalReal, 0);

    return {
      days: daysWithItems,
      totalPlaneado,
      totalReal,
      totalDelta: totalReal - totalPlaneado,
    };
  },
};
