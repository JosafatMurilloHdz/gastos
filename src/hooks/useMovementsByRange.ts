import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { HistoryService } from '../services/HistoryService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Movement } from '../types/models';

export interface UseMovementsByRangeOptions {
  /**
   * BUG-026: si `false`, el hook NO hace query ni se suscribe a
   * `DataSync` / focus. Útil cuando el padre ya cargó los
   * movimientos (ej. `HistoryScreen` pasa el resultado de su
   * propio `useMovementsByRange` a `useMonthCalendar` para
   * evitar una query duplicada). El hook retorna
   * `isLoading: false` y `movements: []` (el padre ignora ambos).
   *
   * Default: `true` (compatibilidad con callers existentes).
   */
  enabled?: boolean;
}

export function useMovementsByRange(
  fechaInicio: string,
  fechaFin: string,
  options: UseMovementsByRangeOptions | boolean = true,
): {
  movements: Movement[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  // BUG-026: aceptar `boolean` legacy (true) o `options` para
  // `enabled`. Mantiene compatibilidad con callers que pasan
  // `(inicio, fin)` sin tercer argumento.
  const enabled =
    typeof options === 'boolean' ? options : options.enabled ?? true;

  const [movements, setMovements] = useState<Movement[]>([]);
  // BUG-026: cuando `enabled === false`, empezamos en `false` para
  // no mostrar loading.
  const [isLoading, setIsLoading] = useState(!enabled);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    const list = await HistoryService.getMovementsByRange(fechaInicio, fechaFin);
    setMovements(list);
  }, [fechaInicio, fechaFin, enabled]);

  useEffect(() => {
    if (!enabled) {
      // BUG-026: skip del query inicial + marcar isLoading=false
      // para que el padre no muestre un spinner.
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
  }, [refresh, enabled]);

  useFocusEffect(
    useCallback(() => {
      // BUG-026: no refrescar si está deshabilitado (el padre
      // gestiona su propia carga).
      if (!enabled) return;
      refresh().catch(() => {});
    }, [refresh, enabled]),
  );

  // Invalidación global: cuando cualquier servicio muta datos, refresca.
  // BUG-026: si está deshabilitado, no suscribirse (el padre ya lo hace).
  useEffect(() => {
    if (!enabled) return;
    return subscribeDataChanged(() => { refresh().catch(() => {}); });
  }, [refresh, enabled]);

  return { movements, isLoading, refresh };
}
