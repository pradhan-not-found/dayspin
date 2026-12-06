import { CalendarDays, X } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, dayKey, parseDay, shortDeadline } from '@/lib/date';
import type { Category, Duration, Task, TaskEnergy, TimeOfDay } from '@/lib/types';
import { categories, categoryOrder, colors, fonts, radius } from '@/theme';
import { useDatePicker } from './Pickers';
import { Chip, ChipRow, SectionLabel } from './ui';

export type TaskDraft = Omit<Task, 'id' | 'createdAt'>;

export const emptyDraft = (): TaskDraft => ({
  title: '',
  category: 'study',
  priority: 3,
  duration: '1h',
  energy: 'medium',
  timeOfDay: 'any',
});

export const STARTERS: TaskDraft[] = [
  { title: 'Study for exam', category: 'study', priority: 5, duration: '2h', energy: 'high', timeOfDay: 'morning' },
  { title: 'Gym', category: 'health', priority: 3, duration: '1h', energy: 'high', timeOfDay: 'any' },
  { title: 'Side project', category: 'creative', priority: 3, duration: '2h', energy: 'medium', timeOfDay: 'evening' },
  { title: 'Clean room', category: 'home', priority: 2, duration: '30m', energy: 'low', timeOfDay: 'any' },
  { title: 'Read 20 pages', category: 'study', priority: 2, duration: '30m', energy: 'low', timeOfDay: 'evening' },
  { title: 'Apply to jobs', category: 'work', priority: 4, duration: '1h', energy: 'medium', timeOfDay: 'morning' },
];

const DURATIONS: { value: Duration; label: string }[] = [
  { value: '30m', label: '30m' },
  { value: '1h', label: '1h' },
  { value: '2h', label: '2h' },
  { value: '3h+', label: '3h+' },
];
const ENERGY: { value: TaskEnergy; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
const TIMES: { value: TimeOfDay; label: string }[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'any', label: 'Any' },
];

export function TaskForm({ draft, onChange, autoFocus }: {
  draft: TaskDraft;
  onChange: (d: TaskDraft) => void;
  autoFocus?: boolean;
}) {
  const set = <K extends keyof TaskDraft>(k: K, v: TaskDraft[K]) => onChange({ ...draft, [k]: v });
  const picker = useDatePicker((d) => set('deadline', dayKey(d)));
  const today = dayKey();
  const quick = [
    { label: 'Today', value: today },
    { label: 'In 3 days', value: addDays(today, 3) },
    { label: 'In a week', value: addDays(today, 7) },
  ];

  return (
    <View style={{ gap: 28 }}>
      <View>
        <SectionLabel>Title</SectionLabel>
        <TextInput
          value={draft.title}
          onChangeText={(t) => set('title', t)}
          placeholder="e.g. Finish chapter 4"
          placeholderTextColor={colors.secondary}
          style={s.input}
          autoFocus={autoFocus}
          returnKeyType="done"
          maxLength={60}
        />
      </View>

      <View>
        <SectionLabel>Category</SectionLabel>
        <View style={s.wrap}>
          {categoryOrder.map((c: Category) => (
            <Chip
              key={c}
              label={categories[c].short}
              selected={draft.category === c}
              color={categories[c].color}
              onPress={() => set('category', c)}
            />
          ))}
        </View>
      </View>

      <View>
        <SectionLabel>Priority · {['', 'Someday', 'Low', 'Normal', 'High', 'Top'][draft.priority]}</SectionLabel>
        <View style={s.dots} accessibilityRole="adjustable" accessibilityLabel={`Priority ${draft.priority} of 5`}>
          {[1, 2, 3, 4, 5].map((p) => (
            <Pressable
              key={p}
              hitSlop={6}
              onPress={() => set('priority', p as Task['priority'])}
              accessibilityLabel={`Priority ${p}`}
              style={[s.dot, p <= draft.priority && { backgroundColor: colors.accent, borderColor: colors.accent }]}
            >
              <Text style={[s.dotText, p <= draft.priority && { color: colors.white }]}>{p}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View>
        <SectionLabel>Estimated time</SectionLabel>
        <ChipRow options={DURATIONS} value={draft.duration} onChange={(v) => set('duration', v)} />
      </View>

      <View>
        <SectionLabel>Energy needed</SectionLabel>
        <ChipRow options={ENERGY} value={draft.energy} onChange={(v) => set('energy', v)} />
      </View>

      <View>
        <SectionLabel>Preferred time of day</SectionLabel>
        <ChipRow options={TIMES} value={draft.timeOfDay} onChange={(v) => set('timeOfDay', v)} />
      </View>

      <View>
        <SectionLabel>Deadline (optional)</SectionLabel>
        <View style={s.wrap}>
          {quick.map((q) => (
            <Chip key={q.label} label={q.label} selected={draft.deadline === q.value} onPress={() => set('deadline', q.value)} />
          ))}
          {picker.available ? (
            <Chip
              label={draft.deadline && !quick.some((q) => q.value === draft.deadline) ? shortDeadline(draft.deadline) : 'Pick date'}
              icon={CalendarDays}
              selected={!!draft.deadline && !quick.some((q) => q.value === draft.deadline)}
              onPress={() => picker.open(draft.deadline ? parseDay(draft.deadline) : undefined)}
            />
          ) : null}
          {draft.deadline ? (
            <Chip label="None" icon={X} onPress={() => onChange({ ...draft, deadline: undefined })} />
          ) : null}
        </View>
        {picker.element}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    fontFamily: fonts.sansMedium,
    fontSize: 20,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    paddingHorizontal: 18,
    height: 60,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dots: { flexDirection: 'row', gap: 10 },
  dot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: { fontFamily: fonts.sansSemi, fontSize: 16, color: colors.ink },
});
