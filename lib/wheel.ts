import type { WheelSegment } from '@/components/Wheel';
import type { Decision } from './scoring';
import type { Task } from './types';

const MAX_SEGMENTS = 8;

/** Orders tasks so neighbours differ in category where possible. */
function arrange(tasks: Task[]): Task[] {
  const pool = [...tasks];
  const out: Task[] = [];
  while (pool.length) {
    const prev = out[out.length - 1];
    const i = pool.findIndex((t) => !prev || t.category !== prev.category);
    out.push(pool.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}

export function buildSegments(d: Decision): { segments: WheelSegment[]; winnerIndex: number } {
  const picked = arrange(d.ranked.slice(0, MAX_SEGMENTS).map((s) => s.task));
  // A wheel needs some segments to feel like one: repeat small lists.
  const filled: Task[] = [...picked];
  while (filled.length < 4) filled.push(...picked);
  const segments = filled.slice(0, Math.max(4, picked.length)).map((t, i) => ({ key: `${t.id}-${i}`, label: t.title, category: t.category }));
  const candidates = segments.map((s, i) => (s.key.startsWith(d.winner.task.id + '-') ? i : -1)).filter((i) => i >= 0);
  return { segments, winnerIndex: candidates[Math.floor(Math.random() * candidates.length)] };
}

