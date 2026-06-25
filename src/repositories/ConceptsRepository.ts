import type { SQLiteDatabase } from 'expo-sqlite';
import type { Concept } from '../types/models';
import { toTimestampISO } from '../utils/date';
import { generateId } from '../utils/id';

type ConceptRow = {
  id: string;
  nombre: string;
  uso_count: number;
  last_used_at: string;
};

function toConcept(row: ConceptRow): Concept {
  return {
    id: row.id,
    nombre: row.nombre,
    usoCount: row.uso_count,
    lastUsedAt: row.last_used_at,
  };
}

export const ConceptsRepository = {
  getTopSuggestions(db: SQLiteDatabase, limit = 8, search?: string): Concept[] {
    if (search && search.trim().length > 0) {
      const like = `%${search.trim().toLowerCase()}%`;
      const rows = db.getAllSync<ConceptRow>(
        `SELECT id, nombre, uso_count, last_used_at
         FROM Conceptos
         WHERE nombre LIKE ?
         ORDER BY uso_count DESC, last_used_at DESC
         LIMIT ?`,
        [like, limit],
      );
      return rows.map(toConcept);
    }
    const rows = db.getAllSync<ConceptRow>(
      `SELECT id, nombre, uso_count, last_used_at
       FROM Conceptos
       ORDER BY uso_count DESC, last_used_at DESC
       LIMIT ?`,
      [limit],
    );
    return rows.map(toConcept);
  },

  upsert(db: SQLiteDatabase, nombre: string): string {
    const normalized = nombre.trim().toLowerCase();
    const now = toTimestampISO();

    const existing = db.getFirstSync<{ id: string }>(
      'SELECT id FROM Conceptos WHERE nombre = ?',
      [normalized],
    );

    if (existing) {
      db.runSync(
        'UPDATE Conceptos SET uso_count = uso_count + 1, last_used_at = ? WHERE id = ?',
        [now, existing.id],
      );
      return existing.id;
    }

    // Usar `generateId()` (UUID v4) en lugar de `Date.now()+Math.random()`:
    // este último viola AGENTS.md §4 y puede colisionar en batch inserts
    // (varios `upsert` en la misma transacción/milisegundo).
    const id = generateId();
    db.runSync(
      'INSERT INTO Conceptos (id, nombre, uso_count, last_used_at) VALUES (?, ?, 1, ?)',
      [id, normalized, now],
    );
    return id;
  },
};
