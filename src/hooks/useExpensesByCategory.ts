import { useMemo } from 'react';
import { useMovementsByRange } from './useMovementsByRange';
import type { DonutChartData } from '../components/DonutChart';
import { DEFAULT_CATEGORIES } from '../constants';
import { useTheme } from '../theme';

// Generador determinista de colores suaves basado en string
function stringToColor(str: string, isDark: boolean): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  const saturation = isDark ? 65 : 75;
  const lightness = isDark ? 60 : 55;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

export function useExpensesByCategory(fechaInicio: string, fechaFin: string) {
  const { movements, isLoading } = useMovementsByRange(fechaInicio, fechaFin);
  const { isDark } = useTheme();

  const data = useMemo(() => {
    if (!movements) return [];

    const expenses = movements.filter((m) => m.type === 'EXPENSE');
    const categoryTotals = new Map<string, number>();

    for (const exp of expenses) {
      const cat = exp.categoria || 'Sin categoría';
      const current = categoryTotals.get(cat) ?? 0;
      categoryTotals.set(cat, current + exp.monto);
    }

    const chartData: DonutChartData[] = Array.from(categoryTotals.entries())
      .map(([label, value]) => ({
        label,
        value,
        color: label === 'Sin categoría' ? (isDark ? '#555555' : '#CCCCCC') : stringToColor(label, isDark),
      }))
      .sort((a, b) => b.value - a.value);

    return chartData;
  }, [movements, isDark]);

  return {
    data,
    isLoading,
  };
}
