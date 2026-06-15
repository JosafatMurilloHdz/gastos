export function getTodayISO(): string {
  return toDateISO(new Date());
}

export function toDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toTimestampISO(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${toDateISO(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

const DAYS_ES = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export function formatDateLong(dateISO: string): string {
  const parts = dateISO.split('-').map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  const date = new Date(y, m - 1, d);
  const dayName = DAYS_ES[date.getDay()] ?? '';
  const monthName = MONTHS_ES[m - 1] ?? '';
  const cap = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  return `${cap} ${d} de ${monthName}`;
}

export function formatTime(timestampISO: string): string {
  const spaceIdx = timestampISO.indexOf(' ');
  if (spaceIdx === -1) return timestampISO;
  const timePart = timestampISO.slice(spaceIdx + 1);
  const [h = '00', m = '00'] = timePart.split(':');
  return `${h}:${m}`;
}

export function isToday(dateISO: string): boolean {
  return dateISO === getTodayISO();
}
