import { router } from 'expo-router';
import { Check, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StepBar } from '@/components/StepBar';
import { STARTERS } from '@/components/TaskForm';
import { TaskRow } from '@/components/TaskRow';
import { TaskSheet } from '@/components/TaskSheet';
import { Button, Chip, Gap, Headline, Screen, SectionLabel, T } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { colors } from '@/theme';

export default function OnboardingTasks() {
  const tasks = useStore((s) => s.tasks);
  const addTask = useStore((s) => s.addTask);
  const removeTask = useStore((s) => s.removeTask);
  const setSettings = useStore((s) => s.setSettings);
  const [sheet, setSheet] = useState(false);

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={{ gap: 4 }}>
          <Button title="Continue" disabled={!tasks.length} onPress={() => router.push('/onboarding/schedule')} />
          <Button
            title="Skip for now"
            variant="ghost"
            onPress={() => {
              setSettings({ onboarded: true });
              router.replace('/');
            }}
          />
        </View>
      }
    >
      <StepBar step={3} total={4} />
      <Gap h={32} />
      <Headline>{'What are you\nworking *toward*?'}</Headline>
      <Gap h={8} />
      <T style={{ color: colors.secondary }}>Add the things competing for your days. Tap a suggestion to add it.</T>
      <Gap h={24} />

      <SectionLabel>Suggestions</SectionLabel>
      <View style={s.wrap}>
        {STARTERS.map((st) => {
          const added = tasks.find((t) => t.title === st.title);
          return (
            <Chip
              key={st.title}
              label={st.title}
              icon={added ? Check : Plus}
              selected={!!added}
              onPress={() => (added ? removeTask(added.id) : addTask(st))}
            />
          );
        })}
      </View>

      <Gap h={32} />
      <SectionLabel>Your list · {tasks.length}</SectionLabel>
      {tasks.map((t, i) => (
        <View key={t.id} style={i > 0 && s.divider}>
          <TaskRow task={t} onRemove={() => removeTask(t.id)} />
        </View>
      ))}
      <Gap h={8} />
      <Button title="Add your own" variant="secondary" icon={Plus} onPress={() => setSheet(true)} />

      <TaskSheet
        open={sheet}
        onClose={() => setSheet(false)}
        onSave={(d) => {
          addTask(d);
          setSheet(false);
        }}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
});
