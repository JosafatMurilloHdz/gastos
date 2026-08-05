import type { SQLiteDatabase } from 'expo-sqlite';
import type { BackupTables } from '../types/backup';
import type {
  Account,
  AccountType,
  CatalogoConcepto,
  Concept,
  Deposit,
  PlanRecurrente,
  PlannedExpense,
  RealExpense,
  Transfer,
} from '../types/models';

type AccountRow = {
  id: string;
  tipo: AccountType;
  saldo: number;
  created_at: string;
  updated_at: string;
};

type ConceptRow = {
  id: string;
  nombre: string;
  uso_count: number;
  last_used_at: string;
};

type RealExpenseRow = {
  id: string;
  monto: number;
  concepto: string;
  concepto_id: string | null;
  cuenta_tipo: AccountType;
  fecha: string;
  created_at: string;
  notas: string | null;
  categoria: string | null;
};

type PlannedRow = {
  id: string;
  concepto: string;
  monto_previsto: number;
  fecha: string;
  categoria: string | null;
  completado: 0 | 1;
  created_at: string;
};

type DepositRow = {
  id: string;
  cuenta_tipo: AccountType;
  monto: number;
  fecha: string;
  created_at: string;
  concepto: string | null;
};

type TransferRow = {
  id: string;
  origen_tipo: AccountType;
  destino_tipo: AccountType;
  monto: number;
  fecha: string;
  created_at: string;
  concepto: string | null;
};

type CatalogoRow = {
  id: string;
  nombre: string;
  monto_sugerido: number;
  activo: 0 | 1;
  created_at: string;
  updated_at: string;
};

type PlanRow = {
  id: string;
  concepto: string;
  monto_previsto: number;
  dias_semana: string;
  cuenta_tipo: AccountType | null;
  categoria: string | null;
  activo: 0 | 1;
  created_at: string;
  updated_at: string;
};

