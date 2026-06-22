import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import { DepositsRepository } from '../repositories/DepositsRepository';
import { TransfersRepository } from '../repositories/TransfersRepository';
import { notifyDataChanged } from './DataSync';
import { generateId } from '../utils/id';
import { getTodayISO } from '../utils/date';
import { InsufficientFundsError } from './ExpenseService';
import type { AccountType, TransferInput } from '../types/models';

export const AccountService = {
  async deposit(
    tipo: AccountType,
    monto: number,
    concepto?: string | null,
  ): Promise<void> {
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error('El monto a agregar debe ser mayor a 0');
    }
    const db = await getDatabase();

    db.withTransactionSync(() => {
      const account = AccountsRepository.getByType(db, tipo);
      if (!account) {
        throw new Error(`No existe la cuenta ${tipo}`);
      }
      AccountsRepository.updateSaldo(db, tipo, account.saldo + monto);
      DepositsRepository.insert(db, {
        id: generateId(),
        cuentaTipo: tipo,
        monto,
        fecha: getTodayISO(),
        concepto: concepto ?? null,
      });
    });
    notifyDataChanged();
  },

  async transfer(input: TransferInput): Promise<void> {
    if (input.origenTipo === input.destinoTipo) {
      throw new Error('Origen y destino deben ser distintos');
    }
    if (input.origenTipo === 'TARJETA_CREDITO') {
      throw new Error('No se puede transferir desde tarjeta de crédito');
    }
    if (!Number.isFinite(input.monto) || input.monto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const db = await getDatabase();

    db.withTransactionSync(() => {
      const origen = AccountsRepository.getByType(db, input.origenTipo);
      const destino = AccountsRepository.getByType(db, input.destinoTipo);
      if (!origen) {
        throw new Error(`No existe la cuenta origen ${input.origenTipo}`);
      }
      if (!destino) {
        throw new Error(`No existe la cuenta destino ${input.destinoTipo}`);
      }
      if (origen.saldo < input.monto) {
        throw new InsufficientFundsError(
          input.origenTipo,
          origen.saldo,
          input.monto,
        );
      }
      AccountsRepository.updateSaldo(
        db,
        input.origenTipo,
        origen.saldo - input.monto,
      );
      AccountsRepository.updateSaldo(
        db,
        input.destinoTipo,
        destino.saldo + input.monto,
      );
      TransfersRepository.insert(db, {
        id: generateId(),
        origenTipo: input.origenTipo,
        destinoTipo: input.destinoTipo,
        monto: input.monto,
        fecha: input.fecha ?? getTodayISO(),
        concepto: input.concepto ?? null,
      });
    });
    notifyDataChanged();
  },

  async getTotalSaldo(): Promise<number> {
    const db = await getDatabase();
    return AccountsRepository.getAll(db).reduce(
      (sum, acc) => sum + acc.saldo,
      0,
    );
  },
};
