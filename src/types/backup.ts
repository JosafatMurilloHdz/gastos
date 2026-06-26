import type {
  Account,
  CatalogoConcepto,
  Concept,
  Deposit,
  PlanRecurrente,
  PlannedExpense,
  RealExpense,
  Transfer,
} from './models';

// VUL-009: bumpeamos la versión del esquema porque agregamos
// `signature` al payload. Los archivos v1 (sin firma) siguen
// siendo aceptables en import (con warning), pero las nuevas
// exportaciones son v2 y siempre van firmadas.
export const CURRENT_BACKUP_VERSION = 2;
export const MIN_SUPPORTED_BACKUP_VERSION = 1;

export interface BackupTables {
  cuentas: Account[];
  conceptos: Concept[];
  gastosReales: RealExpense[];
  gastosPrevistos: PlannedExpense[];
  depositos: Deposit[];
  transferencias: Transfer[];
  catalogoConceptos: CatalogoConcepto[];
  planesRecurrentes: PlanRecurrente[];
}

export interface BackupPayload {
  schemaVersion: number;
  appVersion: string;
  appPlatform: 'android' | 'ios' | 'unknown';
  exportedAt: string;
  exportedAtDevice: string;
  tables: BackupTables;
  /**
   * VUL-009: HMAC-SHA256 del resto del payload (sin este campo),
   * en hex. Calculado con una clave aleatoria de 32 bytes
   * guardada en SecureStore bajo `auth.backup.signer`. Ausente en
   * respaldos v1 (legacy) — esos se aceptan en import con un
   * warning, no se firman.
   */
  signature?: string;
}

export interface BackupSummary {
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  totalRows: number;
  counts: {
    cuentas: number;
    conceptos: number;
    gastosReales: number;
    gastosPrevistos: number;
    depositos: number;
    transferencias: number;
    catalogoConceptos: number;
    planesRecurrentes: number;
  };
}
