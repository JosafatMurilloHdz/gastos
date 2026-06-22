import { useCallback, useEffect, useState } from 'react';
import { getDatabase } from '../database/connection';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { subscribeDataChanged } from '../services/DataSync';
import type { RealExpense } from '../types/models';
import { getTodayISO } from '../utils/date';

export function useTodayExpenses(): {
  expenses: RealExpense[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [expenses, setExpenses] = useState<RealExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const db = await getDatabase();
    setExpenses(RealExpensesRepository.getByDate(db, getTodayISO()));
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

  // Invalidación global: cuando cualquier servicio muta datos, refresca.
  useEffect(() => subscribeDataChanged(() => void refresh()), [refresh]);

  return { expenses, isLoading, refresh };
}
