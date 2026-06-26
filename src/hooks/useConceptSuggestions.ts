import { useCallback, useEffect, useState } from 'react';
import { CatalogService } from '../services/CatalogService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Concept } from '../types/models';

// PERF-004: debounce de 150ms. Cada keystroke antes disparaba
// un query SQL instantáneo. Con el debounce, el query se ejecuta
// 150ms después del último cambio en `search`. El usuario no
// nota el delay (es menor al frame de typing) pero la DB no se
// satura en búsquedas rápidas.
const SUGGESTIONS_DEBOUNCE_MS = 150;

export function useConceptSuggestions(search: string, limit = 6): Concept[] {
  const [suggestions, setSuggestions] = useState<Concept[]>([]);

  // NEC-015: respetar la regla de capas. El hook delega a
  // `CatalogService.getTopSuggestions`. El re-export a través
  // de CatalogService es un poco semántico (es Conceptos, no
  // Catalogo_Conceptos), pero evita crear un ConceptsService
  // solo para este caso y respeta la jerarquía
  // features → hooks → services → repositories → database.
  // NEC-016: el `refresh` se reusa para la suscripción a
  // `DataSync` (mismo patrón que useAccounts/useMovementsByRange).
  const refresh = useCallback(async () => {
    setSuggestions(await CatalogService.getTopSuggestions(limit, search));
  }, [limit, search]);

  // PERF-004: el query inicial tras cambio de `search`/`limit` se
  // debouncea. El `refresh` directo (vía DataSync o focus) no
  // se debouncea — la invalidación global debe ser inmediata.
  useEffect(() => {
    const handle = setTimeout(() => {
      refresh();
    }, SUGGESTIONS_DEBOUNCE_MS);
    return () => {
      clearTimeout(handle);
    };
  }, [refresh]);

  useEffect(() => {
    return subscribeDataChanged(() => {
      refresh().catch(() => {});
    });
  }, [refresh]);

  return suggestions;
}
