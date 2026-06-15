import { useEffect, useState } from 'react';
import { getDatabase } from '../database/connection';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import type { Concept } from '../types/models';

export function useConceptSuggestions(search: string, limit = 6): Concept[] {
  const [suggestions, setSuggestions] = useState<Concept[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const db = await getDatabase();
      const list = ConceptsRepository.getTopSuggestions(db, limit, search);
      if (!cancelled) setSuggestions(list);
    })();
    return () => {
      cancelled = true;
    };
  }, [search, limit]);

  return suggestions;
}
