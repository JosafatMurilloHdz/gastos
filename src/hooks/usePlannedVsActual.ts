import { PlanningService } from '../services/PlanningService';
import { useResource } from './useResource';
import type { PlannedVsActualResult } from '../types/models';

export function usePlannedVsActual(
  fechaInicio: string,
  fechaFin: string,
): {
  data: PlannedVsActualResult | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const { data, isLoading, refresh } = useResource<PlannedVsActualResult | null>(
    () => PlanningService.getPlannedVsActual(fechaInicio, fechaFin),
    null,
    [fechaInicio, fechaFin],
  );
  return { data, isLoading, refresh };
}
