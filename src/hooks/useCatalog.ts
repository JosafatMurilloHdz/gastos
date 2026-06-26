import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { CatalogService } from '../services/CatalogService';
import { subscribeDataChanged } from '../services/DataSync';
import type { CatalogoConcepto } from '../types/models';

export function useCatalog(): {
  catalog: CatalogoConcepto[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [catalog, setCatalog] = useState<CatalogoConcepto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // NEC-015: respetar la regla de capas de AGENTS.md §3. El hook
  // ya no importa `database/` ni `repositories/`; delega a
  // `CatalogService.getAll()`.
  const refresh = useCallback(async () => {
    setCatalog(await CatalogService.getAll());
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

  return { catalog, isLoading, refresh };
}
