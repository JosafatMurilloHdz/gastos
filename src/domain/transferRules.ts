import type { AccountType } from '../types/models';

/**
 * MEJ-019: reglas de transferencia de fondos entre cuentas.
 *
 * Antes: las reglas vivían hardcoded en `AccountCard.tsx` y el
 * `AccountService.transfer` solo validaba el caso genérico
 * `origen !== 'TARJETA_CREDITO'`. Eso significaba que el service
 * permitía combinaciones que la UI no ofrecía (ej. EFECTIVO→AHORRO
 * era válido en el service pero invisible en la UI → confusión
 * si alguna integración futura intentaba esa combinación).
 *
 * Ahora: fuente única de verdad en `domain/`. Tanto la UI
 * (`AccountCard`) como el service (`AccountService.transfer`)
 * consultan este módulo. Si se agrega/modifica una regla, ambos
 * lados se enteran.
 *
 * Reglas:
 * - EFECTIVO: no permite transferencias como origen.
 * - TARJETA_DEBITO: → EFECTIVO ("Retiro"), → AHORRO ("Para ahorro"), → TARJETA_CREDITO ("Pagar crédito").
 * - TARJETA_CREDITO: no permite transferencias desde (origen).
 *   (Permite como destino: ej. desde débito se puede pagar el crédito.)
 * - AHORRO: → TARJETA_DEBITO ("Mover a débito").
 *
 * El `label` es el texto que muestra la UI. Mantenerlo aquí (en
 * vez de en i18n) es intencional: la app es monolingüe (es-MX)
 * y el dominio es el dueño de la regla.
 */

export interface TransferRule {
  from: AccountType;
  to: AccountType;
  label: string;
}

export const TRANSFER_RULES: ReadonlyArray<TransferRule> = [
  { from: 'TARJETA_DEBITO', to: 'EFECTIVO', label: 'Retiro' },
  { from: 'TARJETA_DEBITO', to: 'AHORRO', label: 'Para ahorro' },
  { from: 'TARJETA_DEBITO', to: 'TARJETA_CREDITO', label: 'Pagar crédito' },
  { from: 'AHORRO', to: 'TARJETA_DEBITO', label: 'Mover a débito' },
];

const TRANSFERS_BY_FROM: ReadonlyMap<AccountType, ReadonlyArray<TransferRule>> =
  new Map(
    TRANSFER_RULES.reduce<Map<AccountType, TransferRule[]>>((acc, rule) => {
      const list = acc.get(rule.from) ?? [];
      list.push(rule);
      acc.set(rule.from, list);
      return acc;
    }, new Map()),
  );

/**
 * Devuelve las transferencias permitidas desde `from`. Si no hay
 * reglas para esa cuenta, retorna array vacío (la UI no muestra
 * chips de transferencia).
 */
export function getTransfersFrom(from: AccountType): ReadonlyArray<TransferRule> {
  return TRANSFERS_BY_FROM.get(from) ?? [];
}

/**
 * Verifica si la combinación `from → to` está permitida. El
 * service llama a esto en `transfer()` antes de validar saldo
 * y demás.
 */
export function isTransferAllowed(
  from: AccountType,
  to: AccountType,
): boolean {
  if (from === to) return false;
  return TRANSFER_RULES.some((r) => r.from === from && r.to === to);
}
