/**
 * DataSync — bus de invalidación global para los hooks de datos.
 *
 * Solución al bug de及时发现: hasta hoy, los hooks (`useAccounts`,
 * `useTodayExpenses`, `useMovementsByRange`, `useCatalog`,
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
 * Debouncing (BUG-8):
 * - `notifyDataChanged` está debounced a `DEBOUNCE_MS` ms: múltiples
 *   mutaciones seguidas coalescen en una sola notificación, evitando
 *   jank en dispositivos lentos cuando varios hooks se refrescan a la
 *   vez (potencial de N queries SQL por mutación).
 * - `notifyDataChangedNow` salta el debounce y dispara sincrónicamente.
 *   Reservado para casos donde se necesita refresh inmediato (ej. test
 *   o reinicio manual).
 * - 50 ms es imperceptible para el usuario y suficiente para coalescer
 *   ráfagas típicas (autocomplete, taps rápidos, batch imports).
 *
 * Implementación: `EventTarget` está disponible en el runtime de React
 * Native (vía Hermes/JSC) y es suficiente para un bus de pub/sub
 * in-memory. No añade dependencias, no toca SQLite y no va a la red —
 * cumple AGENTS.md §5.
 */

const EVENT_NAME = 'gastos:data-changed';
const DEBOUNCE_MS = 50;

const target =
  typeof EventTarget !== 'undefined'
    ? new EventTarget()
    : {
        dispatchEvent: () => true,
        addEventListener: () => {},
        removeEventListener: () => {},
      };

let scheduled = false;
let scheduledTimer: ReturnType<typeof setTimeout> | null = null;

function flush(): void {
  scheduled = false;
  if (scheduledTimer !== null) {
    clearTimeout(scheduledTimer);
    scheduledTimer = null;
  }
  target.dispatchEvent(new Event(EVENT_NAME));
}

/**
 * Dispara una notificación a todos los hooks suscritos para que
 * refresquen su caché. Llamar tras cualquier mutación exitosa que
 * afecte datos persistentes.
 *
 * Debounced a `DEBOUNCE_MS` ms: múltiples llamadas dentro de esa ventana
 * coalescen en un solo `dispatchEvent` (BUG-8).
 */
export function notifyDataChanged(): void {
  if (scheduled) return;
  scheduled = true;
  scheduledTimer = setTimeout(flush, DEBOUNCE_MS);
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