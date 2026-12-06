import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CategoryTag, Eyebrow, Facts, Gap, Headline, IconButton, MAX_W, Panel, T } from '@/components/ui';
import { Wheel, type WheelHandle, type WheelSegment } from '@/components/Wheel';
import { decide } from '@/lib/scoring';
import { buildSegments } from '@/lib/wheel';
import { useStore } from '@/store/useStore';
import { colors, fonts, PAD } from '@/theme';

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
  const panelW = Math.min(width, MAX_W) - PAD * 2;
  const size = Math.min(panelW - 40, height * 0.42, 420);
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
        <Eyebrow>{rejected.length ? 'Second spin' : 'Your spin'}</Eyebrow>
        <IconButton icon={X} label="Close" onPress={() => router.back()} />
      </View>

      <View style={s.column}>
        <Gap h={12} />
        <Headline>{phase === 'landed' ? 'Your day, *decided*.' : 'Ready when *you* are.'}</Headline>
        <Gap h={16} />
        <Panel style={s.stage} glow={{ x: 0.5, y: 0.42 }}>
          <Wheel ref={wheel} segments={segments} size={size} onLand={onLand} onHubPress={phase === 'ready' ? spin : undefined} />
          <View style={s.stageFoot}>
            <Text style={s.stageFootText}>Dayspin</Text>
            <Text style={s.stageFootText}>{segments.length} on the wheel</Text>
          </View>
        </Panel>
      </View>

      <View style={s.bottom}>
        {phase === 'landed' ? (
          <Animated.View entering={FadeInDown.duration(450)} style={{ gap: 12 }}>
            <View style={{ gap: 10, marginBottom: 8 }}>
              <T v="label">Today's main task</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={[s.title, { flexShrink: 1 }]} numberOfLines={2}>{winner.title}</Text>
                <CategoryTag category={winner.category} />
              </View>
            </View>
            <Button title="See my plan" onPress={() => router.dismissTo('/')} />
            {canRespin ? <Button title="Not this one" variant="secondary" onPress={respin} /> : null}
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn} style={{ gap: 12 }}>
            <Button title={phase === 'spinning' ? 'Spinning…' : 'Spin'} disabled={phase !== 'ready'} onPress={spin} />
            <Facts center items={['Scored, never random', 'Tap the hub or the button']} />
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingTop: 8, width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  column: { flex: 1, width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: PAD },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20, minHeight: 280 },
  stageFoot: { position: 'absolute', left: 22, right: 22, bottom: 16, flexDirection: 'row', justifyContent: 'space-between' },
  stageFootText: { fontFamily: fonts.sansSemi, fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  bottom: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: PAD, paddingTop: 20, paddingBottom: 16, minHeight: 150, justifyContent: 'flex-end' },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 34, color: colors.ink, letterSpacing: -1.5 },
});
