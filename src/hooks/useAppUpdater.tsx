import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  UpdateService,
  type ActiveDownloadHandle,
} from '../services/UpdateService';
import type { InstalledVersionInfo } from '../../modules/apk-installer';
import {
  OtaSecurityError,
  UpdateError,
  type ReleaseUpdateInfo,
} from '../types/update';
import { useAppLock } from './useAppLock';

export type UpdaterStatus =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'verifying'
  | 'installing'
  | 'error';

export interface ManualCheckResult {
  release: ReleaseUpdateInfo | null;
  error: string | null;
}

interface AppUpdaterContextValue {
  isSupported: boolean;
  installedVersion: InstalledVersionInfo | null;
  availableRelease: ReleaseUpdateInfo | null;
  isBannerVisible: boolean;
  isSheetVisible: boolean;
  status: UpdaterStatus;
  progress: number;
  statusMessage: string | null;
  error: string | null;
  isChecking: boolean;
  isDownloading: boolean;
  checkManually: () => Promise<ManualCheckResult>;
  startUpdate: () => Promise<void>;
  cancelDownload: () => Promise<void>;
  openSheet: () => void;
  closeSheet: () => void;
  dismissBanner: () => void;
}

const AppUpdaterContext = createContext<AppUpdaterContextValue | null>(null);

export interface AppUpdaterProviderProps {
  children: React.ReactNode;
}

