export type AccountType =
  | 'EFECTIVO'
  | 'TARJETA_DEBITO'
  | 'TARJETA_CREDITO'
  | 'AHORRO';

export interface Account {
  id: string;
  tipo: AccountType;
  saldo: number;
  createdAt: string;
  updatedAt: string;
}

export interface Concept {
  id: string;
  nombre: string;
  usoCount: number;
  lastUsedAt: string;
}

export interface RealExpense {
  id: string;
  monto: number;
  concepto: string;
  conceptoId: string | null;
  cuentaTipo: AccountType;
  fecha: string;
  createdAt: string;
  notas: string | null;
  categoria: string | null;
}

export interface PlannedExpense {
  id: string;
  concepto: string;
  montoPrevisto: number;
  fecha: string;
  categoria: string | null;
  completado: 0 | 1;
  createdAt: string;
}

export interface Deposit {
  id: string;
  cuentaTipo: AccountType;
  monto: number;
  fecha: string;
  createdAt: string;
  concepto: string | null;
}

export interface Transfer {
  id: string;
  origenTipo: AccountType;
  destinoTipo: AccountType;
  monto: number;
  fecha: string;
  createdAt: string;
  concepto: string | null;
}

export interface CatalogoConcepto {
  id: string;
  nombre: string;
  montoSugerido: number;
  activo: 0 | 1;
  createdAt: string;
  updatedAt: string;
}

export interface PlanRecurrente {
  id: string;
  concepto: string;
  montoPrevisto: number;
  diasSemana: number[];
  cuentaTipo: AccountType | null;
  categoria: string | null;
  activo: 0 | 1;
  createdAt: string;
  updatedAt: string;
}

export interface PlannedVsActualItem {
  concepto: string;
  planeado: number;
  real: number;
  delta: number;
  status: 'matched-ok' | 'matched-over' | 'planned-only' | 'actual-only';
}

export interface PlannedVsActualDay {
  fecha: string;
  items: PlannedVsActualItem[];
  totalPlaneado: number;
  totalReal: number;
  totalDelta: number;
}

export interface PlannedVsActualResult {
  days: PlannedVsActualDay[];
  totalPlaneado: number;
  totalReal: number;
  totalDelta: number;
}

export interface DailySummary {
  fecha: string;
  gastado: number;
  depositado: number;
  neto: number;
}

export type Movement =
  | (RealExpense & { type: 'EXPENSE' })
  | (Deposit & { type: 'DEPOSIT' })
  | (Transfer & { type: 'TRANSFER' });

export interface AddExpenseInput {
  monto: number;
  concepto: string;
  cuentaTipo: AccountType;
  fecha?: string;
  notas?: string | null;
  categoria?: string | null;
}

export interface TransferInput {
  origenTipo: AccountType;
  destinoTipo: AccountType;
  monto: number;
  fecha?: string;
  concepto?: string | null;
}
