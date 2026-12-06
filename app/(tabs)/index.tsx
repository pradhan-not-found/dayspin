import { router } from 'expo-router';
import { Flame, Play, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { TaskSheet } from '@/components/TaskSheet';
import { TodayPlan } from '@/components/TodayPlan';
import { Button, CategoryTag, ChipRow, Gap, Headline, MAX_W, Panel, Screen, SectionLabel } from '@/components/ui';
import { Wheel, type WheelHandle, type WheelSegment } from '@/components/Wheel';
import { greeting, longDate } from '@/lib/date';
import { decide } from '@/lib/scoring';
import { currentStreak } from '@/lib/stats';
import type { CheckIn, CheckInEnergy, FreeTime, Mood } from '@/lib/types';
import { buildSegments } from '@/lib/wheel';
import { useStore, useToday } from '@/store/useStore';
import { colors, fonts, PAD, radius } from '@/theme';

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

/** Shown on an empty wheel so it still reads as a wheel. */
const PLACEHOLDER: WheelSegment[] = ['Add', 'your', 'tasks', 'here'].map((label, i) => ({
  key: `ph-${i}`,
  label,
  category: (['study', 'work', 'health', 'creative'] as const)[i],
}));

export default function Home() {
  const name = useStore((s) => s.settings.name);
  const tasks = useStore((s) => s.tasks);
  const days = useStore((s) => s.days);
  const today = useToday();
  const streak = currentStreak(days);

  return (
    <Screen tabs>
      <View style={s.top}>
        <Text style={s.date}>{longDate()}</Text>
        {streak > 0 ? (
          <View style={s.streak}>
            <Flame size={15} color={colors.ink} strokeWidth={1.75} />
            <Text style={s.streakText}>{streak}-day streak</Text>
          </View>
        ) : null}
      </View>
      <Gap h={14} />
      {today ? (
        <>
          <Headline>{`${greeting()}${name ? `, *${name}*` : ''}`}</Headline>
          <Gap h={28} />
          <TodayPlan day={today} tasks={tasks} />
        </>
      ) : (
        <SpinFirst />
      )}
    </Screen>
  );
}

/**
 * The "can't decide" flow, right on Today: the wheel holds your open tasks,
 * add more below it, spin, and start on whatever it lands on.
 */
function SpinFirst() {
  const { width, height } = useWindowDimensions();
  const tasks = useStore((s) => s.tasks);
  const days = useStore((s) => s.days);
  const evening = useStore((s) => s.settings.evening);
  const addTask = useStore((s) => s.addTask);
  const commit = useStore((s) => s.commitDecision);

  const wheel = useRef<WheelHandle>(null);
  const winnerRef = useRef(0);
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'landed'>('ready');
  const [rejected, setRejected] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [tune, setTune] = useState(false);
  const [checkIn, setCheckIn] = useState<CheckIn>({ energy: 'okay', freeTime: 'half', mood: 'focused' });

  const open = tasks.filter((t) => !t.done);
  const history = useMemo(() => Object.values(days), [days]);
  const decision = useMemo(
    () => (open.length ? decide(tasks, checkIn, history, evening.hour * 60 + evening.minute, rejected) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, checkIn, history, evening, rejected, open.length],
  );
  const { segments, winnerIndex } = useMemo(
    () => (decision ? buildSegments(decision) : { segments: PLACEHOLDER, winnerIndex: 0 }),
    [decision],
  );
  winnerRef.current = winnerIndex;

  const panelW = Math.min(width, MAX_W) - PAD * 2;
  const size = Math.min(panelW - 48, height * 0.4, 380);
  const canRespin = rejected.length === 0 && (decision?.ranked.length ?? 0) > 1;

  const spin = () => {
    if (!decision || phase !== 'ready') return;
    setPhase('spinning');
    wheel.current?.spin(winnerIndex);
  };
  const respin = () => {
    if (!decision) return;
    setRejected([decision.winner.task.id]);
    setPhase('ready');
    // New segments render first; spin on the next frame.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase('spinning');
        wheel.current?.spin(winnerRef.current);
      }),
    );
  };
  const accept = (thenFocus: boolean) => {
    if (!decision) return;
    commit(checkIn, decision, { respinUsed: rejected.length > 0, rejected });
    if (thenFocus) router.push('/focus');
  };

  const winner = decision?.winner.task;

  return (
    <View>
      <Headline>{phase === 'landed' ? 'Do this *first*.' : "Can't decide? *Spin it.*"}</Headline>
      <Gap h={20} />

      <Panel style={s.stage} glow={{ x: 0.5, y: 0.42 }}>
        <View style={!decision && { opacity: 0.55 }}>
          <Wheel ref={wheel} segments={segments} size={size} still={!decision} onLand={() => setPhase('landed')} onHubPress={phase === 'ready' ? spin : undefined} />
        </View>
        <View style={s.stageFoot}>
          <Text style={s.stageFootText}>{open.length ? `${open.length} ${open.length === 1 ? 'task' : 'tasks'} on the wheel` : 'Your wheel is empty'}</Text>
          <Text style={s.stageFootText}>Scored, never random</Text>
        </View>
      </Panel>

      <Gap h={16} />
      {phase === 'landed' && winner ? (
        <Animated.View entering={FadeInDown.duration(420)} style={s.result}>
          <Text style={s.resultLabel}>The wheel picked</Text>
          <View style={s.resultRow}>
            <Text style={s.resultTitle} numberOfLines={2}>
              {winner.title}
            </Text>
            <CategoryTag category={winner.category} />
          </View>
          {decision?.reasons?.length ? <Text style={s.resultWhy}>{decision.reasons.slice(0, 2).join(' · ')}</Text> : null}
          <Gap h={16} />
          <Button title="Start now" icon={Play} onPress={() => accept(true)} />
          <Gap h={10} />
          <View style={s.pair}>
            <Button title="See my plan" variant="secondary" style={{ flex: 1 }} onPress={() => accept(false)} />
            {canRespin ? <Button title="Spin again" icon={RotateCcw} variant="secondary" style={{ flex: 1 }} onPress={respin} /> : null}
          </View>
        </Animated.View>
      ) : (
        <View style={s.pair}>
          <Button title="Add task" icon={Plus} variant="secondary" style={{ flex: 1 }} onPress={() => setAdding(true)} />
          <Button
            title={phase === 'spinning' ? 'Spinning…' : 'Spin'}
            disabled={!decision || phase !== 'ready'}
            style={{ flex: 1 }}
            onPress={spin}
          />
        </View>
      )}

      {phase === 'ready' ? (
        <>
          <Gap h={20} />
          <Pressable style={s.tuneHead} onPress={() => setTune((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: tune }}>
            <SlidersHorizontal size={16} color={colors.ink} strokeWidth={1.75} />
            <Text style={s.tuneTitle}>How are you today?</Text>
            <Text style={s.tuneValue}>
              {ENERGY.find((e) => e.value === checkIn.energy)?.label} · {FREE.find((f) => f.value === checkIn.freeTime)?.label} ·{' '}
              {MOOD.find((m) => m.value === checkIn.mood)?.label}
            </Text>
          </Pressable>
          {tune ? (
            <View style={s.tune}>
              <SectionLabel>Energy</SectionLabel>
              <ChipRow options={ENERGY} value={checkIn.energy} onChange={(energy) => setCheckIn((c) => ({ ...c, energy }))} />
              <Gap h={18} />
              <SectionLabel>Free time today</SectionLabel>
              <ChipRow options={FREE} value={checkIn.freeTime} onChange={(freeTime) => setCheckIn((c) => ({ ...c, freeTime }))} />
              <Gap h={18} />
              <SectionLabel>Mood</SectionLabel>
              <ChipRow options={MOOD} value={checkIn.mood} onChange={(mood) => setCheckIn((c) => ({ ...c, mood }))} />
            </View>
          ) : null}
        </>
      ) : null}

      <TaskSheet
        open={adding}
        onClose={() => setAdding(false)}
        onSave={(d) => {
          addTask(d);
          setAdding(false);
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  date: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.secondary, letterSpacing: -0.1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 12, height: 30 },
  streakText: { fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink },

  stage: { alignItems: 'center', justifyContent: 'center', paddingTop: 24, paddingBottom: 48 },
  stageFoot: { position: 'absolute', left: 22, right: 22, bottom: 16, flexDirection: 'row', justifyContent: 'space-between' },
  stageFootText: { fontFamily: fonts.sansSemi, fontSize: 12, color: 'rgba(255,255,255,0.55)' },

  pair: { flexDirection: 'row', gap: 12 },

  result: { padding: 20, borderRadius: 28, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.hairline },
  resultLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.secondary },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 },
  resultTitle: { flexShrink: 1, fontFamily: fonts.display, fontSize: 30, lineHeight: 32, letterSpacing: -1.4, color: colors.ink },
  resultWhy: { fontFamily: fonts.sans, fontSize: 14, color: colors.secondary, marginTop: 8 },

  tuneHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 18, backgroundColor: colors.surface },
  tuneTitle: { fontFamily: fonts.sansSemi, fontSize: 14, color: colors.ink },
  tuneValue: { flex: 1, textAlign: 'right', fontFamily: fonts.sansMedium, fontSize: 13, color: colors.secondary },
  tune: { paddingTop: 18 },
});
