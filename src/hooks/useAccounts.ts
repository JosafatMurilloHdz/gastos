import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AccountService } from '../services/AccountService';
import { subscribeDataChanged } from '../services/DataSync';
import type { Account } from '../types/models';

export function useAccounts(): {
  accounts: Account[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // NEC-015: respetar la regla de capas de AGENTS.md §3. El hook
  // ya no importa `database/` ni `repositories/`; delega a
  // `AccountService.getAllAccounts()`.
  const refresh = useCallback(async () => {
    setAccounts(await AccountService.getAllAccounts());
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
      refresh().catch(() => {});
    }, [refresh]),
  );

  // Invalidación global: cuando cualquier servicio muta datos, refresca.
  useEffect(() => subscribeDataChanged(() => { refresh().catch(() => {}); }), [refresh]);

  return { accounts, isLoading, refresh };
}
