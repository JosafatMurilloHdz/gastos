import { useMemo } from 'react';
import { getMonthGrid, toDateISO } from '../utils/date';
import { useMovementsByRange } from './useMovementsByRange';
import type { Movement } from '../types/models';

export interface MonthCalendarData {
  grid: ReturnType<typeof getMonthGrid>;
  dailyTotals: Map<string, number>;
  maxTotal: number;
  isLoading: boolean;
}

/**
 * Hook del calendario mensual. Por compatibilidad hacia atrás, si NO se
 * le pasa `preloadedMovements`, hace su propia query vía `useMovementsByRange`.
 *
 * Si el padre ya cargó los movimientos del mes (por ejemplo, `HistoryScreen`
 * tiene `useMovementsByRange(range.inicio, range.fin)` y el rango es el
 * mismo mes que el del calendario), puede pasarlos vía `preloadedMovements`
 * para evitar una query duplicada (BUG-1 también ya no trunca los datos,
 * pero el costo de hacer dos queries idénticas sigue siendo un gasto SQL
 * innecesario).
 *
 * Limitación conocida (aceptada para mantener el contrato de React
 * "siempre llamar los mismos hooks en el mismo orden"): cuando se
 * proveen `preloadedMovements`, el `useMovementsByRange` interno se sigue
 * ejecutando pero su resultado se descarta. La query es 1 SELECT sobre
 * índices (3 tablas en realidad pero todas indexadas por `fecha`) → <2ms
 * en SQLite. En la práctica el costo es despreciable. Si en el futuro se
 * vuelve un problema, se puede refactorizar con un patrón de render
 * condicional.
 */
export function useMonthCalendar(
  year: number,
  month: number,
  preloadedMovements?: Movement[],
): MonthCalendarData {
  const grid = useMemo(() => getMonthGrid(year, month), [year, month]);

  // BUG-021: memoizar `monthStart` y `monthEnd`. Sin useMemo,
  // cada render del padre producía strings nuevas (aunque
  // equivalentes), invalidando el `useMemo(dailyTotals, [...])`
  // de abajo y recomputando O(n) sin necesidad.
  const monthStart = useMemo(
    () => toDateISO(new Date(year, month, 1)),
    [year, month],
  );
  const monthEnd = useMemo(
    () => toDateISO(new Date(year, month + 1, 0)),
    [year, month],
  );

  // BUG-026: si el padre pasa `preloadedMovements`, skipeamos
  // el query interno (y las suscripciones a DataSync/focus).
  // El padre ya tiene los datos; no necesitamos otra query ni
  // otra suscripción a invalidaciones (que duplicaría los
  // refreshes en cada mutación).
  const shouldFetch = preloadedMovements === undefined;
  const { movements: fetched, isLoading: fetchedLoading } = useMovementsByRange(
    monthStart,
    monthEnd,
    { enabled: shouldFetch },
  );

  const movements = preloadedMovements ?? fetched;
  const isLoading = preloadedMovements ? false : fetchedLoading;

  const dailyTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      if (m.fecha < monthStart || m.fecha > monthEnd) continue;
      map.set(m.fecha, (map.get(m.fecha) ?? 0) + m.monto);
    }
    return map;
  }, [movements, monthStart, monthEnd]);

  const maxTotal = useMemo(() => {
    let max = 0;
    for (const v of dailyTotals.values()) {
      if (v > max) max = v;
    }
    return max;
  }, [dailyTotals]);

  return { grid, dailyTotals, maxTotal, isLoading };
}
