import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { notifyLargeDataChange } from './DataSync';
import { generateId } from '../utils/id';
import { getTodayISO } from '../utils/date';
import type { AccountType, AddExpenseInput, RealExpense } from '../types/models';

export class InsufficientFundsError extends Error {
  constructor(public cuentaTipo: string, public saldo: number, public monto: number) {
    super(
      `Saldo insuficiente en ${cuentaTipo}. Disponible: ${saldo.toFixed(2)}, requerido: ${monto.toFixed(2)}`,
    );
    this.name = 'InsufficientFundsError';
  }
}

export const ExpenseService = {
  async addExpense(input: AddExpenseInput): Promise<RealExpense> {
    if (!Number.isFinite(input.monto) || input.monto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const conceptoTrim = input.concepto.trim();
    if (conceptoTrim.length === 0) {
      throw new Error('El concepto es obligatorio');
    }

    const db = await getDatabase();
    let created: RealExpense | null = null;

    db.withTransactionSync(() => {
      // BUG-025: capturar `fecha` JUSTO antes del INSERT, dentro
      // de la transacción. Antes se capturaba antes del
      // `await getDatabase()` y se reusaba en la línea 64; si
      // el `await` cruzaba medianoche, el gasto quedaba con
      // `fecha` del día anterior y `created_at` del nuevo
      // (inconsistencia: el gasto "se ve" en el día A pero
      // tiene timestamp del día B). El fix previo (BUG-2)
      // mitigó el caso "No se pudo recuperar el gasto recién
      // creado" pasando el objeto construido en memoria, pero
      // no arreglaba la inconsistencia de fecha. Ahora se
      // resuelve en el origen: `fecha` se computa aquí,
      // garantizando que `fecha` y `created_at` viven en el
      // mismo día.
      const fecha = input.fecha ?? getTodayISO();

      const account = AccountsRepository.getByType(db, input.cuentaTipo);
      if (!account) {
        throw new Error(`No existe la cuenta ${input.cuentaTipo}`);
      }
      if (
        input.cuentaTipo !== 'TARJETA_CREDITO' &&
        account.saldo < input.monto
      ) {
        throw new InsufficientFundsError(
          input.cuentaTipo,
          account.saldo,
          input.monto,
        );
      }

      const conceptoId = ConceptsRepository.upsert(db, conceptoTrim);
      const id = generateId();

      // `insert` retorna el objeto creado con `createdAt`. Lo guardamos
      // directamente y lo devolvemos, sin query post-transacción.
      created = RealExpensesRepository.insert(db, {
        id,
        monto: input.monto,
        concepto: conceptoTrim,
        conceptoId,
        cuentaTipo: input.cuentaTipo,
        fecha,
        notas: input.notas ?? null,
        categoria: input.categoria ?? null,
      });

      AccountsRepository.updateSaldo(
        db,
        input.cuentaTipo,
        account.saldo - input.monto,
      );
    });

    if (!created) {
      throw new Error('No se pudo registrar el gasto');
    }
    notifyLargeDataChange();
    return created;
  },

  /**
   * Elimina un gasto y revierte su monto al saldo de la cuenta
   * correspondiente. Todo dentro de `withTransactionSync` para garantizar
   * atomicidad (AGENTS.md §4.9: "Borrar un Gasto_Real debe revertir el
   * saldo (transacción inversa)").
   *
   * Caso especial `TARJETA_CREDITO`: el saldo puede ser negativo (representa
   * deuda). Al revertir, simplement sumamos el monto del gasto al saldo
   * actual (reduce la deuda o aumenta el saldo, ambos correctos).
   *
   * @returns El gasto eliminado, o `null` si no existía.
   */
  async deleteExpense(id: string): Promise<RealExpense | null> {
    const db = await getDatabase();

    let deleted: RealExpense | null = null;

    db.withTransactionSync(() => {
      const expense = RealExpensesRepository.getById(db, id);
      if (!expense) return;

      const account = AccountsRepository.getByType(db, expense.cuentaTipo);
      if (!account) {
        throw new Error(
          `No existe la cuenta ${expense.cuentaTipo} asociada al gasto ${id}`,
        );
      }

      // Reversión: al insertar se RESTó `monto` del saldo, aquí lo
      // SUMAMOS de vuelta. Válido para las 4 cuentas, incluida crédito
      // (deuda vuelve a su valor anterior).
      AccountsRepository.updateSaldo(
        db,
        expense.cuentaTipo,
        account.saldo + expense.monto,
      );

      RealExpensesRepository.deleteById(db, id);
      deleted = expense;
    });

    if (deleted) {
      notifyLargeDataChange();
    }
    return deleted;
  },

  /**
   * Actualiza un gasto existente. Ajusta los saldos de las cuentas
   * involucradas según los cambios:
   *
   * - Si **cambia la cuenta**: se reembolsa el monto en la cuenta vieja
   *   y se descuenta en la nueva (con la misma regla que `addExpense`:
   *   `TARJETA_CREDITO` puede quedar negativa, las otras no).
   * - Si **no cambia la cuenta pero sí el monto**: se aplica el delta
   *   al saldo (delta = nuevo - viejo; si es positivo descuenta más,
   *   si es negativo devuelve saldo).
   * - Si **no cambia ni la cuenta ni el monto**: solo se actualizan los
   *   otros campos (concepto, fecha, notas) sin tocar saldos.
   *
   * Todo dentro de `withTransactionSync` para garantizar atomicidad.
   *
   * @returns El gasto actualizado, o `null` si no existía.
   */
  async updateExpense(
    id: string,
    fields: {
      monto?: number;
      concepto?: string;
      cuentaTipo?: AccountType;
      fecha?: string;
      notas?: string | null;
      categoria?: string | null;
    },
  ): Promise<RealExpense | null> {
    if (
      fields.monto !== undefined &&
      (!Number.isFinite(fields.monto) || fields.monto <= 0)
    ) {
      throw new Error('El monto debe ser mayor a 0');
    }
    if (fields.concepto !== undefined && fields.concepto.trim().length === 0) {
      throw new Error('El concepto es obligatorio');
    }

    const db = await getDatabase();
    let updated: RealExpense | null = null;

    db.withTransactionSync(() => {
      const existing = RealExpensesRepository.getById(db, id);
      if (!existing) return;

      const oldCuenta = existing.cuentaTipo;
      const newCuenta = fields.cuentaTipo ?? oldCuenta;
      const oldMonto = existing.monto;
      const newMonto = fields.monto ?? oldMonto;
      const cuentaChanged = newCuenta !== oldCuenta;
      const montoChanged = newMonto !== oldMonto;

      if (cuentaChanged) {
        // Reembolsar la cuenta vieja: sumar el monto viejo.
        const oldAccount = AccountsRepository.getByType(db, oldCuenta);
        if (!oldAccount) {
          throw new Error(`No existe la cuenta ${oldCuenta}`);
        }
        AccountsRepository.updateSaldo(
          db,
          oldCuenta,
          oldAccount.saldo + oldMonto,
        );
        // Descontar de la cuenta nueva con las mismas reglas que addExpense.
        const newAccount = AccountsRepository.getByType(db, newCuenta);
        if (!newAccount) {
          throw new Error(`No existe la cuenta ${newCuenta}`);
        }
        if (
          newCuenta !== 'TARJETA_CREDITO' &&
          newAccount.saldo < newMonto
        ) {
          throw new InsufficientFundsError(
            newCuenta,
            newAccount.saldo,
            newMonto,
          );
        }
        AccountsRepository.updateSaldo(
          db,
          newCuenta,
          newAccount.saldo - newMonto,
        );
      } else if (montoChanged) {
        // Misma cuenta: aplicar delta. El check de saldo debe comparar
        // contra el `delta` (lo que se va a restar ADEMÁS), no contra
        // `newMonto` (monto total del gasto). Bug BUG-015: usar
        // `newMonto` rechazaba ediciones hacia arriba aunque hubiera
        // saldo suficiente para cubrir el delta.
        const account = AccountsRepository.getByType(db, oldCuenta);
        if (!account) {
          throw new Error(`No existe la cuenta ${oldCuenta}`);
        }
        const delta = newMonto - oldMonto;
        if (
          oldCuenta !== 'TARJETA_CREDITO' &&
          account.saldo < delta
        ) {
          throw new InsufficientFundsError(oldCuenta, account.saldo, delta);
        }
        AccountsRepository.updateSaldo(
          db,
          oldCuenta,
          account.saldo - delta,
        );
      }

      // Si cambia el concepto, BUG-023: en vez de setear
      // `conceptoId = null` (que "olvidaba" la relación con
      // `Conceptos`), hacemos el mismo upsert que `addExpense`:
      // busca/crea el `Concepto` y enlaza el `id`. Esto evita
      // duplicar entradas en `Conceptos` cuando el usuario
      // renombra un concepto (ej. "Cafe" → "café con leche").
      // El `uso_count` del nuevo concepto se incrementa en el
      // upsert, así la sugerencia del autocompletado refleja el
      // gasto recién editado.
      const updateFields: Parameters<typeof RealExpensesRepository.updateById>[2] = {};
      if (fields.monto !== undefined) updateFields.monto = fields.monto;
      if (fields.concepto !== undefined) {
        const trimmed = fields.concepto.trim();
        if (trimmed.length === 0) {
          throw new Error('El concepto es obligatorio');
        }
        updateFields.concepto = trimmed;
        updateFields.conceptoId = ConceptsRepository.upsert(db, trimmed);
      }
      if (fields.cuentaTipo !== undefined) updateFields.cuentaTipo = fields.cuentaTipo;
      if (fields.fecha !== undefined) updateFields.fecha = fields.fecha;
      if (fields.notas !== undefined) updateFields.notas = fields.notas;
      if (fields.categoria !== undefined) updateFields.categoria = fields.categoria;

      RealExpensesRepository.updateById(db, id, updateFields);
      updated = RealExpensesRepository.getById(db, id);
    });

    if (updated) {
      notifyLargeDataChange();
    }
    return updated;
  },
};
