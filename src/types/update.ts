import { z } from 'zod';

export const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/;

/**
 * Verifica que una URL sea HTTPS y pertenezca exclusivamente a dominios
 * oficiales de GitHub (github.com o githubusercontent.com).
 */
export function isAllowedDownloadUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'github.com' ||
      host.endsWith('.github.com') ||
      host === 'githubusercontent.com' ||
      host.endsWith('.githubusercontent.com')
    );
  } catch {
    return false;
  }
}

export const releaseManifestSchema = z.object({
  version: z.string().trim().min(1).max(32),
  versionCode: z.number().int().nonnegative(),
  apkUrl: z.string().trim().min(1).max(1000),
  sizeMb: z.number().finite().nonnegative().default(0),
  sha256: z
    .string()
    .trim()
    .transform((s) => s.toLowerCase()),
  publishedAt: z.string().max(64).default(''),
  changelog: z
    .string()
    .max(4000)
    .default('Mejoras de rendimiento y estabilidad en Gastos.'),
});

export type ReleaseUpdateInfo = z.infer<typeof releaseManifestSchema>;

/**
 * Error específico de seguridad o integridad durante una actualización OTA
 * (dominio no oficial, manifiesto incompleto o SHA-256 inválido).
 */
export class OtaSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OtaSecurityError';
  }
}

/**
 * Error operacional al consultar o descargar una actualización, con mensajes
 * claros en español para el usuario.
 */
export class UpdateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpdateError';
  }

  static fromHttpStatus(status: number, downloading = false): UpdateError {
    if (status === 403 || status === 429) {
      return new UpdateError(
        'El servidor de actualizaciones recibió demasiadas consultas desde tu red. ' +
          'Inténtalo de nuevo en unos minutos.',
      );
    }
    if (status === 404) {
      return new UpdateError(
        downloading
          ? 'La actualización ya no está disponible para descargar. Busca actualizaciones de nuevo.'
          : 'Todavía no hay una versión publicada para descargar.',
      );
    }
    if (status >= 500) {
      return new UpdateError(
        'El servidor de actualizaciones no está disponible ahora. Inténtalo más tarde.',
      );
    }
    return new UpdateError(
      downloading
        ? `No se pudo descargar la actualización (código ${status}). Inténtalo de nuevo más tarde.`
        : `No se pudo comprobar la versión (código ${status}). Inténtalo de nuevo más tarde.`,
    );
  }

  static fromUnknown(err: unknown, downloading = false): UpdateError {
    if (err instanceof UpdateError) return err;
    if (err instanceof Error) {
      if (err.name === 'AbortError') {
        return new UpdateError(
          'La conexión tardó demasiado. Inténtalo de nuevo con mejor señal.',
        );
      }
      const msg = err.message.toLowerCase();
      if (
        msg.includes('network request failed') ||
        msg.includes('failed to fetch') ||
        msg.includes('unable to resolve host') ||
        msg.includes('network is unreachable')
      ) {
        return new UpdateError(
          'No hay conexión a internet. Revisa tu red e inténtalo de nuevo.',
        );
      }
      if (msg.includes('enospc') || msg.includes('no space left')) {
        return new UpdateError(
          'No se pudo guardar la actualización en el teléfono. Libera espacio e inténtalo de nuevo.',
        );
      }
    }
    return new UpdateError(
      downloading
        ? 'No se pudo descargar la actualización. Inténtalo de nuevo más tarde.'
        : 'No se pudo comprobar la versión. Inténtalo de nuevo más tarde.',
    );
  }
}
