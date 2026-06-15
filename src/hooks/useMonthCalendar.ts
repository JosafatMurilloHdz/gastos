import { useMemo } from 'react';
import { getMonthGrid, toDateISO } from '../utils/date';
import { useMovementsByRange } from './useMovementsByRange';

export function useMonthCalendar(year: number, month: number): {
  grid: ReturnType<typeof getMonthGrid>;
  dailyTotals: Map<string, number>;
  maxTotal: number;
  isLoading: boolean;
} {
  const grid = useMemo(() => getMonthGrid(year, month), [year, month]);

  const monthStart = toDateISO(new Date(year, month, 1));
  const monthEnd = toDateISO(new Date(year, month + 1, 0));

  const { movements, isLoading } = useMovementsByRange(
    monthStart,
    monthEnd,
  );

  const dailyTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of movements) {
      if (m.type !== 'EXPENSE') continue;
      map.set(m.fecha, (map.get(m.fecha) ?? 0) + m.monto);
    }
    return map;
  }, [movements]);

  const maxTotal = useMemo(() => {
    let max = 0;
    for (const v of dailyTotals.values()) {
      if (v > max) max = v;
    }
    return max;
  }, [dailyTotals]);

  return { grid, dailyTotals, maxTotal, isLoading };
}
