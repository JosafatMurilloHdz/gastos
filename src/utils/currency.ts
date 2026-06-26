const FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
  return FORMATTER.format(value);
}

/**
 * Tolerancia para comparaciones de deltas monetarios.
 *
 * BUG-018: comparar `delta === 0` con punto flotante falla cuando
 * `totalReal - totalPlaneado` acumula imprecisión de REAL (ej.
 * `33.33 × 3 - 33.33 × 3` puede dar `5.55e-17`). La UI mostraba
 * "por encima del plan" con un delta de $0.00.
 *
 * `EPS_DELTA` representa medio centavo (0.005) — todo delta cuyo
 * valor absoluto sea ≤ EPS se considera "en el plan exacto".
 */
export const EPS_DELTA = 0.005;

export interface DeltaStatus {
  isOver: boolean;
  isUnder: boolean;
  isOnTarget: boolean;
}

/**
 * Clasifica un delta monetario en tres categorías mutuamente
 * excluyentes, usando la tolerancia `EPS_DELTA` para evitar los
 * problemas de comparación directa con punto flotante.
 */
export function classifyDelta(delta: number): DeltaStatus {
  return {
    isOver: delta > EPS_DELTA,
    isUnder: delta < -EPS_DELTA,
    isOnTarget: Math.abs(delta) <= EPS_DELTA,
  };
}

/**
 * Parsea un string con monto monetario. Acepta separadores de miles y
 * decimal en formatos US y EU, además de números "puros".
 *
 * Heurística (BUG-11):
 * - Múltiples separadores (`1,000.50` o `1.000,50`): el ÚLTIMO es el
 *   decimal, los anteriores son separadores de miles.
 * - Un solo separador:
 *   - Si la parte después tiene exactamente 3 dígitos, se interpreta
 *     como separador de miles (`1,000` → 1000, `1.000` → 1000).
 *   - En cualquier otro caso, se interpreta como decimal (`1,5` → 1.5,
 *     `1.5` → 1.5, `1,50` → 1.5).
 *
 * Casos cubiertos (criterios de aceptación de BUG-11):
 *   - `"1,000.50"`  → 1000.50
 *   - `"1.000,50"`  → 1000.50
 *   - `"1,5"`       → 1.5
 *   - `"1.5"`       → 1.5
 *   - `""`          → 0
 *   - `"abc"`       → 0
 *   - `"-1,000.50"` → -1000.50
 *
 * Limitación consciente: para 4+ dígitos después de un único separador
 * (ej. `"1,5000"`), se interpreta como separador de miles (1,5000 → 15000).
 * El usuario que quiera 1.5000 con 4 decimales debería escribirlo como
 * `"1.5000"` o `"1,500.0"` (con 3 dígitos después del separador, lo que
 * cae en el caso de miles). Es un edge case raro en montos monetarios.
 */
export function parseAmount(raw: string): number {
  if (typeof raw !== 'string') return 0;
  // Quitar todo excepto dígitos, puntos, comas y el signo menos al inicio.
  const cleaned = raw.replace(/[^\d.,-]/g, '').replace(/(?!^)-/g, '');
  if (cleaned === '' || cleaned === '-') return 0;

  // Ubicar todos los separadores (puntos y comas).
  const dotIdxs: number[] = [];
  const commaIdxs: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '.') dotIdxs.push(i);
    else if (ch === ',') commaIdxs.push(i);
  }
  const allSepIdxs = [...dotIdxs, ...commaIdxs].sort((a, b) => a - b);

  if (allSepIdxs.length === 0) {
    // Sin separadores: número directo.
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  if (allSepIdxs.length === 1) {
    // Un solo separador: heurística de 3 dígitos.
    const sepIdx = allSepIdxs[0]!;
    const intPart = cleaned.slice(0, sepIdx);
    const decPart = cleaned.slice(sepIdx + 1);
    if (decPart.length === 3 && /^\d+$/.test(intPart) && /^\d+$/.test(decPart)) {
      // Miles: "1,000" → 1000
      const n = Number(intPart + decPart);
      return Number.isFinite(n) ? n : 0;
    }
    // Decimal: "1,5" → 1.5, "1.5" → 1.5, "1,50" → 1.5
    const n = Number(intPart + '.' + decPart);
    return Number.isFinite(n) ? n : 0;
  }

  // Múltiples separadores: el último es el decimal, los anteriores son miles.
  const lastSepIdx = allSepIdxs[allSepIdxs.length - 1]!;
  const intPartRaw = cleaned.slice(0, lastSepIdx);
  const intPart = intPartRaw.replace(/[.,]/g, '');
  const decPart = cleaned.slice(lastSepIdx + 1);

  if (decPart === '') {
    // "1,000." (decimal vacío) → 1000
    const n = Number(intPart);
    return Number.isFinite(n) ? n : 0;
  }

  // Number() requiere punto como decimal; los miles ya se removieron.
  const n = Number(intPart + '.' + decPart);
  return Number.isFinite(n) ? n : 0;
}
