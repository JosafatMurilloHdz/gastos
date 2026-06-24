/**
 * Convierte un color hex (`#rrggbb`) a su representación `r,g,b` lista para
 * usar dentro de un `rgba(...)`. Si la entrada no es un hex válido de 7
 * caracteres (con `#` inicial), retorna `'0,0,0'` como fallback seguro para
 * no generar `rgba(NaN, NaN, NaN, x)` que en Android deja las celdas
 * transparentes o negras.
 *
 * Ejemplos:
 *   hexToRgb('#7c3aed')  // '124,58,237'
 *   hexToRgb('7c3aed')   // '0,0,0' (sin #)
 *   hexToRgb('#fff')     // '0,0,0' (3 chars no soportado)
 *   hexToRgb('')         // '0,0,0'
 *   hexToRgb('#zzzzzz')  // '0,0,0' (caracteres no hex)
 */
export function hexToRgb(hex: string): string {
  if (typeof hex !== 'string') return '0,0,0';
  if (hex.length !== 7 || hex[0] !== '#') return '0,0,0';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '0,0,0';
  return `${r},${g},${b}`;
}
