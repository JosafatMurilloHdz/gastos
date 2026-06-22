/**
 * DataSync — bus de invalidación global para los hooks de datos.
 *
 * Solución al bug de及时发现: hasta hoy, los hooks (`useAccounts`,
 * `useTodayExpenses`, `useMovements`, `useMovementsByRange`, `useCatalog`,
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
 * Implementación: `EventTarget` está disponible en el runtime de React
 * Native (vía Hermes/JSC) y es suficiente para un bus de pub/sub
 * in-memory. No añade dependencias, no toca SQLite y no va a la red —
 * cumple AGENTS.md §5.
 */

const EVENT_NAME = 'gastos:data-changed';

const target =
  typeof EventTarget !== 'undefined'
    ? new EventTarget()
    : {
        dispatchEvent: () => true,
        addEventListener: () => {},
        removeEventListener: () => {},
      };

/**
 * Dispara una notificación a todos los hooks suscritos para que
 * refresquen su caché. Llamar tras cualquier mutación exitosa que
 * afecte datos persistentes.
 */
export function notifyDataChanged(): void {
  target.dispatchEvent(new Event(EVENT_NAME));
}

/**
 * Suscribe un callback a la notificación. El hook llamante debe
 * desuscribir en cleanup del `useEffect`.
 *
 * @returns función de desuscripción (para cleanup).
 */
export function subscribeDataChanged(cb: () => void): () => void {
  const listener = () => cb();
  target.addEventListener(EVENT_NAME, listener as EventListener);
  return () => target.removeEventListener(EVENT_NAME, listener as EventListener);
}