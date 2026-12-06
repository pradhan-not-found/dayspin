import { router, useLocalSearchParams } from 'expo-router';
import { Check, CircleDashed, Flame, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button, ChipRow, Gap, Headline, IconButton, Screen, SectionLabel, T } from '@/components/ui';
import { currentStreak } from '@/lib/stats';
import type { MissReason, Outcome } from '@/lib/types';
import { useStore, useTask, useToday } from '@/store/useStore';
import { colors, fonts, radius } from '@/theme';

const OPTIONS: { value: Outcome; label: string; color: string; icon: typeof Check }[] = [
  { value: 'done', label: 'Done', color: colors.success, icon: Check },
  { value: 'partly', label: 'Partly', color: colors.warning, icon: CircleDashed },
  { value: 'missed', label: 'Not today', color: colors.missed, icon: X },
];
const REASONS: { value: MissReason; label: string }[] = [
  { value: 'no-time', label: 'No time' },
  { value: 'low-energy', label: 'Low energy' },
  { value: 'forgot', label: 'Forgot' },
  { value: 'didnt-want', label: "Didn't want to" },
];

function summary(o: Outcome, streak: number, reason?: MissReason) {
  if (o === 'done') return streak > 1 ? `${streak} days in a row. That's how habits form.` : 'One clear win. Tomorrow builds on it.';
  if (o === 'partly') return 'Progress is progress. It keeps your streak alive.';
  if (reason === 'low-energy') return "Noted. Tomorrow's pick will go easier on your energy.";
  if (reason === 'no-time') return "Noted. Tomorrow's plan will size things to your time.";
  return "It happens. This task will come back with a better slot.";
}

export default function Review() {
  const { preset } = useLocalSearchParams<{ preset?: Outcome }>();
  const today = useToday();
  const task = useTask(today?.mainTaskId);
  const setOutcome = useStore((s) => s.setOutcome);
  const days = useStore((s) => s.days);
  const [outcome, setO] = useState<Outcome | undefined>(today?.outcome ?? preset);
  const [reason, setReason] = useState<MissReason | undefined>(today?.missReason);
  const [saved, setSaved] = useState(false);

  if (!today) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Headline>No spin today.</Headline>
        <Gap h={12} />
        <T style={{ color: colors.secondary }}>Check in and spin first; the review closes the day.</T>
        <Gap h={24} />
        <Button title="Close" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (saved && outcome) {
    const streak = currentStreak(days);
    return (
      <Screen scroll={false} edges={['top', 'bottom']} footer={<Button title="Done" onPress={() => router.back()} />}>
        <Animated.View entering={FadeInDown.duration(500)} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <View style={s.flame}>
            <Flame size={36} color={streak ? colors.ink : colors.secondary} strokeWidth={1.75} />
          </View>
          <Text style={s.streak}>{streak}</Text>
          <T v="label">{streak === 1 ? 'day streak' : 'day streak'}</T>
          <Gap h={8} />
          <Headline center>{summary(outcome, streak, reason)}</Headline>
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <Button
          title="Close the day"
          disabled={!outcome}
          onPress={() => {
            if (!outcome) return;
            setOutcome(outcome, reason);
            setSaved(true);
          }}
        />
      }
    >
      <View style={{ alignItems: 'flex-end' }}>
        <IconButton icon={X} label="Close" onPress={() => router.back()} />
      </View>
      <Headline>{'How did today *go*?'}</Headline>
      <Gap h={8} />
      <T style={{ color: colors.secondary }}>{task ? task.title : "Today's main task"}</T>
      <Gap h={28} />
      <View style={{ gap: 12 }}>
        {OPTIONS.map((o) => {
          const sel = outcome === o.value;
          const Icon = o.icon;
          return (
            <Pressable
              key={o.value}
              onPress={() => setO(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: sel }}
              style={[s.option, sel && { borderColor: o.color, backgroundColor: colors.white }]}
            >
              <View style={[s.icon, { backgroundColor: sel ? o.color : colors.white }]}>
                <Icon size={22} color={sel ? colors.white : o.color} strokeWidth={2} />
              </View>
              <Text style={s.optionText}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {outcome && outcome !== 'done' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Gap h={28} />
          <SectionLabel>What got in the way? (optional)</SectionLabel>
          <ChipRow options={REASONS} value={reason} onChange={(r) => setReason(r === reason ? undefined : r)} />
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#FAFAFB',
    borderWidth: 1.5,
    borderColor: colors.hairline,
  },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontFamily: fonts.sansSemi, fontSize: 20, color: colors.ink, letterSpacing: -0.4 },
  flame: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  streak: { fontFamily: fonts.display, fontSize: 112, lineHeight: 112, letterSpacing: -6, color: colors.ink },
});
