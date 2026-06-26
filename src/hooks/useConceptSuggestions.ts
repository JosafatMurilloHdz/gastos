import { useCallback, useEffect, useState } from 'react';
import { getDatabase } from '../database/connection';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import { subscribeDataChanged } from '../services/DataSync';
import type { Concept } from '../types/models';

export function useConceptSuggestions(search: string, limit = 6): Concept[] {
  const [suggestions, setSuggestions] = useState<Concept[]>([]);

  const refresh = useCallback(async () => {
    const db = await getDatabase();
    const list = ConceptsRepository.getTopSuggestions(db, limit, search);
    setSuggestions(list);
  }, [limit, search]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = await getDatabase();
        const list = ConceptsRepository.getTopSuggestions(db, limit, search);
        if (!cancelled) setSuggestions(list);
      } catch {
        // DB no inicializada todavía, ignorar.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search, limit]);

  // NEC-016: suscribirse a `DataSync` para refrescar el autocompletado
  // cuando el usuario registra un gasto con un concepto nuevo. Sin
  // esto, el concepto recién usado solo aparece la próxima vez que
  // se monta el hook o se cambia el `search` (disparando el useEffect
  // de arriba). El patrón es el mismo que usan los otros hooks de
  // datos (useAccounts, useMovementsByRange, etc.).
  useEffect(() => {
    return subscribeDataChanged(() => {
      refresh().catch(() => {});
    });
  }, [refresh]);

  return suggestions;
}
