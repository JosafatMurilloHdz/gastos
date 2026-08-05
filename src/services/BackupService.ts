import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Directory, File, Paths } from 'expo-file-system';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import QuickCrypto from 'react-native-quick-crypto';
import { z } from 'zod';
import { getDatabase } from '../database/connection';
import { BackupRepository } from '../repositories/BackupRepository';
import { notifyDataChanged } from './DataSync';
import { constantTimeEqual } from '../utils/crypto';
import {
  CURRENT_BACKUP_VERSION,
  MIN_SUPPORTED_BACKUP_VERSION,
  type BackupPayload,
  type BackupSummary,
  type BackupTables,
} from '../types/backup';
import { toTimestampISO } from '../utils/date';

const SALDO_MIN = -1_000_000_000;
const SALDO_MAX = 1_000_000_000;

// VUL-017: límites de longitud para strings del backup. Sin estos
// caps, un JSON manipulado con `concepto: 'A'.repeat(50_000_000)`
// parsea, valida, y se inserta en la DB — cualquier render
// posterior (lista de gastos, historial) crashea por OOM.
const MAX_ID = 36;             // UUID v4
const MAX_TIMESTAMP = 30;      // ISO-8601 típico: "2026-06-26T12:34:56.789Z"
const MAX_CONCEPTO = 200;      // "Café con leche y medialunas"
const MAX_NOMBRE = 200;
const MAX_CATEGORIA = 100;     // "Transporte", "Comida"
const MAX_MOTIVO = 200;        // Depósitos/transferencias
const MAX_NOTAS = 500;         // Notas opcionales en gastos

const accountSchema = z
  .object({
    id: z.string().min(1).max(MAX_ID),
    tipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']),
    // VUL-015: rango ±$1,000,000,000 (alineado con el CHECK del schema
    // en migración v7). Rechaza `NaN` (ya cubierto por `.finite()`),
    // `Infinity` (idem), y overflows tipo `±1e15` inyectados via
    // backup manipulado.
    saldo: z.number().finite().min(SALDO_MIN).max(SALDO_MAX),
    createdAt: z.string().min(1).max(MAX_TIMESTAMP),
    updatedAt: z.string().min(1).max(MAX_TIMESTAMP),
  })
  // VUL-015: regla cruzada — `saldo < 0` solo permitido en
  // `TARJETA_CREDITO` (la deuda de tarjeta se representa con saldo
  // negativo; las otras 3 cuentas no pueden quedar al debe).
  .refine(
    (acc) => acc.tipo === 'TARJETA_CREDITO' || acc.saldo >= 0,
    {
      message:
        'saldo negativo solo permitido en TARJETA_CREDITO (representa deuda)',
      path: ['saldo'],
    },
  );

const conceptSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  nombre: z.string().min(1).max(MAX_NOMBRE),
  usoCount: z.number().int().min(0),
  lastUsedAt: z.string().min(1).max(MAX_TIMESTAMP),
});

const realExpenseSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  monto: z.number().positive(),
  concepto: z.string().min(1).max(MAX_CONCEPTO),
  conceptoId: z.string().max(MAX_ID).nullable(),
  cuentaTipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
  notas: z.string().max(MAX_NOTAS).nullable(),
  categoria: z.string().max(MAX_CATEGORIA).nullable().optional(),
});

const plannedSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  concepto: z.string().min(1).max(MAX_CONCEPTO),
  montoPrevisto: z.number().positive(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  categoria: z.string().max(MAX_CATEGORIA).nullable(),
  completado: z.union([z.literal(0), z.literal(1)]),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
});

const depositSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  cuentaTipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']),
  monto: z.number().positive(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
  concepto: z.string().max(MAX_MOTIVO).nullable(),
});

const transferSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  origenTipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']),
  destinoTipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']),
  monto: z.number().positive(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
  concepto: z.string().max(MAX_MOTIVO).nullable(),
});

const catalogoSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  nombre: z.string().min(1).max(MAX_NOMBRE),
  montoSugerido: z.number().positive(),
  activo: z.union([z.literal(0), z.literal(1)]),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
  updatedAt: z.string().min(1).max(MAX_TIMESTAMP),
});

const planRecurrenteSchema = z.object({
  id: z.string().min(1).max(MAX_ID),
  concepto: z.string().min(1).max(MAX_CONCEPTO),
  montoPrevisto: z.number().positive(),
  diasSemana: z.array(z.number().int().min(0).max(6)),
  cuentaTipo: z.enum(['EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'AHORRO']).nullable(),
  categoria: z.string().max(MAX_CATEGORIA).nullable(),
  activo: z.union([z.literal(0), z.literal(1)]),
  createdAt: z.string().min(1).max(MAX_TIMESTAMP),
  updatedAt: z.string().min(1).max(MAX_TIMESTAMP),
});

const tablesSchema = z.object({
  cuentas: z.array(accountSchema),
  conceptos: z.array(conceptSchema),
  gastosReales: z.array(realExpenseSchema),
  gastosPrevistos: z.array(plannedSchema),
  depositos: z.array(depositSchema),
  transferencias: z.array(transferSchema),
  catalogoConceptos: z.array(catalogoSchema),
  planesRecurrentes: z.array(planRecurrenteSchema),
});

// VUL-009: la firma es opcional (los respaldos v1 no la tienen).
// En pickBackupFile validamos la firma si `schemaVersion === 2`.
const backupSchema = z.object({
  schemaVersion: z
    .number()
    .int()
    .min(MIN_SUPPORTED_BACKUP_VERSION)
    .max(CURRENT_BACKUP_VERSION),
  appVersion: z.string().min(1),
  appPlatform: z.enum(['android', 'ios', 'unknown']),
  exportedAt: z.string().min(1),
  exportedAtDevice: z.string().min(1),
  tables: tablesSchema,
  signature: z
    .string()
    .regex(/^[0-9a-f]{64}$/u, 'signature debe ser hex de 64 chars (SHA-256)')
    .optional(),
});

function appPlatform(): 'android' | 'ios' | 'unknown' {
  if (Platform.OS === 'android') return 'android';
  if (Platform.OS === 'ios') return 'ios';
  return 'unknown';
}

// ============================================================================
// VUL-009: firma HMAC-SHA256 del payload del backup
// ============================================================================
//
// La clave de firma es un secreto aleatorio de 32 bytes guardado en
// SecureStore bajo `auth.backup.signer`. Se genera perezosamente en
// la primera exportación y persiste entre sesiones.
//
// Sobrevive a "Borrar todos los datos" (que NO limpia SecureStore).
// Solo se pierde si el usuario elige "Borrar todo (incluye PIN y
// biometría)" (VUL-033), que sí limpia SecureStore. En ese caso,
// los respaldos v2 existentes quedan sin clave de verificación —
// al intentar restaurarlos, la verificación falla con un mensaje
// claro (no se hace fallback silencioso).
//
// Decisión: opción B del análisis. Justificación:
//   - La clave dedicada en SecureStore evita que un cambio de PIN
//     invalide respaldos previos (sería el caso con la opción A,
//     que derivaba la clave del hash del PIN).
//   - Es simple y no requiere UI nueva.
//   - El riesgo de "Borrar todo incluyendo PIN" invalidando
//     respaldos es aceptable: ese flujo ya es destructivo extremo
//     y el usuario lo confirma con palabra mágica.
const KEY_BACKUP_SIGNER = 'auth.backup.signer';

async function getOrCreateBackupSignerKey(): Promise<Uint8Array> {
  const existing = await SecureStore.getItemAsync(KEY_BACKUP_SIGNER);
  if (existing) {
    // La clave se guarda en hex (mismo formato que los salts).
    const out = new Uint8Array(existing.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(existing.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }
  const bytes = await Crypto.getRandomBytesAsync(32);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  await SecureStore.setItemAsync(KEY_BACKUP_SIGNER, hex);
  return bytes;
}

function hmacSha256Hex(key: Uint8Array, message: string): string {
  // createHmac devuelve un objeto con .update(message).digest('hex').
  // Usamos la API sincrónica de quick-crypto; es 1 sola llamada.
  const hmac = QuickCrypto.createHmac('sha256', key);
  hmac.update(message, 'utf-8');
  return hmac.digest('hex');
}

function canonicalJsonOfPayload(payload: BackupPayload): string {
  // Serializa el payload EXCLUYENDO el campo `signature`. Se usa
  // `JSON.stringify` con orden de inserción estable (V8 lo
  // garantiza desde siempre; en otros engines, depende de la
  // implementación de `JSON.stringify`).
  const { signature: _ignored, ...rest } = payload;
  return JSON.stringify(rest, null, 2);
}

async function signPayload(payload: BackupPayload): Promise<string> {
  const key = await getOrCreateBackupSignerKey();
  return hmacSha256Hex(key, canonicalJsonOfPayload(payload));
}

async function verifyPayloadSignatureAsync(
  payload: BackupPayload,
): Promise<boolean> {
  if (!payload.signature) return false;
  const keyHex = await SecureStore.getItemAsync(KEY_BACKUP_SIGNER);
  if (!keyHex) return false;
  const key = new Uint8Array(keyHex.length / 2);
  for (let i = 0; i < key.length; i++) {
    key[i] = parseInt(keyHex.slice(i * 2, i * 2 + 2), 16);
  }
  const expected = hmacSha256Hex(key, canonicalJsonOfPayload(payload));
  return constantTimeEqual(expected, payload.signature);
}

// VUL-010: leer la versión real desde `expo-constants` en lugar de
// hardcodear `'1.0.0'`. Cuando la app se actualice a 1.1.0+, los
// respaldos reflejarán la versión de origen correcta. `RestoreConfirmSheet`
// muestra este valor al usuario antes de confirmar el restore.
function appVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

// MEJ-020: exportada para que `BackupSection` la reuse (estaba
// duplicada byte-a-byte).
export function buildSummary(payload: BackupPayload): BackupSummary {
  const counts = {
    cuentas: payload.tables.cuentas.length,
    conceptos: payload.tables.conceptos.length,
    gastosReales: payload.tables.gastosReales.length,
    gastosPrevistos: payload.tables.gastosPrevistos.length,
    depositos: payload.tables.depositos.length,
    transferencias: payload.tables.transferencias.length,
    catalogoConceptos: payload.tables.catalogoConceptos.length,
    planesRecurrentes: payload.tables.planesRecurrentes.length,
  };
  return {
    schemaVersion: payload.schemaVersion,
    appVersion: payload.appVersion,
    exportedAt: payload.exportedAt,
    counts,
    totalRows: Object.values(counts).reduce((acc, n) => acc + n, 0),
  };
}

async function buildBackupPayload(): Promise<BackupPayload> {
  const db = await getDatabase();
  const tables = BackupRepository.exportAll(db);

  const unsigned: BackupPayload = {
    schemaVersion: CURRENT_BACKUP_VERSION,
    appVersion: appVersion(),
    appPlatform: appPlatform(),
    exportedAt: new Date().toISOString(),
    exportedAtDevice: toTimestampISO(),
    tables,
  };
  const signature = await signPayload(unsigned);
  return { ...unsigned, signature };
}

export const BackupService = {
  async exportBackup(): Promise<{ uri: string; fileName: string; summary: BackupSummary }> {
    const payload = await buildBackupPayload();

    const summary = buildSummary(payload);
    const json = JSON.stringify(payload, null, 2);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const fileName = `gastos-backup-${dateSlug}.json`;

    const file = new File(Paths.cache, fileName);
    if (file.exists) {
      file.delete();
    }
    file.create();
    file.write(json);

    return { uri: file.uri, fileName, summary };
  },

  // UX1-012: `shareBackup` retorna un campo `action` con el
  // resultado de la apertura del share sheet. Limitación de
  // `expo-sharing@56.0.18`: `Sharing.shareAsync` retorna
  // `Promise<void>` — no expone la acción del usuario (no se
  // puede distinguir "compartió" de "canceló"). El campo
  // `action` queda en el retorno para una eventual API que sí
  // lo exponga; por ahora retornamos 'shared' si se abrió el
  // sheet (el archivo ya está generado) y 'unavailable' si no
  // hay sheet. La UI no muestra alerta en 'dismissed' aunque
  // ese caso es inalcanzable hoy.
  async shareBackup(): Promise<{
    fileName: string;
    summary: BackupSummary;
    action: 'shared' | 'dismissed' | 'unavailable';
  }> {
    const { uri, fileName, summary } = await this.exportBackup();

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      return { fileName, summary, action: 'unavailable' };
    }

    try {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/json',
        dialogTitle: 'Guardar respaldo de Gastos',
      });
      // `expo-sharing@56.0.18` retorna `void` desde `shareAsync`,
      // no un objeto con `action`. Asumimos 'shared' (el sheet se
      // abrió) y dejamos el contrato para una versión futura.
      await SecureStore.setItemAsync('backup.lastManual', Date.now().toString());
      return { fileName, summary, action: 'shared' };
    } finally {
      try {
        new File(uri).delete();
      } catch {}
    }
  },

  async pickBackupFile(): Promise<BackupPayload | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'public.json', '*/*'],
      copyToCacheDirectory: true,
    });

    if (result.canceled) return null;
    const asset = result.assets?.[0];
    if (!asset?.uri) {
      throw new Error('No se pudo acceder al archivo seleccionado');
    }

    // VUL-023: Cap de tamaño (50 MB) para prevenir DoS (OOM) en el parseo
    if (asset.size && asset.size > 50 * 1024 * 1024) {
      throw new Error('El archivo es demasiado grande (máximo 50MB)');
    }

    // La nueva API `new File(uri).text()` falla con "Missing 'READ' permission"
    // cuando el URI proviene del document picker en Android, porque no usa
    // el `ContentResolver` para abrir content:// URIs / SAF. Usamos la API
    // legacy (`expo-file-system/legacy`) que sí los maneja vía SAF nativo.
    // (BUG-RESTORE-2)
    const text = await LegacyFileSystem.readAsStringAsync(asset.uri);

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('El archivo no es un JSON válido');
    }

    const validated = backupSchema.safeParse(parsed);
    if (!validated.success) {
      const firstIssue = validated.error.issues[0];
      const path = firstIssue?.path?.join('.') ?? 'archivo';
      const reason = firstIssue?.message ?? 'estructura inválida';
      throw new Error(`El respaldo no es válido (${path}: ${reason})`);
    }

    const payload = validated.data as BackupPayload;

    // VUL-009: verificar la firma del payload.
    //
    // 3 casos:
    // 1. schemaVersion === 2 con signature → verificar HMAC. Si no
    //    matchea, rechazar con error claro. Si la clave de firma
    //    no existe en SecureStore (caso "Borrar todo incluyendo
    //    PIN"), también rechazar.
    // 2. schemaVersion === 2 sin signature → archivo corrupto o
    //    manipulado. Rechazar.
    // 3. schemaVersion === 1 (legacy) sin signature → aceptar con
    //    warning silencioso. Los legacy no tenían signature; la
    //    validación zod ya pasó.
    if (payload.schemaVersion === 2) {
      if (!payload.signature) {
        throw new Error(
          'El respaldo v2 no tiene firma. El archivo puede estar corrupto o manipulado.',
        );
      }
      const ok = await verifyPayloadSignatureAsync(payload);
      if (!ok) {
        throw new Error(
          'La firma del respaldo no es válida. El archivo fue modificado o proviene de otro dispositivo. Si hiciste "Borrar todo (incluye PIN)" en este dispositivo, los respaldos previos quedan sin clave de verificación.',
        );
      }
    }

    return payload;
  },

  async restoreBackup(payload: BackupPayload): Promise<BackupSummary> {
    const db = await getDatabase();
    const tables: BackupTables = payload.tables;
    BackupRepository.importAll(db, tables);
    notifyDataChanged();
    return buildSummary(payload);
  },

  // ============================================================================
  // Auto-backup (NEC-011 / NEC-012)
  // ============================================================================

  async getFrequencyDays(): Promise<number> {
    const val = await SecureStore.getItemAsync('backup.frequency');
    return val ? parseInt(val, 10) : 0; // 0 = desactivado
  },

  async getLastManualBackupDate(): Promise<number> {
    const val = await SecureStore.getItemAsync('backup.lastManual');
    return val ? parseInt(val, 10) : 0;
  },

  async dismissReminder(): Promise<void> {
    await SecureStore.setItemAsync('backup.reminderDismissed', Date.now().toString());
  },

  async shouldShowReminder(): Promise<boolean> {
    const freq = await this.getFrequencyDays();
    if (freq > 0) return false; // Tiene auto-backup

    const lastManual = await this.getLastManualBackupDate();
    const lastDismissStr = await SecureStore.getItemAsync('backup.reminderDismissed');
    const lastDismiss = lastDismissStr ? parseInt(lastDismissStr, 10) : 0;
    
    const now = Date.now();
    const daysSinceManual = (now - lastManual) / (1000 * 60 * 60 * 24);
    const daysSinceDismiss = (now - lastDismiss) / (1000 * 60 * 60 * 24);

    return daysSinceManual > 7 && daysSinceDismiss > 3;
  },

  async setFrequencyDays(days: number): Promise<void> {
    await SecureStore.setItemAsync('backup.frequency', days.toString());
  },

  async getLastAutoBackupDate(): Promise<number> {
    const val = await SecureStore.getItemAsync('backup.lastAuto');
    return val ? parseInt(val, 10) : 0;
  },

  async autoBackup(): Promise<void> {
    const freq = await this.getFrequencyDays();
    if (freq <= 0) return;

    const last = await this.getLastAutoBackupDate();
    const now = Date.now();
    const daysSince = (now - last) / (1000 * 60 * 60 * 24);

    if (daysSince >= freq) {
      const payload = await buildBackupPayload();
      const json = JSON.stringify(payload, null, 2);
      const dateSlug = payload.exportedAt.replace(/[:.]/g, '-');
      const fileName = `gastos-autobackup-${dateSlug}.json`;
      
      const backupDir = new Directory(Paths.document, 'backups');
      if (!backupDir.exists) backupDir.create();

      const file = new File(backupDir, fileName);
      file.create();
      file.write(json);

      await this.rotateAutoBackups(backupDir, 5);
      await SecureStore.setItemAsync('backup.lastAuto', now.toString());
    }
  },

  async rotateAutoBackups(dir: any, maxCount: number) {
    const files = dir.getFiles();
    if (files.length <= maxCount) return;

    // Ordenar por fecha de creación ascendente (el más viejo primero)
    // expo-file-system Directory.getFiles() retorna arreglo de Files
    files.sort((a: any, b: any) => {
      // Intentamos usar metadata de fecha si estuviera expuesto, o bien por nombre (gastos-autobackup-YYYY-MM-DD...)
      return a.name.localeCompare(b.name);
    });

    const toDelete = files.length - maxCount;
    for (let i = 0; i < toDelete; i++) {
      try {
        files[i].delete();
      } catch {}
    }
  },
};
