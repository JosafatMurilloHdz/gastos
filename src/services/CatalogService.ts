import { getDatabase } from '../database/connection';
import { CatalogRepository } from '../repositories/CatalogRepository';
import { notifyDataChanged } from './DataSync';
import { generateId } from '../utils/id';
import type { CatalogoConcepto } from '../types/models';

export const CatalogService = {
  async getAll(): Promise<CatalogoConcepto[]> {
    const db = await getDatabase();
    return CatalogRepository.getAll(db);
  },

  async create(nombre: string, montoSugerido: number): Promise<CatalogoConcepto> {
    const trimmed = nombre.trim();
    if (trimmed.length === 0) {
      throw new Error('El nombre es obligatorio');
    }
    if (!Number.isFinite(montoSugerido) || montoSugerido <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }
    const db = await getDatabase();
    const created = CatalogRepository.insert(db, {
      id: generateId(),
      nombre: trimmed.toLowerCase(),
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
