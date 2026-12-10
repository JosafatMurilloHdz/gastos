import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { Directory, File, Paths } from 'expo-file-system';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import * as SecureStore from 'expo-secure-store';
import { ApkInstaller, type InstalledVersionInfo } from '../../modules/apk-installer';
import { constantTimeEqual } from '../utils/crypto';
import {
  OtaSecurityError,
  SHA256_HEX_REGEX,
  UpdateError,
  isAllowedDownloadUrl,
  releaseManifestSchema,
  type ReleaseUpdateInfo,
} from '../types/update';

const DEFAULT_GITHUB_REPO = 'JosafatMurilloHdz/gastos';
const KEY_LAST_CHECK_MS = 'app.ota.lastCheckMs';
const OTA_CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000; // 12 horas
const REQUEST_TIMEOUT_MS = 15_000;
const OTA_CACHE_SUBDIR = 'ota_updates';

export interface ActiveDownloadHandle {
  cancel: () => Promise<void>;
}

function getGithubRepo(): string {
  const extra = Constants.expoConfig?.extra as { githubRepo?: unknown } | undefined;
  const configured = typeof extra?.githubRepo === 'string' ? extra.githubRepo.trim() : '';
  return configured || DEFAULT_GITHUB_REPO;
}

function getLatestReleaseApiUrl(repo: string): string {
  return `https://api.github.com/repos/${repo}/releases/latest`;
}

function getLatestManifestDirectUrl(repo: string): string {
  return `https://github.com/${repo}/releases/latest/download/version.json`;
}

