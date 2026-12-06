import * as Haptics from 'expo-haptics';
import { Check, GripVertical, MoonStar } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { clockParts, formatMinutes } from '@/lib/date';
import type { PlanItem, Task } from '@/lib/types';
import { categories, colors, fonts } from '@/theme';

/** 24px of drag = 15 minutes. */
const PX_PER_STEP = 24;
const STEP = 15;
const MIN_START = 5 * 60;
const MAX_START = 23 * 60 + 45;

type Props = {
  plan: PlanItem[];
  tasks: Task[];
  doneIds: string[];
  onMove: (itemId: string, start: number) => void;
  onToggleSide?: (taskId: string) => void;
};

export function Timeline({ plan, tasks, doneIds, onMove, onToggleSide }: Props) {
  return (
    <View>
      {plan.map((item, i) => (
        <Row
          key={item.id}
          item={item}
          task={tasks.find((t) => t.id === item.taskId)}
          done={!!item.taskId && doneIds.includes(item.taskId)}
          last={i === plan.length - 1}
          onMove={onMove}
          onToggleSide={onToggleSide}
        />
      ))}
      <Text style={s.hint}>Press and hold a block, then drag to change its time.</Text>
    </View>
  );
}

function Row({ item, task, done, last, onMove, onToggleSide }: {
  item: PlanItem;
  task?: Task;
  done: boolean;
  last: boolean;
  onMove: Props['onMove'];
  onToggleSide?: Props['onToggleSide'];
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const lastStep = useRef(0);
  const clamp = (m: number) => Math.min(MAX_START, Math.max(MIN_START, m));

  const pan = usePanGesture({
    runOnJS: true,
    activateAfterLongPress: 220,
    onActivate: () => {
      lastStep.current = 0;
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPreview(item.start);
    },
    onUpdate: (e) => {
      const steps = Math.round(e.translationY / PX_PER_STEP);
      if (steps !== lastStep.current) {
        lastStep.current = steps;
        if (Platform.OS !== 'web') Haptics.selectionAsync();
      }
      setPreview(clamp(item.start + steps * STEP));
    },
    onDeactivate: (e) => {
      const next = clamp(item.start + Math.round(e.translationY / PX_PER_STEP) * STEP);
      setPreview(null);
      if (!e.canceled && next !== item.start) onMove(item.id, next);
    },
    onFinalize: () => setPreview(null),
  });

  const start = preview ?? item.start;
  const { time, meridiem } = clockParts(start);
  const color = task ? categories[task.category].color : colors.ink;
  const isMain = item.kind === 'main';
  const title = item.kind === 'review' ? 'Evening review' : (task?.title ?? 'Task');
  const dragging = preview !== null;

  return (
    <GestureDetector gesture={pan}>
      <View style={[s.row, dragging && s.dragging]} accessibilityLabel={`${time} ${meridiem}, ${title}`}>
        <View style={s.timeCol}>
          <Text style={[s.time, isMain && { color: colors.ink }]}>{time}</Text>
          <Text style={s.meridiem}>{meridiem}</Text>
        </View>
        <View style={s.rail}>
          <View style={[s.node, { borderColor: color }, (isMain || done) && { backgroundColor: color }]}>
            {done ? <Check size={10} color={colors.white} strokeWidth={3} /> : null}
          </View>
          {!last ? <View style={s.line} /> : null}
        </View>
        <View style={[s.body, last && { paddingBottom: 0 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {item.kind === 'review' ? <MoonStar size={16} color={colors.secondary} strokeWidth={1.75} /> : null}
            <Text style={[s.title, isMain && s.mainTitle, done && s.doneTitle]} numberOfLines={2}>
              {title}
            </Text>
          </View>
          <Text style={s.meta}>
            {item.kind === 'main' ? `Main task · ${formatMinutes(item.minutes)}` : item.kind === 'side' ? `Side task · ${formatMinutes(item.minutes)}` : 'Close the day'}
          </Text>
          {item.kind === 'side' && task && onToggleSide ? (
            <Pressable onPress={() => onToggleSide(task.id)} hitSlop={8} style={s.sideToggle}>
              <Text style={[s.sideToggleText, done && { color: colors.success }]}>{done ? 'Done' : 'Mark done'}</Text>
            </Pressable>
          ) : null}
        </View>
        <GripVertical size={18} color={colors.hairline} strokeWidth={1.75} style={{ marginTop: 6 }} />
      </View>
    </GestureDetector>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, borderRadius: 16 },
  dragging: { backgroundColor: colors.surface },
  timeCol: { width: 74, alignItems: 'flex-end', paddingTop: 0 },
  time: { fontFamily: fonts.sansSemi, fontSize: 26, lineHeight: 30, color: colors.secondary, fontVariant: ['tabular-nums'] },
  meridiem: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.secondary, marginTop: -2 },
  rail: { alignItems: 'center', width: 16, paddingTop: 9 },
  node: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  line: { flex: 1, width: 1, backgroundColor: colors.hairline, marginTop: 6 },
  body: { flex: 1, paddingBottom: 28, paddingTop: 2 },
  title: { fontFamily: fonts.sansSemi, fontSize: 17, lineHeight: 24, color: colors.ink, flexShrink: 1 },
  mainTitle: { fontSize: 18 },
  doneTitle: { color: colors.secondary, textDecorationLine: 'line-through' },
  meta: { fontFamily: fonts.sans, fontSize: 14, color: colors.secondary, marginTop: 2 },
  sideToggle: { marginTop: 8, alignSelf: 'flex-start' },
  sideToggleText: { fontFamily: fonts.sansSemi, fontSize: 14, color: colors.accent },
  hint: { fontFamily: fonts.sans, fontSize: 13, color: colors.secondary, marginTop: 8 },
});
