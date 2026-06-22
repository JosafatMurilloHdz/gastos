import { getDatabase } from '../database/connection';
import { seedAccounts } from '../database/seed';
import { notifyDataChanged } from './DataSync';

export const ResetService = {
  async resetAllData(): Promise<void> {
    const db = await getDatabase();

    db.withTransactionSync(() => {
      // Orden de borrado respetando FKs (hijos primero, padres después).
      // Las 8 tablas operativas de AGENTS.md §4.1–§4.7.
      db.runSync('DELETE FROM Transferencias');
      db.runSync('DELETE FROM Depositos');
      db.runSync('DELETE FROM Gastos_Reales');
      db.runSync('DELETE FROM Gastos_Previstos');
      db.runSync('DELETE FROM Catalogo_Conceptos');
      db.runSync('DELETE FROM Planes_Recurrentes');
      db.runSync('DELETE FROM Conceptos');
      db.runSync('DELETE FROM Cuentas');
      // Recrea las 4 cuentas system con saldo 0.
      seedAccounts(db);
    });

    notifyDataChanged();
  },
};
