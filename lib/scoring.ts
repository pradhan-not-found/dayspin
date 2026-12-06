/**
 * Dayspin decision engine.
 *
 * The wheel is the reveal, not the decision. Every eligible task gets a score built from
 * named factors; the highest score wins and the strongest positive factors become the
 * plain-language "Why this?" reasons.
 */
import { addDays, dayKey, daysBetween, durationMinutes, minutesNow } from './date';
import type { CheckIn, DayRecord, PlanItem, Task, TimeOfDay } from './types';

export type Factor = { key: string; points: number; reason?: string };
export type ScoredTask = { task: Task; score: number; factors: Factor[] };

export const freeTimeMinutes: Record<CheckIn['freeTime'], number> = { short: 120, half: 240, full: 480 };
const energyLevel = { low: 0, okay: 1, high: 2, medium: 1 } as const;

export function timeOfDayFor(minutes: number): Exclude<TimeOfDay, 'any'> {
  if (minutes < 12 * 60) return 'morning';
  if (minutes < 17 * 60) return 'afternoon';
  return 'evening';
}

/** Days since the task was last worked on (done or partly), or since it was created. */
function daysUntouched(task: Task, history: DayRecord[], today: string): number {
  let last = task.createdAt.slice(0, 10);
  for (const d of history) {
    if (d.date >= today) continue;
    const worked =
      (d.mainTaskId === task.id && (d.outcome === 'done' || d.outcome === 'partly')) || d.sideDone.includes(task.id);
    if (worked && d.date > last) last = d.date;
  }
  return Math.max(0, daysBetween(last, today));
}

/** Times the task was picked and then skipped (missed, or rejected with "Not this one") recently. */
function recentSkips(task: Task, history: DayRecord[], today: string): number {
  const since = addDays(today, -14);
  return history.filter(
    (d) =>
      d.date >= since &&
      d.date < today &&
      ((d.mainTaskId === task.id && d.outcome === 'missed') || d.rejectedTaskIds.includes(task.id)),
  ).length;
}

export function scoreTask(
  task: Task,
  checkIn: CheckIn,
  history: DayRecord[],
  now: Date = new Date(),
): ScoredTask {
  const today = dayKey(now);
  const f: Factor[] = [];
  const capacity = freeTimeMinutes[checkIn.freeTime];
  const minutes = durationMinutes[task.duration];

  // 1. Priority: the user's own sense of importance is the backbone (10–50).
  f.push({
    key: 'priority',
    points: task.priority * 10,
    reason: task.priority >= 4 ? (task.priority === 5 ? 'Your top priority' : 'High priority for you') : undefined,
  });

  // 2. Deadline urgency. Stress amplifies it: clearing the scariest thing is what calms.
  if (task.deadline) {
    const d = daysBetween(today, task.deadline);
    let pts = 0;
    let reason: string | undefined;
    if (d < 0) [pts, reason] = [45, 'Past its deadline'];
    else if (d === 0) [pts, reason] = [42, 'Due today'];
    else if (d === 1) [pts, reason] = [36, 'Due tomorrow'];
    else if (d <= 3) [pts, reason] = [26, `Deadline in ${d} days`];
    else if (d <= 7) [pts, reason] = [14, `Deadline in ${d} days`];
    else if (d <= 14) pts = 5;
    if (checkIn.mood === 'stressed') pts = Math.round(pts * 1.3);
    if (pts) f.push({ key: 'deadline', points: pts, reason });
  }

  // 3. Energy fit. "Lazy" days count as one notch lower than reported.
  const userEnergy = Math.max(0, energyLevel[checkIn.energy] - (checkIn.mood === 'lazy' ? 1 : 0));
  const need = energyLevel[task.energy];
  if (need <= userEnergy) {
    const match = need === userEnergy;
    f.push({
      key: 'energy',
      points: match ? 12 : 6,
      reason:
        match && userEnergy === 2
          ? 'You have high energy'
          : match && userEnergy === 0
            ? 'Easy on a low-energy day'
            : undefined,
    });
  } else {
    f.push({ key: 'energy', points: -16 * (need - userEnergy) });
  }

  // 4. Time fit.
  if (minutes > capacity) f.push({ key: 'time', points: -30 });
  else if (minutes >= capacity * 0.5 && capacity >= 240) {
    f.push({ key: 'time', points: 8, reason: 'You have the time for deep work' });
  } else f.push({ key: 'time', points: 4, reason: capacity <= 120 ? 'Fits your free time' : undefined });

  // 5. Mood shaping.
  if (checkIn.mood === 'lazy' && minutes <= 60) f.push({ key: 'mood', points: 10, reason: 'Short enough to just start' });
  if (checkIn.mood === 'focused' && minutes >= 120) f.push({ key: 'mood', points: 10, reason: 'Good use of a focused day' });
  if (checkIn.mood === 'focused' && (task.category === 'study' || task.category === 'work')) {
    f.push({ key: 'mood', points: 4 });
  }
  if (checkIn.mood === 'motivated' && task.priority >= 4) f.push({ key: 'mood', points: 8, reason: 'Ride the motivation on something big' });
  if (checkIn.mood === 'stressed' && task.category === 'health' && !task.deadline) {
    f.push({ key: 'mood', points: 8, reason: 'Helps on a stressful day' });
  }

  // 6. Neglect: things left alone climb back up.
  const untouched = daysUntouched(task, history, today);
  if (untouched >= 2) {
    f.push({ key: 'neglect', points: Math.min(untouched, 7) * 3, reason: `Not touched in ${untouched} days` });
  }
  const skips = recentSkips(task, history, today);
  if (skips > 0) f.push({ key: 'skipped', points: Math.min(skips, 3) * 5, reason: `Skipped ${skips === 1 ? 'once' : `${skips} times`} recently` });

  // 7. Variety: don't serve yesterday's finished main task again without a reason.
  const yesterday = history.find((d) => d.date === addDays(today, -1));
  if (yesterday?.mainTaskId === task.id && yesterday.outcome === 'done') f.push({ key: 'variety', points: -12 });

  // 8. Preferred time of day still ahead today.
  if (task.timeOfDay !== 'any') {
    const order = ['morning', 'afternoon', 'evening'];
    const nowSlot = order.indexOf(timeOfDayFor(minutesNow(now)));
    const want = order.indexOf(task.timeOfDay);
    if (want === nowSlot) f.push({ key: 'slot', points: 6, reason: `You like doing this in the ${task.timeOfDay}` });
    else if (want < nowSlot) f.push({ key: 'slot', points: -8 });
  }

  const score = f.reduce((s, x) => s + x.points, 0);
  return { task, score, factors: f };
}

