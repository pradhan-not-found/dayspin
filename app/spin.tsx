import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CategoryTag, Gap, Headline, IconButton, T } from '@/components/ui';
import { Wheel, type WheelHandle, type WheelSegment } from '@/components/Wheel';
import { decide, type Decision } from '@/lib/scoring';
import type { Task } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { colors, fonts, PAD } from '@/theme';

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

function buildSegments(d: Decision): { segments: WheelSegment[]; winnerIndex: number } {
  const picked = arrange(d.ranked.slice(0, MAX_SEGMENTS).map((s) => s.task));
  // A wheel needs some segments to feel like one: repeat small lists.
  const filled: Task[] = [...picked];
  while (filled.length < 4) filled.push(...picked);
  const segments = filled.slice(0, Math.max(4, picked.length)).map((t, i) => ({ key: `${t.id}-${i}`, label: t.title, category: t.category }));
  const candidates = segments.map((s, i) => (s.key.startsWith(d.winner.task.id + '-') ? i : -1)).filter((i) => i >= 0);
  return { segments, winnerIndex: candidates[Math.floor(Math.random() * candidates.length)] };
}

export default function Spin() {
  const { width, height } = useWindowDimensions();
  const checkIn = useStore((s) => s.pendingCheckIn);
  const tasks = useStore((s) => s.tasks);
  const days = useStore((s) => s.days);
  const evening = useStore((s) => s.settings.evening);
  const commit = useStore((s) => s.commitDecision);
  const wheel = useRef<WheelHandle>(null);
  const winnerRef = useRef(0);

  const [rejected, setRejected] = useState<string[]>([]);
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'landed'>('ready');
  const history = useMemo(() => Object.values(days), [days]);
  const decision = useMemo(
    () => (checkIn ? decide(tasks, checkIn, history, evening.hour * 60 + evening.minute, rejected) : null),
    [checkIn, tasks, history, evening, rejected],
  );
  const { segments, winnerIndex } = useMemo(
    () => (decision ? buildSegments(decision) : { segments: [], winnerIndex: 0 }),
    [decision],
  );

  if (!checkIn || !decision) {
    return (
      <SafeAreaView style={s.screen}>
        <View style={{ padding: PAD, gap: 16 }}>
          <Headline>Nothing to spin yet.</Headline>
          <T style={{ color: colors.secondary }}>Add a task or two, then check in again.</T>
          <Button title="Back" variant="secondary" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  winnerRef.current = winnerIndex;
  const size = Math.min(width * 0.85, height * 0.46, 440);
  const spin = () => {
    if (phase !== 'ready') return;
    setPhase('spinning');
    wheel.current?.spin(winnerIndex);
  };
  const onLand = () => {
    setPhase('landed');
    commit(checkIn, decision, { respinUsed: rejected.length > 0, rejected });
  };
  const respin = () => {
    setRejected([decision.winner.task.id]);
    setPhase('ready');
    // New segments render first; spin on the next frame.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setPhase('spinning');
      wheel.current?.spin(winnerRef.current);
    }));
  };
  const winner = decision.winner.task;
  const canRespin = rejected.length === 0 && decision.ranked.length > 1;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={s.header}>
        <T v="label">{rejected.length ? 'Second spin' : 'Your spin'}</T>
        <IconButton icon={X} label="Close" onPress={() => router.back()} />
      </View>

      <View style={s.stage}>
        <Headline center>{phase === 'landed' ? 'Your day, *decided*.' : 'Ready when *you* are.'}</Headline>
        <Gap h={20} />
        <Wheel ref={wheel} segments={segments} size={size} onLand={onLand} onHubPress={phase === 'ready' ? spin : undefined} />
      </View>

      <View style={s.bottom}>
        {phase === 'landed' ? (
          <Animated.View entering={FadeInDown.duration(450)} style={{ gap: 12 }}>
            <View style={{ alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <T v="label">Today's main task</T>
              <Text style={s.title} numberOfLines={2}>{winner.title}</Text>
              <CategoryTag category={winner.category} center />
            </View>
            <Button title="See my plan" onPress={() => router.dismissTo('/')} />
            {canRespin ? <Button title="Not this one" variant="secondary" onPress={respin} /> : null}
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn} style={{ gap: 12 }}>
            <Button title={phase === 'spinning' ? 'Spinning…' : 'Spin'} disabled={phase !== 'ready'} onPress={spin} />
            <T v="label" style={{ textAlign: 'center' }}>Tap the hub or the button. The pick is already scored.</T>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingTop: 8 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { paddingHorizontal: PAD, paddingBottom: 16, minHeight: 180, justifyContent: 'flex-end' },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.ink, textAlign: 'center', letterSpacing: -1.2 },
});
