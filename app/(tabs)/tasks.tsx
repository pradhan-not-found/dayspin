import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TaskRow } from '@/components/TaskRow';
import { TaskSheet } from '@/components/TaskSheet';
import { Button, CategoryDot, Gap, Headline, IconButton, Screen, T } from '@/components/ui';
import type { Task } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { categories, categoryOrder, colors, fonts } from '@/theme';

export default function Tasks() {
  const tasks = useStore((s) => s.tasks);
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const removeTask = useStore((s) => s.removeTask);
  const [editing, setEditing] = useState<Task | null>(null);
  const [open, setOpen] = useState(false);

  const openTasks = tasks.filter((t) => !t.done);
  const finished = tasks.filter((t) => t.done);
  const edit = (t: Task | null) => {
    setEditing(t);
    setOpen(true);
  };

  return (
    <Screen tabs>
      <View style={s.head}>
        <Headline>{'Your *tasks*'}</Headline>
        <IconButton icon={Plus} label="Add task" onPress={() => edit(null)} color={colors.accent} />
      </View>
      <T style={{ color: colors.secondary }}>{openTasks.length} open · the wheel picks from these.</T>
      <Gap h={24} />

      {openTasks.length === 0 ? (
        <Button title="Add your first task" icon={Plus} onPress={() => edit(null)} />
      ) : null}

      {categoryOrder.map((c) => {
        const list = openTasks.filter((t) => t.category === c);
        if (!list.length) return null;
        return (
          <View key={c} style={{ marginBottom: 24 }}>
            <View style={s.group}>
              <CategoryDot category={c} />
              <Text style={s.groupTitle}>{categories[c].label}</Text>
              <T v="label">{list.length}</T>
            </View>
            {list.map((t, i) => (
              <View key={t.id} style={i > 0 && s.divider}>
                <TaskRow task={t} onPress={() => edit(t)} />
              </View>
            ))}
          </View>
        );
      })}

      {finished.length ? (
        <View>
          <View style={s.group}>
            <Text style={s.groupTitle}>Finished</Text>
            <T v="label">{finished.length}</T>
          </View>
          {finished.map((t, i) => (
            <View key={t.id} style={i > 0 && s.divider}>
              <TaskRow task={t} onPress={() => edit(t)} />
            </View>
          ))}
        </View>
      ) : null}

      <TaskSheet
        open={open}
        task={editing}
        onClose={() => setOpen(false)}
        onSave={(d) => {
          if (editing) updateTask(editing.id, d);
          else addTask(d);
          setOpen(false);
        }}
        onToggleDone={editing ? () => { updateTask(editing.id, { done: !editing.done }); setOpen(false); } : undefined}
        onDelete={
          editing
            ? () => {
                removeTask(editing.id);
                setOpen(false);
              }
            : undefined
        }
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  group: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: colors.hairline, paddingVertical: 8 },
  groupTitle: { fontFamily: fonts.sansSemi, fontSize: 15, color: colors.ink, flex: 1 },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
});
