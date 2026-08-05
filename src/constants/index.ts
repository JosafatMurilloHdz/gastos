import type { AccountType } from '../types/models';

export const ACCOUNT_LABELS: Record<AccountType, string> = {
  EFECTIVO: 'Efectivo',
  TARJETA_DEBITO: 'Tarjeta de débito',
  TARJETA_CREDITO: 'Tarjeta de crédito',
  AHORRO: 'Ahorro',
};

export const ACCOUNT_SHORT_LABELS: Record<AccountType, string> = {
  EFECTIVO: 'efectivo',
  TARJETA_DEBITO: 'débito',
  TARJETA_CREDITO: 'crédito',
  AHORRO: 'ahorro',
};

export const DEFAULT_CATEGORIES = [
  'Alimentos',
  'Transporte',
  'Vivienda',
  'Ocio',
  'Salud',
  'Educación',
  'Servicios',
  'Ropa',
  'Otros',
];
