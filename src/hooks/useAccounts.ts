import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import type { Account } from '../types/models';

export function useAccounts(): {
  accounts: Account[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const db = await getDatabase();
    setAccounts(AccountsRepository.getAll(db));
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

  return { accounts, isLoading, refresh };
}
