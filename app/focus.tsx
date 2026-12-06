import { router } from 'expo-router';
import { Check, Pause, Play, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressRing } from '@/components/ProgressRing';
import { Button, IconButton, T } from '@/components/ui';
import { useStore, useTask, useToday } from '@/store/useStore';
import { categories, colors, fonts, PAD } from '@/theme';

export default function Focus() {
  const { width } = useWindowDimensions();
  const today = useToday();
  const task = useTask(today?.mainTaskId);
  const markMainDone = useStore((s) => s.markMainDone);
  const total = (today?.plan.find((p) => p.kind === 'main')?.minutes ?? 60) * 60;

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const started = Date.now() - elapsed * 1000;
    const id = setInterval(() => setElapsed(Math.min(total, Math.floor((Date.now() - started) / 1000))), 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, total]);

  useEffect(() => {
    if (elapsed >= total) setRunning(false);
  }, [elapsed, total]);

  if (!task) {
    router.back();
    return null;
  }
  const left = total - elapsed;
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const sec = left % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const clock = h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  const color = categories[task.category].color;
  const ring = Math.min(width - PAD * 2, 340);

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={s.header}>
        <T v="label">Focus</T>
        <IconButton icon={X} label="Leave focus" onPress={() => router.back()} />
      </View>
      <View style={s.center}>
        <Text style={s.task} numberOfLines={2}>{task.title}</Text>
        <View style={{ width: ring, height: ring, alignItems: 'center', justifyContent: 'center', marginTop: 32 }}>
          <View style={StyleSheet.absoluteFill}>
            <ProgressRing size={ring} progress={elapsed / total} color={color} stroke={3} />
          </View>
          <Text style={[s.clock, { fontSize: h ? 64 : 84 }]} accessibilityRole="timer">{clock}</Text>
          <T v="label">{running ? 'In focus' : left === 0 ? 'Time is up' : 'Paused'}</T>
        </View>
      </View>
      <View style={s.actions}>
        <Button
          title={running ? 'Pause' : 'Resume'}
          icon={running ? Pause : Play}
          variant="secondary"
          style={{ flex: 1 }}
          disabled={left === 0}
          onPress={() => setRunning((r) => !r)}
        />
        <Button
          title="Done"
          icon={Check}
          style={{ flex: 1 }}
          onPress={() => {
            markMainDone();
            router.back();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: PAD },
  task: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -1, color: colors.ink, textAlign: 'center' },
  clock: { fontFamily: fonts.sansSemi, color: colors.ink, fontVariant: ['tabular-nums'], letterSpacing: -2 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: PAD, paddingBottom: 16 },
});
