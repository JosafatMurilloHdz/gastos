/**
 * DataSync — bus de invalidación global para los hooks de datos.
 *
 * Solución al bug de及时发现: hasta hoy, los hooks (`useAccounts`,
 * `useMovementsByRange`, `useCatalog`,
 * `usePlannedVsActual`) solo refrescaban con `useFocusEffect` al cambiar
 * de tab — por eso, un depósito en `Cuentas` no se veía en `Historial`
 * hasta que el usuario visitara esa pestaña.
 *
 * Cómo funciona:
 * - Cada hook se suscribe a este bus vía `subscribeDataChanged(cb)`.
 * - Cuando un servicio muta datos persistentes (gasto, depósito,
 *   transferencia, edición de catálogo, plan recurrente…) llama
 *   `notifyDataChanged()`.
 * - El bus dispara todos los callbacks → todos los hooks refrescan en
 *   tiempo real, sin importar qué tab esté visible.
 *
 * Debouncing (BUG-8 + BUG-13):
 * - `notifyDataChanged`Scheduled` evita múltiples flushes en el mismo
 *   tick del microtask queue. Múltiples llamadas coalesen en un solo
 *   `flush`.
 * - `notifyDataChangedNow` salta el debounce y dispara sincrónicamente.
 *   Reservado para casos donde se necesita refresh inmediato (ej. test
 *   o reinicio manual).
 *
 * Implementación (BUG-13): antes usaba `EventTarget` + `new Event()` +
 * `setTimeout` (macrotask). El binding JSI de expo-sqlite en RN 0.85 con
 * `newArchEnabled: true` crashea el proceso cuando un hook hace
 * `db.getAllSync(...)` desde un callback de `setTimeout` post-COMMIT.
 * Reemplazado por un `Set` de callbacks puro JS + scheduling por
 * microtask (`Promise.resolve().then`), que es el mismo contexto que el
 * `await refreshAccounts()` explícito en los handlers de UI — que sí
 * funciona. El try/catch por callback evita que un error aislado rompa
 * a los demás suscriptores.
 */

import { BackupService } from './BackupService';

const listeners = new Set<() => void>();

let scheduled = false;

function flush(): void {
  scheduled = false;
  // Snapshot del set: un callback podría desuscribirse durante el loop.
  const snapshot = Array.from(listeners);
  for (const cb of snapshot) {
    try {
      cb();
    } catch {
      // Un error aislado no debe romper a los demás suscriptores.
    }
  }
}

/**
 * Dispara una notificación a todos los hooks suscritos para que
 * refresquen su caché. Llamar tras cualquier mutación exitosa que
 * afecte datos persistentes.
 *
 * Debounce: `scheduled` evita múltiples flushes en el mismo tick del
 * microtask queue. Múltiples llamadas coalesen en un solo `flush`.
 */
export function notifyDataChanged(): void {
  if (scheduled) return;
  scheduled = true;
  // BUG-13: usar microtask en vez de setTimeout (macrotask). El binding
  // JSI de expo-sqlite crashea el proceso cuando getAllSync se llama
  // desde un callback de setTimeout post-COMMIT. Microtask (que es el
  // mismo contexto que `await refreshAccounts()` explícito en los
  // handlers de UI) no dispara el assert nativo.
  Promise.resolve().then(flush);
}

/**
 * Variante sincrónica de `notifyDataChanged`. Útil cuando se necesita
 * que los hooks refresquen inmediatamente (ej. tras una mutación que
 * rompe la continuidad visual si se difiere).
 */
export function notifyDataChangedNow(): void {
  flush();
}

/**
 * Variación para mutaciones importantes (ej. nuevo gasto, editar cuenta, 
 * restaurar, etc). Dispara la notificación normal, pero también ejecuta
 * un intento de autobackup asíncrono.
 */
export function notifyLargeDataChange(): void {
  notifyDataChanged();
  // No bloquea el hilo principal ni los renders
  BackupService.autoBackup().catch(() => {});
}

/**
 * Suscribe un callback a la notificación. El hook llamante debe
 * desuscribir en cleanup del `useEffect`.
 *
 * @returns función de desuscripción (para cleanup).
 */
export function subscribeDataChanged(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}