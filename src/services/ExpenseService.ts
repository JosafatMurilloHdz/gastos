import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import { RealExpensesRepository } from '../repositories/RealExpensesRepository';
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
    return created;
  },
};
