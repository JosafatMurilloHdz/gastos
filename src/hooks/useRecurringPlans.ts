import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { PlanningService } from '../services/PlanningService';
import type { PlanRecurrente } from '../types/models';

export function useRecurringPlans(): {
  plans: PlanRecurrente[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [plans, setPlans] = useState<PlanRecurrente[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await PlanningService.getRecurringPlans();
    setPlans(list);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refresh();
      } finally {
        setIsLoading(false);
      }
    })();
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return { plans, isLoading, refresh };
}
