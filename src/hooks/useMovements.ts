import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { HistoryService } from '../services/HistoryService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Movement } from '../types/models';

export function useMovements(limit = 200): {
  movements: Movement[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await HistoryService.getMovements(limit);
    setMovements(list);
  }, [limit]);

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

  // Invalidación global: cuando cualquier servicio muta datos, refresca.
  useEffect(() => subscribeDataChanged(() => void refresh()), [refresh]);

  return { movements, isLoading, refresh };
}
