/**
 * Compara dos strings en tiempo constante (constant-time). Garantiza que el
 * tiempo de ejecución no depende de cuántos caracteres coincidan al inicio
 * de las cadenas, lo que protege contra ataques de temporización.
 *
 * Limitaciones prácticas:
 * - La comparación de longitud NO es constant-time: si las longitudes
 *   difieren, retorna `false` de inmediato. En nuestro caso los dos
 *   operandos son siempre hashes SHA-256 hex (64 chars), por lo que la
 *   rama de longitud es constante en la práctica.
 * - No se valida que el input sea hex o de longitud fija; el caller es
 *   responsable de eso.
 *
 * Tests unitarios: pendientes hasta que se configure Vitest (PENDIENTES
 * MEJ-1, "Tests unitarios con Vitest"). Criterios a cubrir al momento de
 * implementarlos:
 *   - Iguales: `constantTimeEqual('abc', 'abc')` → `true`
 *   - Diferentes misma longitud: `constantTimeEqual('abc', 'abd')` → `false`
 *   - Longitudes distintas: `constantTimeEqual('abc', 'abcd')` → `false`
 *   - Vacías iguales: `constantTimeEqual('', '')` → `true`
 *   - Vacías distintas longitudes: `constantTimeEqual('', 'a')` → `false`
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (__DEV__ && (a.length !== 64 || b.length !== 64)) {
    throw new Error('constantTimeEqual: se esperaba hash SHA-256 de 64 chars');
  }
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
