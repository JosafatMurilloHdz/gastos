import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { PlanningService } from '../services/PlanningService';
import { subscribeDataChanged } from '../services/DataSync';
import type { PlannedVsActualResult } from '../types/models';

export function usePlannedVsActual(
  fechaInicio: string,
  fechaFin: string,
): {
  data: PlannedVsActualResult | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [data, setData] = useState<PlannedVsActualResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await PlanningService.getPlannedVsActual(
      fechaInicio,
      fechaFin,
    );
    setData(result);
  }, [fechaInicio, fechaFin]);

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

  return { data, isLoading, refresh };
}
