import { CatalogService } from '../services/CatalogService';
import { useResource } from './useResource';
import type { CatalogoConcepto } from '../types/models';

export function useCatalog(): {
  catalog: CatalogoConcepto[];
  isLoading: boolean;
  refresh: () => Promise<void>;
} {
  const { data, isLoading, refresh } = useResource<CatalogoConcepto[]>(
    () => CatalogService.getAll(),
    [],
    [],
  );
  return { catalog: data, isLoading, refresh };
}
