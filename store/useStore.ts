import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey, uid } from '@/lib/date';
import type { Decision } from '@/lib/scoring';
import type { CheckIn, DayRecord, MissReason, Outcome, Settings, Task } from '@/lib/types';

type State = {
  hydrated: boolean;
  tasks: Task[];
  days: Record<string, DayRecord>;
  settings: Settings;
  /** Check-in answers waiting for the spin screen. Not persisted. */
  pendingCheckIn: CheckIn | null;
};

type Actions = {
  addTask: (t: Omit<Task, 'id' | 'createdAt'>) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  removeTask: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setPendingCheckIn: (c: CheckIn | null) => void;
  commitDecision: (checkIn: CheckIn, d: Decision, opts: { respinUsed: boolean; rejected: string[] }) => void;
  moveItem: (itemId: string, start: number) => void;
  markMainDone: () => void;
  toggleSideDone: (taskId: string) => void;
  setOutcome: (outcome: Outcome, reason?: MissReason, date?: string) => void;
  resetToday: () => void;
};

export const defaultSettings: Settings = {
  name: '',
  morning: { hour: 8, minute: 0 },
  evening: { hour: 21, minute: 0 },
  onboarded: false,
  notificationsEnabled: false,
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => {
      const patchToday = (fn: (d: DayRecord) => DayRecord, date = dayKey()) => {
        const d = get().days[date];
        if (d) set({ days: { ...get().days, [date]: fn(d) } });
      };

      return {
        hydrated: false,
        tasks: [],
        days: {},
        settings: defaultSettings,
        pendingCheckIn: null,

        addTask: (t) => {
          const id = uid();
          set({ tasks: [...get().tasks, { ...t, id, createdAt: new Date().toISOString() }] });
          return id;
        },
        updateTask: (id, patch) => set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
        removeTask: (id) => set({ tasks: get().tasks.filter((t) => t.id !== id) }),
        setSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
        setPendingCheckIn: (pendingCheckIn) => set({ pendingCheckIn }),

        commitDecision: (checkIn, d, { respinUsed, rejected }) => {
          const date = dayKey();
          set({
            days: {
              ...get().days,
              [date]: {
                date,
                checkIn,
                mainTaskId: d.winner.task.id,
                sideTaskIds: d.sides.map((s) => s.id),
                reasons: d.reasons,
                respinUsed,
                rejectedTaskIds: rejected,
                plan: d.plan,
                sideDone: [],
              },
            },
          });
        },

        moveItem: (itemId, start) =>
          patchToday((d) => ({
            ...d,
            plan: d.plan.map((p) => (p.id === itemId ? { ...p, start } : p)).sort((a, b) => a.start - b.start),
          })),

        markMainDone: () =>
          patchToday((d) => ({ ...d, outcome: 'done', missReason: undefined, completedAt: new Date().toISOString() })),

        toggleSideDone: (taskId) =>
          patchToday((d) => ({
            ...d,
            sideDone: d.sideDone.includes(taskId) ? d.sideDone.filter((x) => x !== taskId) : [...d.sideDone, taskId],
          })),

        setOutcome: (outcome, missReason, date = dayKey()) =>
          patchToday(
            (d) => ({
              ...d,
              outcome,
              missReason: outcome === 'done' ? undefined : missReason,
              completedAt: outcome === 'done' ? (d.completedAt ?? new Date().toISOString()) : d.completedAt,
            }),
            date,
          ),

        resetToday: () => {
          const days = { ...get().days };
          delete days[dayKey()];
          set({ days });
        },
      };
    },
    {
      // Each account's data lives under its own key; see switchUserData.
      name: 'dayspin/v1/_signedout',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ tasks, days, settings }) => ({ tasks, days, settings }),
      skipHydration: true,
    },
  ),
);

const keyFor = (userId: string | null) => `dayspin/v1/${userId ?? '_signedout'}`;

/**
 * Points the store at one account's saved data (or a blank signed-out state).
 * Switches the storage key first so the previous user's data is never overwritten.
 */
export async function switchUserData(userId: string | null, name?: string) {
  const key = keyFor(userId);
  useStore.persist.setOptions({ name: key });
  const saved = userId ? await AsyncStorage.getItem(key) : null;
  if (saved) {
    await useStore.persist.rehydrate();
  } else {
    useStore.setState({ tasks: [], days: {}, settings: { ...defaultSettings, name: name ?? '' }, pendingCheckIn: null });
  }
  if (name && !useStore.getState().settings.name) useStore.getState().setSettings({ name });
  useStore.setState({ hydrated: true });
}

export const useToday = () => useStore((s) => s.days[dayKey()]);
export const useTask = (id?: string) => useStore((s) => s.tasks.find((t) => t.id === id));
