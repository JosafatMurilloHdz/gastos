import { getDatabase } from '../database/connection';
import { AccountsRepository } from '../repositories/AccountsRepository';
import { DepositsRepository } from '../repositories/DepositsRepository';
import { TransfersRepository } from '../repositories/TransfersRepository';
import { isTransferAllowed } from '../domain/transferRules';
import { notifyLargeDataChange } from './DataSync';
import { generateId } from '../utils/id';
import { getTodayISO } from '../utils/date';
import { InsufficientFundsError } from './ExpenseService';
import type { Account, AccountType, TransferInput } from '../types/models';

export const AccountService = {
  async deposit(
    tipo: AccountType,
    monto: number,
    concepto?: string | null,
  ): Promise<void> {
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error('El monto a agregar debe ser mayor a 0');
    }
    // BUG-019: defensa en profundidad. `AccountCard` ya trimea
    // antes de invocar, pero el servicio no debe confiar en el
    // caller. Trim del concepto y rechazo de string vacío.
    const conceptoTrim = concepto?.trim();
    const conceptoNorm: string | null =
      conceptoTrim && conceptoTrim.length > 0 ? conceptoTrim : null;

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
        concepto: conceptoNorm,
      });
    });
    notifyLargeDataChange();
  },

  async updateDeposit(
    id: string,
    updates: {
      cuentaTipo: AccountType;
      monto: number;
      fecha: string;
      concepto: string | null;
    },
  ): Promise<void> {
    if (!Number.isFinite(updates.monto) || updates.monto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const conceptoTrim = updates.concepto?.trim();
    const conceptoNorm: string | null =
      conceptoTrim && conceptoTrim.length > 0 ? conceptoTrim : null;

    const db = await getDatabase();
    db.withTransactionSync(() => {
      const oldDep = DepositsRepository.getById(db, id);
      if (!oldDep) throw new Error('Depósito no encontrado');

      // Revertir el depósito original
      const accOriginal = AccountsRepository.getByType(db, oldDep.cuentaTipo);
      if (accOriginal) {
        AccountsRepository.updateSaldo(db, oldDep.cuentaTipo, accOriginal.saldo - oldDep.monto);
      }

      // Aplicar el nuevo depósito
      const accNuevo = AccountsRepository.getByType(db, updates.cuentaTipo);
      if (!accNuevo) throw new Error(`No existe la cuenta ${updates.cuentaTipo}`);
      
      AccountsRepository.updateSaldo(db, updates.cuentaTipo, accNuevo.saldo + updates.monto);

      DepositsRepository.updateById(db, id, {
        cuentaTipo: updates.cuentaTipo,
        monto: updates.monto,
        fecha: updates.fecha,
        concepto: conceptoNorm,
      });
    });
    notifyLargeDataChange();
  },

  async deleteDeposit(id: string): Promise<void> {
    const db = await getDatabase();
    db.withTransactionSync(() => {
      const oldDep = DepositsRepository.getById(db, id);
      if (!oldDep) throw new Error('Depósito no encontrado');

      const account = AccountsRepository.getByType(db, oldDep.cuentaTipo);
      if (account) {
        AccountsRepository.updateSaldo(db, oldDep.cuentaTipo, account.saldo - oldDep.monto);
      }
      DepositsRepository.deleteById(db, id);
    });
    notifyLargeDataChange();
  },

  async transfer(input: TransferInput): Promise<void> {
    // MEJ-019: validación contra las reglas de dominio
    // (alineadas con la UI). Antes solo bloqueaba
    // `origen === 'TARJETA_CREDITO'` y `origen === destino`;
    // ahora bloquea cualquier combinación no listada en
    // `TRANSFER_RULES` (ej. EFECTIVO→AHORRO era válido en el
    // service aunque invisible en la UI).
    if (!isTransferAllowed(input.origenTipo, input.destinoTipo)) {
      throw new Error(
        `No se permite transferir de ${input.origenTipo} a ${input.destinoTipo}`,
      );
    }
    if (!Number.isFinite(input.monto) || input.monto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    // BUG-019: misma defensa en profundidad que `deposit`. Trim
    // del concepto y rechazo de string vacío. Evita conceptos
    // guardados como `"   "` (solo whitespace).
    const conceptoTrim = input.concepto?.trim();
    const conceptoNorm: string | null =
      conceptoTrim && conceptoTrim.length > 0 ? conceptoTrim : null;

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
        concepto: conceptoNorm,
      });
    });
    notifyLargeDataChange();
  },

  async updateTransfer(
    id: string,
    updates: {
      origenTipo: AccountType;
      destinoTipo: AccountType;
      monto: number;
      fecha: string;
      concepto: string | null;
    },
  ): Promise<void> {
    if (!isTransferAllowed(updates.origenTipo, updates.destinoTipo)) {
      throw new Error(
        `No se permite transferir de ${updates.origenTipo} a ${updates.destinoTipo}`,
      );
    }
    if (!Number.isFinite(updates.monto) || updates.monto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const conceptoTrim = updates.concepto?.trim();
    const conceptoNorm: string | null =
      conceptoTrim && conceptoTrim.length > 0 ? conceptoTrim : null;

    const db = await getDatabase();
    db.withTransactionSync(() => {
      const oldTransfer = TransfersRepository.getById(db, id);
      if (!oldTransfer) throw new Error('Transferencia no encontrada');

      // Revertir transferencia original
      const oldOrigen = AccountsRepository.getByType(db, oldTransfer.origenTipo);
      if (oldOrigen) {
        AccountsRepository.updateSaldo(db, oldTransfer.origenTipo, oldOrigen.saldo + oldTransfer.monto);
      }
      const oldDestino = AccountsRepository.getByType(db, oldTransfer.destinoTipo);
      if (oldDestino) {
        AccountsRepository.updateSaldo(db, oldTransfer.destinoTipo, oldDestino.saldo - oldTransfer.monto);
      }

      // Aplicar nueva transferencia
      const nuevoOrigen = AccountsRepository.getByType(db, updates.origenTipo);
      const nuevoDestino = AccountsRepository.getByType(db, updates.destinoTipo);
      if (!nuevoOrigen) throw new Error(`No existe la cuenta origen ${updates.origenTipo}`);
      if (!nuevoDestino) throw new Error(`No existe la cuenta destino ${updates.destinoTipo}`);
      
      if (nuevoOrigen.saldo < updates.monto) {
        throw new InsufficientFundsError(
          updates.origenTipo,
          nuevoOrigen.saldo,
          updates.monto,
        );
      }

      AccountsRepository.updateSaldo(db, updates.origenTipo, nuevoOrigen.saldo - updates.monto);
      AccountsRepository.updateSaldo(db, updates.destinoTipo, nuevoDestino.saldo + updates.monto);

      TransfersRepository.updateById(db, id, {
        origenTipo: updates.origenTipo,
        destinoTipo: updates.destinoTipo,
        monto: updates.monto,
        fecha: updates.fecha,
        concepto: conceptoNorm,
      });
    });
    notifyLargeDataChange();
  },

  async deleteTransfer(id: string): Promise<void> {
    const db = await getDatabase();
    db.withTransactionSync(() => {
      const oldTransfer = TransfersRepository.getById(db, id);
      if (!oldTransfer) throw new Error('Transferencia no encontrada');

      const origen = AccountsRepository.getByType(db, oldTransfer.origenTipo);
      if (origen) {
        AccountsRepository.updateSaldo(db, oldTransfer.origenTipo, origen.saldo + oldTransfer.monto);
      }
      const destino = AccountsRepository.getByType(db, oldTransfer.destinoTipo);
      if (destino) {
        AccountsRepository.updateSaldo(db, oldTransfer.destinoTipo, destino.saldo - oldTransfer.monto);
      }
      TransfersRepository.deleteById(db, id);
    });
    notifyLargeDataChange();
  },

  async getTotalSaldo(): Promise<number> {
    const db = await getDatabase();
    return AccountsRepository.getAll(db).reduce(
      (sum, acc) => sum + acc.saldo,
      0,
    );
  },

  // NEC-015: método de lectura para que los hooks (useAccounts) no
  // tengan que tocar `database/` ni `repositories/` directamente.
  // Devuelve todas las cuentas en su orden nativo.
  async getAllAccounts(): Promise<Account[]> {
    const db = await getDatabase();
    return AccountsRepository.getAll(db);
  },

  /**
   * Permite establecer o ajustar el saldo directo de una cuenta sin
   * registrar un depósito ni alterar los concentrados del historial.
   */
  async updateAccountBalanceDirect(
    tipo: AccountType,
    nuevoSaldo: number,
  ): Promise<void> {
    if (!Number.isFinite(nuevoSaldo)) {
      throw new Error('El saldo debe ser un número válido');
    }
    if (nuevoSaldo < -1_000_000_000 || nuevoSaldo > 1_000_000_000) {
      throw new Error('El saldo está fuera del rango permitido (±$1,000,000,000)');
    }
    if (tipo !== 'TARJETA_CREDITO' && nuevoSaldo < 0) {
      throw new Error('El saldo no puede ser negativo para esta cuenta');
    }

    const db = await getDatabase();
    db.withTransactionSync(() => {
      const account = AccountsRepository.getByType(db, tipo);
      if (!account) {
        throw new Error(`No existe la cuenta ${tipo}`);
      }
      AccountsRepository.updateSaldo(db, tipo, nuevoSaldo);
    });
    notifyLargeDataChange();
  },

  /**
   * Permite actualizar en lote los saldos iniciales de múltiples cuentas
   * de forma atómica dentro de una única transacción SQL.
   */
  async setInitialBalancesBatch(
    balances: Partial<Record<AccountType, number>>,
  ): Promise<void> {
    const db = await getDatabase();
    db.withTransactionSync(() => {
      for (const [tipoKey, nuevoSaldo] of Object.entries(balances)) {
        const tipo = tipoKey as AccountType;
        if (nuevoSaldo === undefined) continue;
        if (!Number.isFinite(nuevoSaldo)) {
          throw new Error(`El saldo de ${tipo} debe ser un número válido`);
        }
        if (nuevoSaldo < -1_000_000_000 || nuevoSaldo > 1_000_000_000) {
          throw new Error(`El saldo de ${tipo} está fuera del rango permitido`);
        }
        if (tipo !== 'TARJETA_CREDITO' && nuevoSaldo < 0) {
          throw new Error(`El saldo de ${tipo} no puede ser negativo`);
        }
        const account = AccountsRepository.getByType(db, tipo);
        if (!account) {
          throw new Error(`No existe la cuenta ${tipo}`);
        }
        AccountsRepository.updateSaldo(db, tipo, nuevoSaldo);
      }
    });
    notifyLargeDataChange();
  },
};