function toAccount(r: AccountRow): Account {
  return { id: r.id, tipo: r.tipo, saldo: r.saldo, createdAt: r.created_at, updatedAt: r.updated_at };
}
function toConcept(r: ConceptRow): Concept {
  return { id: r.id, nombre: r.nombre, usoCount: r.uso_count, lastUsedAt: r.last_used_at };
}
function toRealExpense(r: RealExpenseRow): RealExpense {
  return {
    id: r.id,
    monto: r.monto,
    concepto: r.concepto,
    conceptoId: r.concepto_id,
    cuentaTipo: r.cuenta_tipo,
    fecha: r.fecha,
    createdAt: r.created_at,
    notas: r.notas,
    categoria: r.categoria,
  };
}
function toPlanned(r: PlannedRow): PlannedExpense {
  return {
    id: r.id,
    concepto: r.concepto,
    montoPrevisto: r.monto_previsto,
    fecha: r.fecha,
    categoria: r.categoria,
    completado: r.completado,
    createdAt: r.created_at,
  };
}
function toDeposit(r: DepositRow): Deposit {
  return {
    id: r.id,
    cuentaTipo: r.cuenta_tipo,
    monto: r.monto,
    fecha: r.fecha,
    createdAt: r.created_at,
    concepto: r.concepto,
  };
}
function toTransfer(r: TransferRow): Transfer {
  return {
    id: r.id,
    origenTipo: r.origen_tipo,
    destinoTipo: r.destino_tipo,
    monto: r.monto,
    fecha: r.fecha,
    createdAt: r.created_at,
    concepto: r.concepto,
  };
}
function toCatalogo(r: CatalogoRow): CatalogoConcepto {
  return {
    id: r.id,
    nombre: r.nombre,
    montoSugerido: r.monto_sugerido,
    activo: r.activo,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
function toPlanRecurrente(r: PlanRow): PlanRecurrente {
  const dias = r.dias_semana
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 6);
  return {
    id: r.id,
    concepto: r.concepto,
    montoPrevisto: r.monto_previsto,
    diasSemana: dias,
    cuentaTipo: r.cuenta_tipo,
    categoria: r.categoria,
    activo: r.activo,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export const BackupRepository = {
  exportAll(db: SQLiteDatabase): BackupTables {
    const cuentas = db
      .getAllSync<AccountRow>(
        'SELECT id, tipo, saldo, created_at, updated_at FROM Cuentas',
      )
      .map(toAccount);

    const conceptos = db
      .getAllSync<ConceptRow>(
        'SELECT id, nombre, uso_count, last_used_at FROM Conceptos',
      )
      .map(toConcept);

    const gastosReales = db
      .getAllSync<RealExpenseRow>(
        'SELECT id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria FROM Gastos_Reales',
      )
      .map(toRealExpense);

    const gastosPrevistos = db
      .getAllSync<PlannedRow>(
        'SELECT id, concepto, monto_previsto, fecha, categoria, completado, created_at FROM Gastos_Previstos',
      )
      .map(toPlanned);

    const depositos = db
      .getAllSync<DepositRow>(
        'SELECT id, cuenta_tipo, monto, fecha, created_at, concepto FROM Depositos',
      )
      .map(toDeposit);

    const transferencias = db
      .getAllSync<TransferRow>(
        'SELECT id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto FROM Transferencias',
      )
      .map(toTransfer);

    const catalogoConceptos = db
      .getAllSync<CatalogoRow>(
        'SELECT id, nombre, monto_sugerido, activo, created_at, updated_at FROM Catalogo_Conceptos',
      )
      .map(toCatalogo);

    const planesRecurrentes = db
      .getAllSync<PlanRow>(
        'SELECT id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at FROM Planes_Recurrentes',
      )
      .map(toPlanRecurrente);

    return {
      cuentas,
      conceptos,
      gastosReales,
      gastosPrevistos,
      depositos,
      transferencias,
      catalogoConceptos,
      planesRecurrentes,
    };
  },

  importAll(db: SQLiteDatabase, tables: BackupTables): void {
    // Validación previa: el backup debe contener las 4 cuentas system
    // obligatorias (AGENTS.md §4.1). Si falta alguna, abortamos antes de
    // tocar la DB para no dejar al usuario sin cuenta usable.
    const REQUIRED_ACCOUNT_TYPES: ReadonlyArray<AccountType> = [
      'EFECTIVO',
      'TARJETA_DEBITO',
      'TARJETA_CREDITO',
      'AHORRO',
    ];
    const presentTypes = new Set<AccountType>(
      (tables.cuentas ?? []).map((c) => c.tipo),
    );
    const missing = REQUIRED_ACCOUNT_TYPES.filter((t) => !presentTypes.has(t));
    if (missing.length > 0) {
      throw new Error(
        `El respaldo no contiene las cuentas obligatorias: ${missing.join(', ')}. ` +
          'Restaura un respaldo válido exportado desde la misma app.',
      );
    }

    db.withTransactionSync(() => {
      // Orden de borrado respetando FKs (hijos primero, padres después).
      // AGENTS.md §4.6–§4.7: las 8 tablas operativas.
      db.runSync('DELETE FROM Transferencias');
      db.runSync('DELETE FROM Depositos');
      db.runSync('DELETE FROM Gastos_Reales');
      db.runSync('DELETE FROM Gastos_Previstos');
      db.runSync('DELETE FROM Catalogo_Conceptos');
      db.runSync('DELETE FROM Planes_Recurrentes');
      db.runSync('DELETE FROM Conceptos');
      db.runSync('DELETE FROM Cuentas');

      for (const c of tables.cuentas) {
        db.runSync(
          'INSERT INTO Cuentas (id, tipo, saldo, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          [c.id, c.tipo, c.saldo, c.createdAt, c.updatedAt],
        );
      }

      for (const c of tables.conceptos) {
        db.runSync(
          'INSERT INTO Conceptos (id, nombre, uso_count, last_used_at) VALUES (?, ?, ?, ?)',
          [c.id, c.nombre, c.usoCount, c.lastUsedAt],
        );
      }

      for (const c of tables.catalogoConceptos) {
        db.runSync(
          'INSERT INTO Catalogo_Conceptos (id, nombre, monto_sugerido, activo, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
          [c.id, c.nombre, c.montoSugerido, c.activo, c.createdAt, c.updatedAt],
        );
      }

      for (const p of tables.planesRecurrentes) {
        const diasStr = [...p.diasSemana].sort((a, b) => a - b).join(',');
        db.runSync(
          'INSERT INTO Planes_Recurrentes (id, concepto, monto_previsto, dias_semana, cuenta_tipo, categoria, activo, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            p.id,
            p.concepto,
            p.montoPrevisto,
            diasStr,
            p.cuentaTipo,
            p.categoria,
            p.activo,
            p.createdAt,
            p.updatedAt,
          ],
        );
      }

      for (const p of tables.gastosPrevistos) {
        db.runSync(
          'INSERT INTO Gastos_Previstos (id, concepto, monto_previsto, fecha, categoria, completado, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [p.id, p.concepto, p.montoPrevisto, p.fecha, p.categoria, p.completado, p.createdAt],
        );
      }

      for (const e of tables.gastosReales) {
        db.runSync(
          'INSERT INTO Gastos_Reales (id, monto, concepto, concepto_id, cuenta_tipo, fecha, created_at, notas, categoria) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [e.id, e.monto, e.concepto, e.conceptoId, e.cuentaTipo, e.fecha, e.createdAt, e.notas, e.categoria ?? null],
        );
      }

      for (const d of tables.depositos) {
        db.runSync(
          'INSERT INTO Depositos (id, cuenta_tipo, monto, fecha, created_at, concepto) VALUES (?, ?, ?, ?, ?, ?)',
          [d.id, d.cuentaTipo, d.monto, d.fecha, d.createdAt, d.concepto],
        );
      }

      for (const t of tables.transferencias) {
        db.runSync(
          'INSERT INTO Transferencias (id, origen_tipo, destino_tipo, monto, fecha, created_at, concepto) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [t.id, t.origenTipo, t.destinoTipo, t.monto, t.fecha, t.createdAt, t.concepto],
        );
      }
    });
  },
};
