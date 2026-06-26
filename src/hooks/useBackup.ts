import { useCallback, useEffect, useRef, useState } from 'react';
import { BackupService } from '../services/BackupService';
import type { BackupPayload, BackupSummary } from '../types/backup';

export interface UseBackupResult {
  isExporting: boolean;
  isImporting: boolean;
  error: string | null;
  lastExport: { fileName: string; summary: BackupSummary } | null;
  lastRestore: { summary: BackupSummary } | null;
  exportBackup: () => Promise<
    | { fileName: string; summary: BackupSummary; action: 'shared' | 'dismissed' | 'unavailable' }
    | null
  >;
  /**
   * Restaura un respaldo a partir de un `BackupPayload` ya validado.
   * La UI es responsable de haber llamado antes a `BackupService.pickBackupFile`
   * y de haber mostrado al usuario el resumen y la palabra mágica. Esta
   * función NO vuelve a abrir el file picker: eso es lo que provocaba el
   * ciclo de Face ID + file picker + RESTAURAR (ver §4.11 del spec).
   */
  restoreFromPayload: (payload: BackupPayload) => Promise<{ summary: BackupSummary } | null>;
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
  // PERF-003: antes se asignaba `busyRef.current.exporting = isExporting`
  // directamente durante el render. Eso es un patrón válido pero
  // no-idiomático (lanza warnings de React DevTools en modo strict y
  // confunde a linters). Movido a un `useEffect` deps `[isExporting, isImporting]`.
  const busyRef = useRef({ exporting: false, importing: false });
  useEffect(() => {
    busyRef.current.exporting = isExporting;
  }, [isExporting]);
  useEffect(() => {
    busyRef.current.importing = isImporting;
  }, [isImporting]);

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

  const restoreFromPayload = useCallback(async (payload: BackupPayload) => {
    if (busyRef.current.exporting || busyRef.current.importing) return null;
    setIsImporting(true);
    setError(null);
    try {
      const summary = await BackupService.restoreBackup(payload);
      setLastRestore({ summary });
      return { summary };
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
    restoreFromPayload,
    clearError,
  };
}
