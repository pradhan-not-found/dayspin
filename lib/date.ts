import type { Clock, Duration } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Whole days from `from` to `to` (both YYYY-MM-DD). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);
}

export const durationMinutes: Record<Duration, number> = { '30m': 30, '1h': 60, '2h': 120, '3h+': 180 };

export function formatMinutes(min: number): string {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** "9:00 AM" split into time + meridiem, for big hanging times. */
export function clockParts(minutesOfDay: number): { time: string; meridiem: string } {
  const m = ((minutesOfDay % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { time: `${h12}:${pad(m % 60)}`, meridiem: h24 < 12 ? 'AM' : 'PM' };
}

export function formatClock(c: Clock): string {
  const p = clockParts(c.hour * 60 + c.minute);
  return `${p.time} ${p.meridiem}`;
}

export function minutesNow(d: Date = new Date()): number {
  return d.getHours() * 60 + d.getMinutes();
}

export function dateAtMinutes(key: string, minutes: number): Date {
  const d = parseDay(key);
  d.setMinutes(minutes);
  return d;
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function longDate(d: Date = new Date()): string {
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

export function shortDeadline(key: string, today: string = dayKey()): string {
  const n = daysBetween(today, key);
  if (n < 0) return 'Overdue';
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  if (n < 7) return `Due in ${n} days`;
  return `Due ${parseDay(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