export function AppUpdaterProvider({
  children,
}: AppUpdaterProviderProps): React.JSX.Element {
  const { status: lockStatus, suppressNextBackgroundLockOnce } = useAppLock();
  const isSupported = UpdateService.isSupportedPlatform();

  const [installedVersion, setInstalledVersion] =
    useState<InstalledVersionInfo | null>(null);
  const [availableRelease, setAvailableRelease] =
    useState<ReleaseUpdateInfo | null>(null);
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [status, setStatus] = useState<UpdaterStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasRunSilentCheckRef = useRef(false);
  const activeDownloadRef = useRef<ActiveDownloadHandle | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    void UpdateService.getInstalledVersion()
      .then((info) => {
        if (mountedRef.current) setInstalledVersion(info);
      })
      .catch(() => {});

    return () => {
      mountedRef.current = false;
      void activeDownloadRef.current?.cancel();
    };
  }, []);

  // Comprobación silenciosa una vez por sesión tras desbloquear la app
  // (misma línea que Lua UI-087: nunca abre el modal automáticamente,
  // muestra un aviso discreto para no interrumpir el registro rápido).
  useEffect(() => {
    if (!isSupported) return;
    if (hasRunSilentCheckRef.current) return;
    if (lockStatus !== 'unlocked' && lockStatus !== 'noPin') return;

    hasRunSilentCheckRef.current = true;
    void (async () => {
      try {
        const release = await UpdateService.checkForUpdate({ force: false });
        if (release && mountedRef.current) {
          setAvailableRelease(release);
          setIsBannerVisible(true);
        }
      } catch {
        // Silencioso en arranque automático (sin conexión, rate-limit, etc.)
      }
    })();
  }, [isSupported, lockStatus]);

  const checkManually = useCallback(async (): Promise<ManualCheckResult> => {
    if (!isSupported) {
      return {
        release: null,
        error: 'Las actualizaciones automáticas solo están disponibles en Android.',
      };
    }

    setStatus('checking');
    setError(null);
    setStatusMessage(null);

    try {
      const release = await UpdateService.checkForUpdate({ force: true });
      if (!mountedRef.current) return { release: null, error: null };

      setStatus('idle');
      if (release) {
        setAvailableRelease(release);
        setIsBannerVisible(false);
        setIsSheetVisible(true);
        return { release, error: null };
      }
      return { release: null, error: null };
    } catch (err) {
      const msg =
        err instanceof UpdateError || err instanceof OtaSecurityError
          ? err.message
          : 'No se pudo comprobar la versión. Inténtalo de nuevo más tarde.';
      if (mountedRef.current) {
        setStatus('idle');
      }
      return { release: null, error: msg };
    }
  }, [isSupported]);

  const startUpdate = useCallback(async () => {
    if (!availableRelease) return;
    if (status === 'downloading' || status === 'verifying' || status === 'installing') {
      return;
    }

    setStatus('downloading');
    setProgress(0);
    setError(null);
    setStatusMessage('Verificando permiso de instalación…');

    try {
      const canInstall = await UpdateService.canRequestPackageInstalls();
      if (!mountedRef.current) return;

      if (!canInstall) {
        setStatus('idle');
        setStatusMessage(
          'Para instalar la actualización, activa "Permitir desde esta fuente" para Gastos en los ajustes de Android y vuelve a pulsar Actualizar.',
        );
        suppressNextBackgroundLockOnce();
        await UpdateService.openUnknownSourcesSettings();
        return;
      }

      setStatusMessage(`Descargando versión ${availableRelease.version}…`);

      const apkUri = await UpdateService.downloadAndVerifyApk({
        release: availableRelease,
        onDownloadCreated: (handle) => {
          activeDownloadRef.current = handle;
        },
        onProgress: (ratio) => {
          if (!mountedRef.current) return;
          setProgress(ratio);
          if (ratio >= 0.99) {
            setStatus('verifying');
            setStatusMessage('Verificando integridad de la descarga (SHA-256)…');
          }
        },
      });

      activeDownloadRef.current = null;
      if (!mountedRef.current) return;

      setStatus('installing');
      setProgress(1);
      setStatusMessage('Descarga verificada. Abriendo el instalador…');

      suppressNextBackgroundLockOnce();
      await UpdateService.launchNativeInstaller(apkUri);

      if (mountedRef.current) {
        setStatus('idle');
        setStatusMessage(null);
        setIsSheetVisible(false);
        setIsBannerVisible(false);
      }
    } catch (err) {
      activeDownloadRef.current = null;
      if (!mountedRef.current) return;

      if (err instanceof Error && err.message === 'DOWNLOAD_CANCELLED') {
        setStatus('idle');
        setProgress(0);
        setStatusMessage(null);
        setError(null);
        return;
      }

      const message =
        err instanceof OtaSecurityError || err instanceof UpdateError
          ? err.message
          : 'No se pudo completar la actualización. Inténtalo de nuevo más tarde.';

      setStatus('error');
      setStatusMessage(null);
      setError(message);
    }
  }, [availableRelease, status, suppressNextBackgroundLockOnce]);

  const cancelDownload = useCallback(async () => {
    const handle = activeDownloadRef.current;
    activeDownloadRef.current = null;
    if (handle) {
      await handle.cancel();
    }
    if (mountedRef.current) {
      setStatus('idle');
      setProgress(0);
      setStatusMessage(null);
      setError(null);
      setIsSheetVisible(false);
    }
  }, []);

  const openSheet = useCallback(() => {
    if (!availableRelease) return;
    setError(null);
    setStatusMessage(null);
    setIsBannerVisible(false);
    setIsSheetVisible(true);
  }, [availableRelease]);

  const closeSheet = useCallback(() => {
    if (status === 'downloading' || status === 'verifying') {
      void cancelDownload();
      return;
    }
    setError(null);
    setStatusMessage(null);
    setIsSheetVisible(false);
  }, [status, cancelDownload]);

  const dismissBanner = useCallback(() => {
    setIsBannerVisible(false);
  }, []);

  const isChecking = status === 'checking';
  const isDownloading =
    status === 'downloading' || status === 'verifying' || status === 'installing';

  const value = useMemo<AppUpdaterContextValue>(
    () => ({
      isSupported,
      installedVersion,
      availableRelease,
      isBannerVisible,
      isSheetVisible,
      status,
      progress,
      statusMessage,
      error,
      isChecking,
      isDownloading,
      checkManually,
      startUpdate,
      cancelDownload,
      openSheet,
      closeSheet,
      dismissBanner,
    }),
    [
      isSupported,
      installedVersion,
      availableRelease,
      isBannerVisible,
      isSheetVisible,
      status,
      progress,
      statusMessage,
      error,
      isChecking,
      isDownloading,
      checkManually,
      startUpdate,
      cancelDownload,
      openSheet,
      closeSheet,
      dismissBanner,
    ],
  );

  return (
    <AppUpdaterContext.Provider value={value}>
      {children}
    </AppUpdaterContext.Provider>
  );
}

export function useAppUpdater(): AppUpdaterContextValue {
  const ctx = useContext(AppUpdaterContext);
  if (!ctx) {
    throw new Error('useAppUpdater debe usarse dentro de un AppUpdaterProvider');
  }
  return ctx;
}
