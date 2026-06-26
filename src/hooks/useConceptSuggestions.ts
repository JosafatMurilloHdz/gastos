import { useCallback, useEffect, useState } from 'react';
import { CatalogService } from '../services/CatalogService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Concept } from '../types/models';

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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await CatalogService.getTopSuggestions(limit, search);
        if (!cancelled) setSuggestions(list);
      } catch {
        // DB no inicializada todavía, ignorar.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [limit, search]);

  useEffect(() => {
    return subscribeDataChanged(() => {
      refresh().catch(() => {});
    });
  }, [refresh]);

  return suggestions;
}
