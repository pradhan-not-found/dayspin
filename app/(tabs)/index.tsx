import { router } from 'expo-router';
import { Flame, ListPlus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TodayPlan } from '@/components/TodayPlan';
import { Button, Card, ChipRow, Eyebrow, Facts, Gap, Headline, Screen, SectionLabel, T } from '@/components/ui';
import { greeting, longDate } from '@/lib/date';
import { currentStreak } from '@/lib/stats';
import type { CheckInEnergy, FreeTime, Mood } from '@/lib/types';
import { useStore, useToday } from '@/store/useStore';
import { colors, fonts, radius } from '@/theme';

const ENERGY: { value: CheckInEnergy; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'okay', label: 'Okay' },
  { value: 'high', label: 'High' },
];
const FREE: { value: FreeTime; label: string }[] = [
  { value: 'short', label: '1–2 hrs' },
  { value: 'half', label: 'Half day' },
  { value: 'full', label: 'Full day' },
];
const MOOD: { value: Mood; label: string }[] = [
  { value: 'focused', label: 'Focused' },
  { value: 'stressed', label: 'Stressed' },
  { value: 'lazy', label: 'Lazy' },
  { value: 'motivated', label: 'Motivated' },
];

export default function Home() {
  const name = useStore((s) => s.settings.name);
  const tasks = useStore((s) => s.tasks);
  const days = useStore((s) => s.days);
  const setPending = useStore((s) => s.setPendingCheckIn);
  const today = useToday();
  const streak = currentStreak(days);

  const [energy, setEnergy] = useState<CheckInEnergy>();
  const [free, setFree] = useState<FreeTime>();
  const [mood, setMood] = useState<Mood>();
  const openTasks = tasks.filter((t) => !t.done);
  const ready = energy && free && mood && openTasks.length > 0;

  return (
    <Screen tabs>
      <View style={s.top}>
        <Eyebrow>{longDate()}</Eyebrow>
        {streak > 0 ? (
          <View style={s.streak}>
            <Flame size={16} color={colors.ink} strokeWidth={1.75} />
            <Text style={s.streakText}>{streak}-day streak</Text>
          </View>
        ) : null}
      </View>
      <Gap h={20} />
      <Headline>{`${greeting()}${name ? `, *${name}*` : ''}`}</Headline>
      <Gap h={28} />

      {today ? (
        <TodayPlan day={today} tasks={tasks} />
      ) : (
        <>
          {openTasks.length === 0 ? (
            <Card tone="soft" style={{ gap: 12, marginBottom: 28 }}>
              <T v="headline">Add a few tasks first</T>
              <T style={{ color: colors.secondary }}>The wheel picks from your list. Two or three is enough to start.</T>
              <Button title="Add tasks" icon={ListPlus} variant="secondary" onPress={() => router.navigate('/tasks')} />
            </Card>
          ) : null}

          <SectionLabel>Energy</SectionLabel>
          <ChipRow options={ENERGY} value={energy} onChange={setEnergy} />
          <Gap h={24} />
          <SectionLabel>Free time today</SectionLabel>
          <ChipRow options={FREE} value={free} onChange={setFree} />
          <Gap h={24} />
          <SectionLabel>Mood</SectionLabel>
          <ChipRow options={MOOD} value={mood} onChange={setMood} />
          <Gap h={40} />
          <Button
            title="Spin my day"
            disabled={!ready}
            onPress={() => {
              if (!energy || !free || !mood) return;
              setPending({ energy, freeTime: free, mood });
              router.push('/spin');
            }}
          />
          <Gap h={16} />
          {ready ? (
            <Facts center items={['Scored, never random', 'Reasons included', 'One re-spin a day']} />
          ) : (
            <T v="label" style={{ textAlign: 'center' }}>Answer three quick questions to spin.</T>
          )}
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    height: 32,
  },
  streakText: { fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink },
});
