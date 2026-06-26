import type { SQLiteDatabase } from 'expo-sqlite';
import type { CatalogoConcepto } from '../types/models';
import { toTimestampISO } from '../utils/date';

type CatalogoRow = {
  id: string;
  nombre: string;
  monto_sugerido: number;
  activo: 0 | 1;
  created_at: string;
  updated_at: string;
};

function toCatalogo(row: CatalogoRow): CatalogoConcepto {
  return {
    id: row.id,
    nombre: row.nombre,
    montoSugerido: row.monto_sugerido,
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const CatalogRepository = {
  getAll(db: SQLiteDatabase, includeInactive = true): CatalogoConcepto[] {
    const sql = includeInactive
      ? 'SELECT id, nombre, monto_sugerido, activo, created_at, updated_at FROM Catalogo_Conceptos ORDER BY nombre ASC'
      : 'SELECT id, nombre, monto_sugerido, activo, created_at, updated_at FROM Catalogo_Conceptos WHERE activo = 1 ORDER BY nombre ASC';
    const rows = db.getAllSync<CatalogoRow>(sql);
    return rows.map(toCatalogo);
  },

  insert(
    db: SQLiteDatabase,
    data: Omit<CatalogoConcepto, 'createdAt' | 'updatedAt'>,
  ): CatalogoConcepto {
    const now = toTimestampISO();
    db.runSync(
      'INSERT INTO Catalogo_Conceptos (id, nombre, monto_sugerido, activo, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [data.id, data.nombre, data.montoSugerido, data.activo, now, now],
    );
    return { ...data, createdAt: now, updatedAt: now };
  },

  updateMonto(db: SQLiteDatabase, id: string, nuevoMonto: number): void {
    db.runSync(
      'UPDATE Catalogo_Conceptos SET monto_sugerido = ?, updated_at = ? WHERE id = ?',
      [nuevoMonto, toTimestampISO(), id],
    );
  },

  setActivo(db: SQLiteDatabase, id: string, activo: 0 | 1): void {
    db.runSync(
      'UPDATE Catalogo_Conceptos SET activo = ?, updated_at = ? WHERE id = ?',
      [activo, toTimestampISO()],
    );
  },

  // BUG-022: pre-check de duplicado. La UNIQUE constraint de
  // `nombre` en el schema atrapa el duplicado, pero con un
  // mensaje críptico de SQLite. `findByNombre` permite al
  // service lanzar un error en español antes de llegar al SQL.
  findByNombre(db: SQLiteDatabase, nombre: string): CatalogoConcepto | null {
    const row = db.getFirstSync<CatalogoRow>(
      'SELECT id, nombre, monto_sugerido, activo, created_at, updated_at FROM Catalogo_Conceptos WHERE nombre = ?',
      [nombre],
    );
    return row ? toCatalogo(row) : null;
  },

  remove(db: SQLiteDatabase, id: string): void {
    db.runSync('DELETE FROM Catalogo_Conceptos WHERE id = ?', [id]);
  },
};
