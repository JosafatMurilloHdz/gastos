import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
import { notifyDataChanged } from './DataSync';
import { generateId } from '../utils/id';
import { getTodayISO } from '../utils/date';
import type { AddExpenseInput, RealExpense } from '../types/models';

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
    if (!(input.monto > 0)) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const conceptoTrim = input.concepto.trim();
    if (conceptoTrim.length === 0) {
      throw new Error('El concepto es obligatorio');
    }

    const db = await getDatabase();

    let resultId = '';

    db.withTransactionSync(() => {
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
      const fecha = input.fecha ?? getTodayISO();
      const id = generateId();

      RealExpensesRepository.insert(db, {
        id,
        monto: input.monto,
        concepto: conceptoTrim,
        conceptoId,
        cuentaTipo: input.cuentaTipo,
        fecha,
        notas: input.notas ?? null,
      });

      AccountsRepository.updateSaldo(
        db,
        input.cuentaTipo,
        account.saldo - input.monto,
      );

      resultId = id;
    });

    const created = RealExpensesRepository.getByDate(
      db,
      input.fecha ?? getTodayISO(),
    ).find((e) => e.id === resultId);

    if (!created) {
      throw new Error('No se pudo recuperar el gasto recién creado');
    }
    notifyDataChanged();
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

      // Reversión: al insertar se RESTÓ `monto` del saldo, aquí lo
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

    if (deleted) notifyDataChanged();
    return deleted;
  },
};