async function fetchWithTimeout(
  url: string,
  headers: Record<string, string>,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Comparación por `versionCode` (prioritario en Android) con fallback a semver.
 * Si ambos builds son positivos y `remoteBuild <= installedBuild`, siempre devuelve
 * `false` para impedir proponer downgrades que Android rechazaría.
 */
export function isNewerVersion(params: {
  installedVersion: string;
  installedBuild: number;
  remoteVersion: string;
  remoteBuild: number;
}): boolean {
  const { installedVersion, installedBuild, remoteVersion, remoteBuild } = params;
  if (remoteBuild > 0 && installedBuild > 0) {
    if (remoteBuild > installedBuild) return true;
    if (remoteBuild <= installedBuild) return false;
  }

  const parseParts = (v: string): number[] =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((part) => {
        const n = Number.parseInt(part, 10);
        return Number.isFinite(n) && n >= 0 ? n : 0;
      });

  const instParts = parseParts(installedVersion);
  const remParts = parseParts(remoteVersion);
  const len = Math.max(instParts.length, remParts.length);

  for (let i = 0; i < len; i++) {
    const a = instParts[i] ?? 0;
    const b = remParts[i] ?? 0;
    if (b > a) return true;
    if (b < a) return false;
  }
  return false;
}

function extractManifestUrlFromRelease(releaseJson: unknown): string {
  if (!releaseJson || typeof releaseJson !== 'object') {
    throw new UpdateError(
      'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
    );
  }
  const assets = (releaseJson as { assets?: unknown }).assets;
  if (Array.isArray(assets)) {
    for (const asset of assets) {
      if (
        asset &&
        typeof asset === 'object' &&
        (asset as { name?: unknown }).name === 'version.json' &&
        typeof (asset as { browser_download_url?: unknown }).browser_download_url === 'string'
      ) {
        return (asset as { browser_download_url: string }).browser_download_url;
      }
    }
  }
  throw new UpdateError(
    'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
  );
}

/**
 * Descarga y valida `version.json` de la última release de GitHub.
 * Primero consulta la API de GitHub; si responde con límite de uso (403/429) o error
 * temporal del servidor, usa la URL directa de github.com (sin cuota de API).
 */
async function fetchLatestManifest(): Promise<ReleaseUpdateInfo> {
  const repo = getGithubRepo();
  let manifestUrl: string;

  const apiResp = await fetchWithTimeout(getLatestReleaseApiUrl(repo), {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Gastos-Android-OTA',
  });

  if (apiResp.ok) {
    const releaseData: unknown = await apiResp.json();
    manifestUrl = extractManifestUrlFromRelease(releaseData);
  } else if (apiResp.status === 404) {
    throw UpdateError.fromHttpStatus(404, false);
  } else {
    // Fallback sin cuota de API (403/429 rate-limit o 5xx temporal)
    manifestUrl = getLatestManifestDirectUrl(repo);
  }

  if (!isAllowedDownloadUrl(manifestUrl)) {
    throw new UpdateError(
      'La información de la actualización no viene de una fuente oficial de Gastos, así que se ignoró por seguridad.',
    );
  }

  const manifestResp = await fetchWithTimeout(manifestUrl, {
    Accept: '*/*',
    'User-Agent': 'Gastos-Android-OTA',
  });

  if (!manifestResp.ok) {
    throw UpdateError.fromHttpStatus(manifestResp.status, false);
  }

  const rawText = await manifestResp.text();
  if (!rawText.trim()) {
    throw new UpdateError(
      'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
    );
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(rawText);
  } catch {
    throw new UpdateError(
      'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
    );
  }

  const parsed = releaseManifestSchema.safeParse(decoded);
  if (!parsed.success) {
    throw new UpdateError(
      'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
    );
  }

  return parsed.data;
}

function getOtaCacheDir(): Directory {
  return new Directory(Paths.cache, OTA_CACHE_SUBDIR);
}

/**
 * Servicio de actualizaciones OTA in-app vía GitHub Releases (solo Android).
 * - Sin tokens incrustados en el APK.
 * - Solo-lectura contra dominios HTTPS oficiales de GitHub (`usesCleartextTraffic="false"`).
 * - Verificación obligatoria de integridad SHA-256 en streaming nativo antes de instalar.
 * - Limpieza automática de APKs residuales al arrancar la app.
 */
export const UpdateService = {
  isSupportedPlatform(): boolean {
    return Platform.OS === 'android';
  },

  async getInstalledVersion(): Promise<InstalledVersionInfo> {
    const nativeInfo = await ApkInstaller.getInstalledVersion();
    if (nativeInfo) {
      return nativeInfo;
    }
    const versionName = Constants.expoConfig?.version ?? '0.0.0';
    const versionCode = Constants.expoConfig?.android?.versionCode ?? 0;
    return { versionName, versionCode };
  },

  /**
   * Elimina archivos `.apk` residuales de actualizaciones previas en `cache/ota_updates/`.
   * Seguro de invocar al iniciar la app; nunca lanza errores fatales.
   */
  async cleanupResidualApks(): Promise<void> {
    if (Platform.OS !== 'android') return;
    try {
      const dir = getOtaCacheDir();
      if (!dir.exists) return;
      for (const entry of dir.list()) {
        if (entry instanceof File && entry.name.toLowerCase().endsWith('.apk')) {
          try {
            entry.delete();
          } catch {
            // Continuar con el resto de archivos
          }
        }
      }
    } catch {
      // Fallo no crítico en limpieza de caché
    }
  },

  /**
   * Comprueba si existe una nueva release en GitHub.
   * Si `force` es `false`, respeta el intervalo mínimo de 12 horas.
   * Devuelve `null` si ya tienes la última versión o no aplica (ej. iOS).
   */
  async checkForUpdate(options?: { force?: boolean }): Promise<ReleaseUpdateInfo | null> {
    if (Platform.OS !== 'android') return null;

    const force = options?.force ?? false;
    const nowMs = Date.now();

    if (!force) {
      try {
        const stored = await SecureStore.getItemAsync(KEY_LAST_CHECK_MS);
        const lastMs = stored ? Number.parseInt(stored, 10) : 0;
        if (Number.isFinite(lastMs) && nowMs - lastMs < OTA_CHECK_INTERVAL_MS) {
          return null;
        }
      } catch {
        // Si SecureStore falla al leer el timestamp, continuar con la comprobación
      }
    }

    try {
      const candidate = await fetchLatestManifest();
      const installed = await this.getInstalledVersion();

      const hasNewer = isNewerVersion({
        installedVersion: installed.versionName,
        installedBuild: installed.versionCode,
        remoteVersion: candidate.version,
        remoteBuild: candidate.versionCode,
      });

      if (
        hasNewer &&
        (!candidate.apkUrl ||
          !isAllowedDownloadUrl(candidate.apkUrl) ||
          !SHA256_HEX_REGEX.test(candidate.sha256))
      ) {
        throw new UpdateError(
          'La nueva versión todavía no está lista para instalarse desde la app. Inténtalo más tarde.',
        );
      }

      // Registrar timestamp solo cuando la comprobación completa tuvo éxito
      await SecureStore.setItemAsync(KEY_LAST_CHECK_MS, String(nowMs)).catch(() => {});
      return hasNewer ? candidate : null;
    } catch (err) {
      if (err instanceof UpdateError || err instanceof OtaSecurityError) {
        throw err;
      }
      throw UpdateError.fromUnknown(err, false);
    }
  },

  /**
   * Descarga el APK con reporte de progreso (`0..1`), valida obligatoriamente
   * su SHA-256 en nativo con comparación constant-time y devuelve la URI local.
   */
  async downloadAndVerifyApk(params: {
    release: ReleaseUpdateInfo;
    onProgress: (progress: number) => void;
    onDownloadCreated?: (handle: ActiveDownloadHandle) => void;
  }): Promise<string> {
    const { release, onProgress, onDownloadCreated } = params;

    if (!isAllowedDownloadUrl(release.apkUrl)) {
      throw new OtaSecurityError(
        'La actualización no viene de una fuente oficial de Gastos, así que se canceló por seguridad.',
      );
    }

    const expectedHash = release.sha256.toLowerCase().trim();
    if (!SHA256_HEX_REGEX.test(expectedHash)) {
      throw new OtaSecurityError(
        'La publicación de la actualización está incompleta, así que no se descargó. Inténtalo más tarde.',
      );
    }

    const dir = getOtaCacheDir();
    if (!dir.exists) {
      dir.create({ intermediates: true });
    }

    const safeVersion = release.version.replace(/[^0-9A-Za-z._-]/g, '_');
    const targetFile = new File(dir, `gastos_${safeVersion}.apk`);
    if (targetFile.exists) {
      targetFile.delete();
    }

    let cancelled = false;
    const downloadResumable = LegacyFileSystem.createDownloadResumable(
      release.apkUrl,
      targetFile.uri,
      {
        headers: {
          Accept: '*/*',
          'User-Agent': 'Gastos-Android-OTA',
        },
      },
      (progressEvent) => {
        const total = progressEvent.totalBytesExpectedToWrite;
        if (total > 0) {
          const ratio = Math.min(1, Math.max(0, progressEvent.totalBytesWritten / total));
          onProgress(ratio);
        }
      },
    );

    onDownloadCreated?.({
      cancel: async () => {
        cancelled = true;
        try {
          await downloadResumable.cancelAsync();
        } catch {
          // Ignorar errores al cancelar
        }
      },
    });

    try {
      const result = await downloadResumable.downloadAsync();
      if (cancelled) {
        throw new Error('DOWNLOAD_CANCELLED');
      }
      if (!result || (result.status !== 200 && result.status !== 206)) {
        const status = result?.status;
        if (typeof status === 'number' && status >= 400) {
          throw UpdateError.fromHttpStatus(status, true);
        }
        throw new UpdateError(
          'No se pudo descargar la actualización. Inténtalo de nuevo más tarde.',
        );
      }
    } catch (err) {
      if (targetFile.exists) {
        try {
          targetFile.delete();
        } catch {
          // Ignorar error limpiando archivo parcial
        }
      }
      if (cancelled || (err instanceof Error && err.message === 'DOWNLOAD_CANCELLED')) {
        throw new Error('DOWNLOAD_CANCELLED');
      }
      if (err instanceof UpdateError || err instanceof OtaSecurityError) {
        throw err;
      }
      throw UpdateError.fromUnknown(err, true);
    }

    // Verificación obligatoria de integridad SHA-256 en hilo nativo
    let actualHash: string;
    try {
      actualHash = (await ApkInstaller.computeFileSha256(targetFile.uri)).toLowerCase().trim();
    } catch {
      if (targetFile.exists) {
        try {
          targetFile.delete();
        } catch {
          // Ignorar
        }
      }
      throw new OtaSecurityError(
        'No se pudo verificar la integridad de la descarga y se descartó por seguridad.',
      );
    }

    if (!SHA256_HEX_REGEX.test(actualHash) || !constantTimeEqual(actualHash, expectedHash)) {
      if (targetFile.exists) {
        try {
          targetFile.delete();
        } catch {
          // Ignorar
        }
      }
      throw new OtaSecurityError(
        'La descarga no pasó la verificación de seguridad (SHA-256) y se descartó. Inténtalo de nuevo.',
      );
    }

    return targetFile.uri;
  },

  async canRequestPackageInstalls(): Promise<boolean> {
    return ApkInstaller.canRequestPackageInstalls();
  },

  async openUnknownSourcesSettings(): Promise<void> {
    try {
      await ApkInstaller.openUnknownSourcesSettings();
    } catch {
      throw new UpdateError(
        'No se pudieron abrir los ajustes de Android. Activa el permiso en ' +
          'Ajustes › Apps › Gastos › Instalar apps desconocidas.',
      );
    }
  },

  async launchNativeInstaller(apkUri: string): Promise<void> {
    try {
      await ApkInstaller.installApk(apkUri);
    } catch {
      throw new UpdateError(
        'No se pudo abrir el instalador de Android. Inténtalo de nuevo.',
      );
    }
  },
};