/** Ranks every open task, best first. Ties go to the earlier deadline, then higher priority. */
export function rankTasks(
  tasks: Task[],
  checkIn: CheckIn,
  history: DayRecord[],
  exclude: string[] = [],
  now: Date = new Date(),
): ScoredTask[] {
  return tasks
    .filter((t) => !t.done && !exclude.includes(t.id))
    .map((t) => scoreTask(t, checkIn, history, now))
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.task.deadline ?? '9999').localeCompare(b.task.deadline ?? '9999') ||
        b.task.priority - a.task.priority,
    );
}

/** The 2–3 strongest positive reasons, in plain language. */
export function reasonsFor(s: ScoredTask): string[] {
  const out = s.factors
    .filter((f) => f.points > 0 && f.reason)
    .sort((a, b) => b.points - a.points)
    .map((f) => f.reason!)
    .slice(0, 3);
  if (out.length < 2) out.push('Best overall fit for today');
  return out;
}

/** Lighter tasks that fit the time left after the main task. */
export function pickSideTasks(ranked: ScoredTask[], main: Task, checkIn: CheckIn): Task[] {
  let left = freeTimeMinutes[checkIn.freeTime] - durationMinutes[main.duration];
  const out: Task[] = [];
  const candidates = ranked
    .filter((s) => s.task.id !== main.id && durationMinutes[s.task.duration] <= 60)
    // Favor lighter tasks: each energy notch costs 6 points here.
    .map((s) => ({ s, light: s.score - energyLevel[s.task.energy] * 6 }))
    .sort((a, b) => b.light - a.light)
    .map((x) => x.s);
  for (const c of candidates) {
    const m = durationMinutes[c.task.duration];
    if (m <= left && out.length < 2) {
      out.push(c.task);
      left -= m;
    }
  }
  return out;
}

const slotStart: Record<TimeOfDay, number> = { morning: 9 * 60, afternoon: 14 * 60, evening: 18 * 60, any: 0 };
const roundUp15 = (m: number) => Math.ceil(m / 15) * 15;

/** Builds a simple time plan: main task, side tasks, evening review. */
export function buildPlan(
  main: Task,
  sides: Task[],
  eveningMinutes: number,
  now: Date = new Date(),
): PlanItem[] {
  const earliest = Math.max(roundUp15(minutesNow(now) + 10), 7 * 60);
  const mainMinutes = durationMinutes[main.duration];
  let start = Math.max(earliest, slotStart[main.timeOfDay]);
  // Never let the main task run into the review.
  if (start + mainMinutes > eveningMinutes - 15) start = Math.max(earliest, eveningMinutes - 15 - mainMinutes);

  const plan: PlanItem[] = [{ id: 'main', kind: 'main', taskId: main.id, start, minutes: mainMinutes }];
  let cursor = roundUp15(start + mainMinutes + 60); // a real break after the main block
  sides.forEach((t, i) => {
    const m = durationMinutes[t.duration];
    const s = Math.max(cursor, slotStart[t.timeOfDay]);
    if (s + m <= eveningMinutes - 15) {
      plan.push({ id: `side-${i}`, kind: 'side', taskId: t.id, start: s, minutes: m });
      cursor = roundUp15(s + m + 30);
    }
  });
  plan.push({ id: 'review', kind: 'review', start: Math.max(eveningMinutes, cursor), minutes: 5 });
  return plan;
}

export type Decision = {
  ranked: ScoredTask[];
  winner: ScoredTask;
  reasons: string[];
  sides: Task[];
  plan: PlanItem[];
};

export function decide(
  tasks: Task[],
  checkIn: CheckIn,
  history: DayRecord[],
  eveningMinutes: number,
  exclude: string[] = [],
  now: Date = new Date(),
): Decision | null {
  const ranked = rankTasks(tasks, checkIn, history, exclude, now);
  if (!ranked.length) return null;
  const winner = ranked[0];
  const sides = pickSideTasks(ranked, winner.task, checkIn);
  return { ranked, winner, reasons: reasonsFor(winner), sides, plan: buildPlan(winner.task, sides, eveningMinutes, now) };
}
