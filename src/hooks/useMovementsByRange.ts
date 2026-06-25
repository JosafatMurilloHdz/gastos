import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { HistoryService } from '../services/HistoryService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Movement } from '../types/models';

export function useMovementsByRange(
  fechaInicio: string,
  fechaFin: string,
): {
  movements: Movement[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await HistoryService.getMovementsByRange(fechaInicio, fechaFin);
    setMovements(list);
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

  return { movements, isLoading, refresh };
}
