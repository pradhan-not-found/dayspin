import { categoryOrder } from '@/theme';
import { addDays, dayKey } from './date';
import { timeOfDayFor } from './scoring';
import type { Category, DayRecord, Outcome, Task } from './types';

const keeps = (o?: Outcome) => o === 'done' || o === 'partly';

/**
 * Consecutive days with a done/partly outcome, ending today. If today has no outcome yet
 * the streak is still alive and is counted from yesterday.
 */
export function currentStreak(days: Record<string, DayRecord>, today = dayKey()): number {
  let cursor = keeps(days[today]?.outcome) ? today : addDays(today, -1);
  let n = 0;
  while (keeps(days[cursor]?.outcome)) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function bestStreak(days: Record<string, DayRecord>): number {
  const keys = Object.keys(days).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    if (keeps(days[k].outcome)) {
      run = prev && addDays(prev, 1) === k ? run + 1 : 1;
      prev = k;
      best = Math.max(best, run);
    } else {
      run = 0;
      prev = null;
    }
  }
  return best;
}

export type DotState = 'done' | 'partly' | 'missed' | 'none' | 'pending';

export function lastSevenDays(days: Record<string, DayRecord>, today = dayKey()) {
  return Array.from({ length: 7 }, (_, i) => {
    const key = addDays(today, i - 6);
    const d = days[key];
    let state: DotState = 'none';
    if (d?.outcome) state = d.outcome;
    else if (d) state = key === today ? 'pending' : 'missed';
    return { key, state, label: new Date(key + 'T12:00').toLocaleDateString(undefined, { weekday: 'narrow' }) };
  });
}

/** Completion rate of main tasks per category: done = 1, partly = 0.5. */
export function categoryRates(days: Record<string, DayRecord>, tasks: Task[], today = dayKey()) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const acc = new Map<Category, { total: number; score: number }>();
  for (const d of Object.values(days)) {
    if (d.date === today && !d.outcome) continue;
    const t = byId.get(d.mainTaskId);
    if (!t) continue;
    const a = acc.get(t.category) ?? { total: 0, score: 0 };
    a.total++;
    a.score += d.outcome === 'done' ? 1 : d.outcome === 'partly' ? 0.5 : 0;
    acc.set(t.category, a);
  }
  return categoryOrder
    .filter((c) => acc.has(c))
    .map((c) => ({ category: c, rate: acc.get(c)!.score / acc.get(c)!.total, total: acc.get(c)!.total }));
}

export function mostSkipped(days: Record<string, DayRecord>, tasks: Task[]) {
  const count = new Map<string, number>();
  for (const d of Object.values(days)) {
    if (d.outcome === 'missed') count.set(d.mainTaskId, (count.get(d.mainTaskId) ?? 0) + 1);
    for (const r of d.rejectedTaskIds) count.set(r, (count.get(r) ?? 0) + 1);
  }
  let best: { task: Task; count: number } | null = null;
  for (const [id, c] of count) {
    const task = tasks.find((t) => t.id === id);
    if (task && (!best || c > best.count)) best = { task, count: c };
  }
  return best;
}

/** The part of the day in which finished main tasks were scheduled most often. */
export function bestTimeOfDay(days: Record<string, DayRecord>) {
  const slots = { morning: { n: 0, ok: 0 }, afternoon: { n: 0, ok: 0 }, evening: { n: 0, ok: 0 } };
  for (const d of Object.values(days)) {
    if (!d.outcome) continue;
    const main = d.plan.find((p) => p.kind === 'main');
    if (!main) continue;
    const s = slots[timeOfDayFor(main.start)];
    s.n++;
    s.ok += d.outcome === 'done' ? 1 : d.outcome === 'partly' ? 0.5 : 0;
  }
  const ranked = (Object.keys(slots) as (keyof typeof slots)[])
    .filter((k) => slots[k].n >= 2)
    .sort((a, b) => slots[b].ok / slots[b].n - slots[a].ok / slots[a].n);
  return ranked[0] ? { slot: ranked[0], rate: slots[ranked[0]].ok / slots[ranked[0]].n } : null;
}
