import type { SQLiteDatabase } from 'expo-sqlite';

interface Migration {
  version: number;
  up: (db: SQLiteDatabase) => void;
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    up: (db) => {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS Cuentas (
          id TEXT PRIMARY KEY,
          tipo TEXT NOT NULL UNIQUE,
          saldo REAL NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS Conceptos (
          id TEXT PRIMARY KEY,
          nombre TEXT NOT NULL UNIQUE,
          uso_count INTEGER NOT NULL DEFAULT 1,
          last_used_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS Gastos_Previstos (
          id TEXT PRIMARY KEY,
          concepto TEXT NOT NULL,
          monto_previsto REAL NOT NULL CHECK (monto_previsto > 0),
          fecha TEXT NOT NULL,
          categoria TEXT,
          completado INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_previstos_fecha ON Gastos_Previstos(fecha);

        CREATE TABLE IF NOT EXISTS Gastos_Reales (
          id TEXT PRIMARY KEY,
          monto REAL NOT NULL CHECK (monto > 0),
          concepto TEXT NOT NULL,
          concepto_id TEXT,
          cuenta_tipo TEXT NOT NULL,
          fecha TEXT NOT NULL,
          created_at TEXT NOT NULL,
          notas TEXT,
          FOREIGN KEY (concepto_id) REFERENCES Conceptos(id) ON DELETE SET NULL,
          FOREIGN KEY (cuenta_tipo) REFERENCES Cuentas(tipo) ON UPDATE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_reales_fecha ON Gastos_Reales(fecha);
        CREATE INDEX IF NOT EXISTS idx_reales_cuenta_fecha ON Gastos_Reales(cuenta_tipo, fecha);
      `);
    },
  },
  {
    version: 2,
    up: (db) => {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS Depositos (
          id TEXT PRIMARY KEY,
          cuenta_tipo TEXT NOT NULL,
          monto REAL NOT NULL CHECK (monto > 0),
          fecha TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (cuenta_tipo) REFERENCES Cuentas(tipo) ON UPDATE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_depositos_fecha ON Depositos(fecha);
        CREATE INDEX IF NOT EXISTS idx_depositos_cuenta_fecha ON Depositos(cuenta_tipo, fecha);
      `);
    },
  },
  {
    version: 3,
    up: (db) => {
      db.execSync(`
        UPDATE Cuentas SET tipo = 'TARJETA_DEBITO' WHERE tipo = 'TARJETA';
      `);
    },
  },
  {
    version: 4,
    up: (db) => {
      const cols = db.getAllSync<{ name: string }>(
        'PRAGMA table_info(Depositos)',
      );
      if (!cols.some((c) => c.name === 'concepto')) {
        db.execSync('ALTER TABLE Depositos ADD COLUMN concepto TEXT');
      }
      db.execSync(`
        CREATE TABLE IF NOT EXISTS Transferencias (
          id TEXT PRIMARY KEY,
          origen_tipo TEXT NOT NULL,
          destino_tipo TEXT NOT NULL,
          monto REAL NOT NULL CHECK (monto > 0),
          fecha TEXT NOT NULL,
          created_at TEXT NOT NULL,
          concepto TEXT,
          FOREIGN KEY (origen_tipo) REFERENCES Cuentas(tipo) ON UPDATE CASCADE,
          FOREIGN KEY (destino_tipo) REFERENCES Cuentas(tipo) ON UPDATE CASCADE
        )
      `);
      db.execSync(
        'CREATE INDEX IF NOT EXISTS idx_transferencias_fecha ON Transferencias(fecha)',
      );
    },
  },
  {
    version: 5,
    up: (db) => {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS Catalogo_Conceptos (
          id TEXT PRIMARY KEY,
          nombre TEXT NOT NULL UNIQUE,
          monto_sugerido REAL NOT NULL CHECK (monto_sugerido > 0),
          activo INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);
      db.execSync(
        'CREATE INDEX IF NOT EXISTS idx_catalogo_activo ON Catalogo_Conceptos(activo)',
      );
    },
  },
  {
    version: 6,
    up: (db) => {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS Planes_Recurrentes (
          id TEXT PRIMARY KEY,
          concepto TEXT NOT NULL,
          monto_previsto REAL NOT NULL CHECK (monto_previsto > 0),
          dias_semana TEXT NOT NULL,
          cuenta_tipo TEXT,
          categoria TEXT,
          activo INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);
      db.execSync(
        'CREATE INDEX IF NOT EXISTS idx_planes_rec_activo ON Planes_Recurrentes(activo)',
      );
    },
  },
  {
    // VUL-015: añadir CHECK constraint a Cuentas.saldo para rechazar
    // valores fuera del rango razonable (NaN, Infinity, ±1e15) y
    // bloquear inyecciones via backup manipulado.
    //
    // SQLite no soporta `ALTER TABLE ADD CONSTRAINT` — hay que recrear
    // la tabla. Se desactivan las FKs temporalmente porque `Cuentas`
    // es referenciada por `Gastos_Reales.cuenta_tipo`, `Depositos`
    // y `Transferencias` (origen/destino).
    //
    // Rango: ±$1,000,000,000 (mil millones). Generoso para finanzas
    // personales; rechaza overflows y números malformados.
    version: 7,
    up: (db) => {
      db.execSync(`
        PRAGMA foreign_keys = OFF;

        CREATE TABLE Cuentas_new (
          id TEXT PRIMARY KEY,
          tipo TEXT NOT NULL UNIQUE,
          saldo REAL NOT NULL DEFAULT 0
            CHECK (saldo >= -1000000000 AND saldo <= 1000000000),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        INSERT INTO Cuentas_new (id, tipo, saldo, created_at, updated_at)
          SELECT id, tipo, saldo, created_at, updated_at FROM Cuentas;

        DROP TABLE Cuentas;

        ALTER TABLE Cuentas_new RENAME TO Cuentas;

        PRAGMA foreign_keys = ON;
      `);
    },
  },
  {
    version: 8,
    up: (db) => {
      const cols = db.getAllSync<{ name: string }>(
        'PRAGMA table_info(Gastos_Reales)',
      );
      if (!cols.some((c) => c.name === 'categoria')) {
        db.execSync('ALTER TABLE Gastos_Reales ADD COLUMN categoria TEXT');
      }
    },
  },
];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const current = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = current?.user_version ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      migration.up(db);
      db.execSync(`PRAGMA user_version = ${migration.version}`);
    }
  }
}
