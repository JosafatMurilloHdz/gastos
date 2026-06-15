import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getDatabase } from '../database/connection';
import { CatalogRepository } from '../repositories/CatalogRepository';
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
      void refresh();
    }, [refresh]),
  );

  return { catalog, isLoading, refresh };
}
