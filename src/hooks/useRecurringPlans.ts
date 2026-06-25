import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { PlanningService } from '../services/PlanningService';
import { subscribeDataChanged } from '../services/DataSync';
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
      refresh().catch(() => {});
    }, [refresh]),
  );

  // Invalidación global: cuando cualquier servicio muta datos, refresca.
  useEffect(() => subscribeDataChanged(() => { refresh().catch(() => {}); }), [refresh]);

  return { plans, isLoading, refresh };
}
