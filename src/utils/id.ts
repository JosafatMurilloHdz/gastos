import { v4 as uuidv4 } from 'uuid';

/**
 * Genera un identificador único compativo con RFC 4122 v4 (UUID v4).
 *
 * Usa la librería `uuid` + el polyfill `react-native-get-random-values`
 * (importado en `src/app/App.tsx` línea 1) para que `crypto.getRandomValues`
 * funcione en React Native. De esta forma garantizamos IDs **no
 * colisionables** incluso cuando varias inserciones ocurren en el mismo
 * milisegundo (caso real en flujos de import o batch insert).
 *
 * Reemplaza al generador anterior basado en `Date.now() + Math.random()`
 * que violaba AGENTS.md §4 ("LLaves primarias TEXT (UUID v4 generado en
 * cliente)") y era colisionable bajo concurrencia.
 */
export function generateId(): string {
  return uuidv4();
}
