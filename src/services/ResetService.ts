import { getDatabase } from '../database/connection';
import { seedAccounts } from '../database/seed';

export const ResetService = {
  async resetAllData(): Promise<void> {
    const db = await getDatabase();

    db.withTransactionSync(() => {
      db.runSync('DELETE FROM Transferencias');
      db.runSync('DELETE FROM Depositos');
      db.runSync('DELETE FROM Gastos_Reales');
      db.runSync('DELETE FROM Gastos_Previstos');
      db.runSync('DELETE FROM Conceptos');
      db.runSync('DELETE FROM Cuentas');
      seedAccounts(db);
    });
  },
};
