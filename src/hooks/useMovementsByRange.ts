import { useCallback } from 'react';
import { HistoryService } from '../services/HistoryService';
import { useResource } from './useResource';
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

/**
 * MEJ-018: refactorizado para usar `useResource` factory.
 * Mantiene la firma pública `(fechaInicio, fechaFin, options?)`
 * con `options.enabled` (BUG-026). Internamente traduce a
 * `useResource` con `skipFetch = !enabled`.
 */
export function useMovementsByRange(
  fechaInicio: string,
  fechaFin: string,
  options: UseMovementsByRangeOptions | boolean = true,
): {
  movements: Movement[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const enabled =
    typeof options === 'boolean' ? options : options.enabled ?? true;

  // Closure de `enabled` capturado por el fetcher via el flag
  // `skipFetch`. Cuando `enabled === false`, el fetcher es
  // no-op y no se hace query ni se suscribe a focus/DataSync.
  const fetcher = useCallback(
    () => HistoryService.getMovementsByRange(fechaInicio, fechaFin),
    [fechaInicio, fechaFin],
  );

  const { data, isLoading, refresh } = useResource<Movement[]>(
    fetcher,
    [],
    [fechaInicio, fechaFin, enabled],
    { skipFetch: !enabled },
  );
  return { movements: data, isLoading, refresh };
}
