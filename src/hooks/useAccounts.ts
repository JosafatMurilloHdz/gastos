import { AccountService } from '../services/AccountService';
import { useResource } from './useResource';
import type { Account } from '../types/models';

export function useAccounts(): {
  accounts: Account[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const { data, isLoading, refresh } = useResource<Account[]>(
    () => AccountService.getAllAccounts(),
    [],
    [],
  );
  return { accounts: data, isLoading, refresh };
}
