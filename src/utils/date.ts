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

export function parseISO(dateISO: string): Date {
  const parts = dateISO.split('-').map(Number);
  return new Date(parts[0] ?? 1970, (parts[1] ?? 1) - 1, parts[2] ?? 1);
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = parseISO(dateISO);
  d.setDate(d.getDate() + days);
  return toDateISO(d);
}

export function addMonthsISO(dateISO: string, months: number): string {
  const d = parseISO(dateISO);
  d.setMonth(d.getMonth() + months);
  return toDateISO(d);
}

export function addYearsISO(dateISO: string, years: number): string {
  const d = parseISO(dateISO);
  d.setFullYear(d.getFullYear() + years);
  return toDateISO(d);
}

export function getStartOfWeekISO(dateISO: string): string {
  const d = parseISO(dateISO);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toDateISO(d);
}

export function getEndOfWeekISO(dateISO: string): string {
  return addDaysISO(getStartOfWeekISO(dateISO), 6);
}

export function getStartOfMonthISO(dateISO: string): string {
  const d = parseISO(dateISO);
  return toDateISO(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function getEndOfMonthISO(dateISO: string): string {
  const d = parseISO(dateISO);
  return toDateISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

export function getStartOfYearISO(dateISO: string): string {
  const d = parseISO(dateISO);
  return toDateISO(new Date(d.getFullYear(), 0, 1));
}

export function getEndOfYearISO(dateISO: string): string {
  const d = parseISO(dateISO);
  return toDateISO(new Date(d.getFullYear(), 11, 31));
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

const DAYS_SHORT_ES = ['D', 'L', 'M', 'M', 'J', 'V', 'S'] as const;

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

const MONTHS_SHORT_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

const DAYS_MEDIUM_ES = [
  'Dom',
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
] as const;

export function formatDateLong(dateISO: string): string {
  const d = parseISO(dateISO);
  const dayName = DAYS_ES[d.getDay()] ?? '';
  const monthName = MONTHS_ES[d.getMonth()] ?? '';
  const cap = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  return `${cap} ${d.getDate()} de ${monthName}`;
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

export type Period = 'day' | 'week' | 'month' | 'year';

export interface DateRange {
  inicio: string;
  fin: string;
}

export function getRangeForPeriod(period: Period, refDateISO: string): DateRange {
  switch (period) {
    case 'day':
      return { inicio: refDateISO, fin: refDateISO };
    case 'week':
      return { inicio: getStartOfWeekISO(refDateISO), fin: getEndOfWeekISO(refDateISO) };
    case 'month':
      return { inicio: getStartOfMonthISO(refDateISO), fin: getEndOfMonthISO(refDateISO) };
    case 'year':
      return { inicio: getStartOfYearISO(refDateISO), fin: getEndOfYearISO(refDateISO) };
  }
}

export function getPreviousRange(period: Period, refDateISO: string): DateRange {
  switch (period) {
    case 'day':
      return { inicio: addDaysISO(refDateISO, -1), fin: addDaysISO(refDateISO, -1) };
    case 'week': {
      const prevRef = addDaysISO(refDateISO, -7);
      return { inicio: getStartOfWeekISO(prevRef), fin: getEndOfWeekISO(prevRef) };
    }
    case 'month':
      return getRangeForPeriod('month', addMonthsISO(refDateISO, -1));
    case 'year':
      return getRangeForPeriod('year', addYearsISO(refDateISO, -1));
  }
}

export function formatPeriodLabel(period: Period, refDateISO: string): string {
  const d = parseISO(refDateISO);
  switch (period) {
    case 'day':
      return formatDateLong(refDateISO);
    case 'week': {
      const start = getStartOfWeekISO(refDateISO);
      const end = getEndOfWeekISO(refDateISO);
      return `${parseISO(start).getDate()}–${parseISO(end).getDate()} ${MONTHS_ES[parseISO(end).getMonth()] ?? ''} ${d.getFullYear()}`;
    }
    case 'month': {
      const monthName = MONTHS_ES[d.getMonth()] ?? '';
      return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${d.getFullYear()}`;
    }
    case 'year':
      return `${d.getFullYear()}`;
  }
}

export function getDayShortLabels(): readonly string[] {
  return DAYS_SHORT_ES;
}

export function getMonthShortLabels(): readonly string[] {
  return MONTHS_SHORT_ES;
}

export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

export function isDateInRange(dateISO: string, range: DateRange): boolean {
  return dateISO >= range.inicio && dateISO <= range.fin;
}

export interface MonthCell {
  date: Date | null;
  dateISO: string | null;
}

export function getMonthGrid(year: number, month: number): MonthCell[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();
  const startOffset = startDow === 0 ? 6 : startDow - 1;

  const days: MonthCell[] = [];
  for (let i = 0; i < startOffset; i++) {
    days.push({ date: null, dateISO: null });
  }
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    days.push({ date, dateISO: toDateISO(date) });
  }
  while (days.length < 42) {
    days.push({ date: null, dateISO: null });
  }
  return days;
}

export type PlanPeriod = 'day' | 'week' | 'weekdays' | 'weekend';

export function getRangeForPlanPeriod(
  period: PlanPeriod,
  refDateISO: string,
): DateRange {
  switch (period) {
    case 'day':
      return { inicio: refDateISO, fin: refDateISO };
    case 'week':
      return {
        inicio: getStartOfWeekISO(refDateISO),
        fin: getEndOfWeekISO(refDateISO),
      };
    case 'weekdays': {
      const start = getStartOfWeekISO(refDateISO);
      const end = addDaysISO(start, 4);
      return { inicio: start, fin: end };
    }
    case 'weekend': {
      const start = addDaysISO(getStartOfWeekISO(refDateISO), 5);
      const end = getEndOfWeekISO(refDateISO);
      return { inicio: start, fin: end };
    }
  }
}

export function formatPlanPeriodLabel(
  period: PlanPeriod,
  refDateISO: string,
): string {
  switch (period) {
    case 'day':
      return formatDateLong(refDateISO);
    case 'week': {
      const start = getStartOfWeekISO(refDateISO);
      const end = getEndOfWeekISO(refDateISO);
      return `${parseISO(start).getDate()}–${parseISO(end).getDate()} ${MONTHS_ES[parseISO(end).getMonth()] ?? ''} ${parseISO(refDateISO).getFullYear()}`;
    }
    case 'weekdays': {
      const start = getStartOfWeekISO(refDateISO);
      const end = addDaysISO(start, 4);
      return `Laborales ${parseISO(start).getDate()}–${parseISO(end).getDate()} ${MONTHS_ES[parseISO(end).getMonth()] ?? ''}`;
    }
    case 'weekend': {
      const start = addDaysISO(getStartOfWeekISO(refDateISO), 5);
      const end = getEndOfWeekISO(refDateISO);
      return `Fin de semana ${parseISO(start).getDate()}–${parseISO(end).getDate()} ${MONTHS_ES[parseISO(end).getMonth()] ?? ''}`;
    }
  }
}

export function getDayMediumLabels(): readonly string[] {
  return DAYS_MEDIUM_ES;
}

export function navigatePlanPeriod(
  period: PlanPeriod,
  refDateISO: string,
  direction: 1 | -1,
): string {
  if (period === 'day') return addDaysISO(refDateISO, direction);
  return addDaysISO(refDateISO, direction * 7);
}
