import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { subscribeDataChanged } from '../services/DataSync';

export interface UseResourceResult<T> {
  data: T;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

/**
 * MEJ-018: factory genérico para hooks de datos que cargan un valor
 * desde un service y se rehidratan con focus + DataSync.
 *
 * Encapsula el patrón que 5 hooks del proyecto repetían idéntico
 * (~28 líneas cada uno):
 *  1. `useState<T>` para los datos + `useState<boolean>` para loading.
 *  2. `useCallback` que envuelve el `fetcher` (memoizado por deps).
 *  3. `useEffect` que ejecuta `refresh` al montar y cuando deps cambia.
 *  4. `useFocusEffect` que ejecuta `refresh` cuando la tab vuelve
 *     al foreground.
 *  5. `useEffect` que se suscribe a `DataSync` para invalidar
 *     cuando cualquier servicio muta.
 *
 * Reemplaza ~140 líneas duplicadas con un factory de 50 líneas +
 * 5 hooks de 5-10 líneas cada uno.
 *
 * @param fetcher Función async que retorna los datos. Se llama al
 *   montar, cuando cambian las `deps`, cuando vuelve el focus y
 *   cuando `DataSync` notifica una mutación.
 * @param initialData Valor inicial (default `[]` o `null` según el
 *   caller). Útil para tipos no-array donde `null` es más
 *   representativo que `[]`.
 * @param deps Array de dependencias del `fetcher`. Re-memoiza el
 *   `fetcher` cuando cambia.
 * @param options.skipFetch Si `true`, no se hace query ni se
 *   suscribe a focus/DataSync (BUG-026).
 */
export function useResource<T>(
  fetcher: () => Promise<T>,
  initialData: T,
  deps: React.DependencyList,
  options: { skipFetch?: boolean } = {},
): UseResourceResult<T> {
  const [data, setData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState(!options.skipFetch);

  const refresh = useCallback(async () => {
    if (options.skipFetch) return;
    const result = await fetcher();
    setData(result);
  }, deps);

  useEffect(() => {
    if (options.skipFetch) {
      setIsLoading(false);
      return;
    }
    (async () => {
      try {
        await refresh();
      } finally {
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, options.skipFetch]);

  useFocusEffect(
    useCallback(() => {
      if (options.skipFetch) return;
      refresh().catch(() => {});
    }, [refresh, options.skipFetch]),
  );

  useEffect(() => {
    if (options.skipFetch) return;
    return subscribeDataChanged(() => {
      refresh().catch(() => {});
    });
  }, [refresh, options.skipFetch]);

  return { data, isLoading, refresh };
}
