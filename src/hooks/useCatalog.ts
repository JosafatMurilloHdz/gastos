import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getDatabase } from '../database/connection';
import { CatalogRepository } from '../repositories/CatalogRepository';
import { subscribeDataChanged } from '../services/DataSync';
import type { CatalogoConcepto } from '../types/models';

export function useCatalog(): {
  catalog: CatalogoConcepto[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [catalog, setCatalog] = useState<CatalogoConcepto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const db = await getDatabase();
    setCatalog(CatalogRepository.getAll(db));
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
