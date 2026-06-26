import { PlanningService } from '../services/PlanningService';
import { useResource } from './useResource';
import type { PlanRecurrente } from '../types/models';

export function useRecurringPlans(): {
  plans: PlanRecurrente[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const { data, isLoading, refresh } = useResource<PlanRecurrente[]>(
    () => PlanningService.getRecurringPlans(),
    [],
    [],
  );
  return { plans: data, isLoading, refresh };
}
