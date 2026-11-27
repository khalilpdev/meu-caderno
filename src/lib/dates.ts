import { addDays, differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Local YYYY-MM-DD. Never use toISOString(): it can shift to the previous/next day. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/** Local noon avoids DST edge cases. */
export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function shiftDateKey(key: string, days: number): string {
  return toDateKey(addDays(dateFromKey(key), days));
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatLongDate(key: string): string {
  return capitalize(format(dateFromKey(key), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR }));
}

export function formatShortDate(key: string): string {
  return format(dateFromKey(key), 'dd/MM/yyyy', { locale: ptBR });
}

export function formatWeekday(key: string): string {
  return capitalize(format(dateFromKey(key), 'EEEE', { locale: ptBR }));
}

export function formatDayMonth(key: string): string {
  return format(dateFromKey(key), "d 'de' MMMM", { locale: ptBR });
}

export function formatYear(key: string): string {
  return format(dateFromKey(key), 'yyyy', { locale: ptBR });
}

export function formatMonthYear(key: string): string {
  return capitalize(format(dateFromKey(key), "MMMM 'de' yyyy", { locale: ptBR }));
}

export function formatWeekdayShort(key: string): string {
  return format(dateFromKey(key), 'EEE', { locale: ptBR }).replace('.', '');
}

export function relativeLabel(key: string): string | null {
  const diff = differenceInCalendarDays(dateFromKey(key), dateFromKey(todayKey()));
  if (diff === 0) return 'Hoje';
  if (diff === -1) return 'Ontem';
  if (diff === 1) return 'Amanhã';
  return null;
}
