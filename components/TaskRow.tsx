import { ChevronRight, X } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { shortDeadline } from '@/lib/date';
import type { Task } from '@/lib/types';
import { colors, fonts } from '@/theme';
import { CategoryDot } from './ui';

const energyLabel = { low: 'Low energy', medium: 'Medium energy', high: 'High energy' };

export function taskMeta(t: Task) {
  return [t.duration, energyLabel[t.energy], `P${t.priority}`, t.deadline ? shortDeadline(t.deadline) : null]
    .filter(Boolean)
    .join(' · ');
}

export function TaskRow({ task, onPress, onRemove }: { task: Task; onPress?: () => void; onRemove?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]}>
      <CategoryDot category={task.category} size={12} />
      <View style={{ flex: 1 }}>
        <Text style={[s.title, task.done && s.done]} numberOfLines={1}>
          {task.title}
        </Text>
        <Text style={s.meta} numberOfLines={1}>
          {taskMeta(task)}
        </Text>
      </View>
      {onRemove ? (
        <Pressable onPress={onRemove} hitSlop={10} accessibilityLabel={`Remove ${task.title}`}>
          <X size={18} color={colors.secondary} strokeWidth={1.75} />
        </Pressable>
      ) : onPress ? (
        <ChevronRight size={18} color={colors.secondary} strokeWidth={1.75} />
      ) : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  title: { fontFamily: fonts.sansSemi, fontSize: 16, color: colors.ink },
  done: { color: colors.secondary, textDecorationLine: 'line-through' },
  meta: { fontFamily: fonts.sans, fontSize: 13, color: colors.secondary, marginTop: 2 },
});
