import { useCallback, useRef, useState } from 'react';
import { BackupService } from '../services/BackupService';
import type { BackupSummary } from '../types/backup';

export interface UseBackupResult {
  isExporting: boolean;
  isImporting: boolean;
  error: string | null;
  lastExport: { fileName: string; summary: BackupSummary } | null;
  lastRestore: { summary: BackupSummary } | null;
  exportBackup: () => Promise<{ fileName: string; summary: BackupSummary } | null>;
  pickAndRestore: () => Promise<{ summary: BackupSummary } | null>;
  clearError: () => void;
}

export function useBackup(): UseBackupResult {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<{ fileName: string; summary: BackupSummary } | null>(null);
  const [lastRestore, setLastRestore] = useState<{ summary: BackupSummary } | null>(null);

  // Refs para согласовательно evitar que los callbacks se reconstruyan
  // cada vez que cambia `isExporting`/`isImporting`. Antes estaban en las
  // deps de `useCallback`: provocaba reconstrucción innecesaria de
  // consumidores (`BackupSection`) y por tanto re-renders sin beneficio.
  const busyRef = useRef({ exporting: false, importing: false });
  busyRef.current.exporting = isExporting;
  busyRef.current.importing = isImporting;

  const exportBackup = useCallback(async () => {
    if (busyRef.current.exporting || busyRef.current.importing) return null;
    setIsExporting(true);
    setError(null);
    try {
      const result = await BackupService.shareBackup();
      setLastExport(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo exportar el respaldo');
      return null;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const pickAndRestore = useCallback(async () => {
    if (busyRef.current.exporting || busyRef.current.importing) return null;
    setIsImporting(true);
    setError(null);
    try {
      const result = await BackupService.pickAndRestore();
      if (result) setLastRestore(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo restaurar el respaldo');
      return null;
    } finally {
      setIsImporting(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    isExporting,
    isImporting,
    error,
    lastExport,
    lastRestore,
    exportBackup,
    pickAndRestore,
    clearError,
  };
}
