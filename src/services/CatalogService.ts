import { getDatabase } from '../database/connection';
import { CatalogRepository } from '../repositories/CatalogRepository';
import { ConceptsRepository } from '../repositories/ConceptsRepository';
import { notifyDataChanged } from './DataSync';
import { generateId } from '../utils/id';
import type { CatalogoConcepto, Concept } from '../types/models';

export const CatalogService = {
  async getAll(): Promise<CatalogoConcepto[]> {
    const db = await getDatabase();
    return CatalogRepository.getAll(db);
  },

  // NEC-015: método de lectura para que los hooks (useCatalog) no
  // tengan que tocar `database/` ni `repositories/` directamente.
  // NEC-016: usado también por `useConceptSuggestions` (re-exporta
  // los top suggestions de `Conceptos`, no del catálogo).
  async getTopSuggestions(limit: number, search?: string): Promise<Concept[]> {
    const db = await getDatabase();
    return ConceptsRepository.getTopSuggestions(db, limit, search);
  },

  async create(nombre: string, montoSugerido: number): Promise<CatalogoConcepto> {
    const trimmed = nombre.trim();
    if (trimmed.length === 0) {
      throw new Error('El nombre es obligatorio');
    }
    if (!Number.isFinite(montoSugerido) || montoSugerido <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const normalized = trimmed.toLowerCase();
    const db = await getDatabase();

    // BUG-022: pre-check de duplicado. Sin esto, intentar agregar
    // "café" cuando ya existe "Café" dispara `UNIQUE constraint
    // failed: Catalogo_Conceptos.nombre` con un mensaje críptico
    // de SQLite. Con el pre-check, lanzamos un error en español.
    // (Sigue existiendo una ventana de race condition si dos
    // `create` corren en paralelo: el segundo pasaría el pre-check
    // y fallaría con UNIQUE. En esta app los `create` siempre
    // vienen de un tap del usuario, así que la race es
    // prácticamente imposible.)
    const existing = CatalogRepository.findByNombre(db, normalized);
    if (existing) {
      throw new Error('Ya existe un concepto con ese nombre');
    }

    const created = CatalogRepository.insert(db, {
      id: generateId(),
      nombre: normalized,
      montoSugerido,
      activo: 1,
    });
    notifyDataChanged();
    return created;
  },

  async updateMonto(id: string, nuevoMonto: number): Promise<void> {
    if (!Number.isFinite(nuevoMonto) || nuevoMonto <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const db = await getDatabase();
    CatalogRepository.updateMonto(db, id, nuevoMonto);
    notifyDataChanged();
  },

  async setActivo(id: string, activo: boolean): Promise<void> {
    const db = await getDatabase();
    CatalogRepository.setActivo(db, id, activo ? 1 : 0);
    notifyDataChanged();
  },

  async remove(id: string): Promise<void> {
    const db = await getDatabase();
    CatalogRepository.remove(db, id);
    notifyDataChanged();
  },
};
