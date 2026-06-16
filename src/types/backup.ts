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

export const CURRENT_BACKUP_VERSION = 1;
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
