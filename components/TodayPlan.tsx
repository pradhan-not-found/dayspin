import { router } from 'expo-router';
import { Check, CircleCheck, MoonStar, Play, Sparkles } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { formatMinutes, minutesNow } from '@/lib/date';
import type { DayRecord, Task } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { categories, colors, fonts, radius, softShadow } from '@/theme';
import { Timeline } from './Timeline';
import { Button, CategoryTag, Gap, SectionLabel, T } from './ui';

const outcomeCopy = {
  done: { title: 'Done. Day well spent.', color: colors.success },
  partly: { title: 'Partly done. Progress counts.', color: colors.warning },
  missed: { title: 'Not today. Tomorrow adapts.', color: colors.missed },
};

export function TodayPlan({ day, tasks }: { day: DayRecord; tasks: Task[] }) {
  const moveItem = useStore((s) => s.moveItem);
  const markMainDone = useStore((s) => s.markMainDone);
  const toggleSideDone = useStore((s) => s.toggleSideDone);
  const evening = useStore((s) => s.settings.evening);
  const main = tasks.find((t) => t.id === day.mainTaskId);
  const sides = day.sideTaskIds.map((id) => tasks.find((t) => t.id === id)).filter((t): t is Task => !!t);
  const mainDone = day.outcome === 'done';
  const reviewTime = evening.hour * 60 + evening.minute;
  const reviewDue = !day.outcome && minutesNow() >= reviewTime - 90;

  if (!main) {
    return <T style={{ color: colors.secondary }}>Today's task was deleted. Close the day from the review.</T>;
  }
  const cat = categories[main.category];
  const doneIds = [...day.sideDone, ...(mainDone ? [main.id] : [])];

  return (
    <View>
      {day.outcome ? (
        <Pressable onPress={() => router.push('/review')} style={[s.banner, { borderColor: outcomeCopy[day.outcome].color }]}>
          <CircleCheck size={20} color={outcomeCopy[day.outcome].color} strokeWidth={1.75} />
          <Text style={s.bannerText}>{outcomeCopy[day.outcome].title}</Text>
        </Pressable>
      ) : reviewDue ? (
        <Pressable onPress={() => router.push('/review')} style={[s.banner, { borderColor: colors.accent }]}>
          <MoonStar size={20} color={colors.accent} strokeWidth={1.75} />
          <Text style={s.bannerText}>Ready to close the day? Take the evening review.</Text>
        </Pressable>
      ) : null}

      <Animated.View entering={FadeInDown.duration(500)} style={[s.result, softShadow]}>
        <View style={[s.stripe, { backgroundColor: cat.color }]} />
        <T v="label">Today's main task</T>
        <Gap h={8} />
        <Text style={[s.title, mainDone && { color: colors.secondary }]}>{main.title}</Text>
        <Gap h={14} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <CategoryTag category={main.category} />
          <T v="label">{formatMinutes(day.plan.find((p) => p.kind === 'main')?.minutes ?? 60)} block</T>
        </View>
      </Animated.View>

      <Gap h={16} />
      <View style={s.why}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Sparkles size={18} color={colors.accent} strokeWidth={1.75} />
          <Text style={s.whyTitle}>Why this?</Text>
        </View>
        {day.reasons.map((r) => (
          <View key={r} style={s.reason}>
            <View style={[s.reasonDot, { backgroundColor: cat.color }]} />
            <T style={{ flex: 1 }}>{r}</T>
          </View>
        ))}
      </View>

      {!day.outcome ? (
        <>
          <Gap h={16} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button title="Start now" icon={Play} style={{ flex: 1 }} onPress={() => router.push('/focus')} />
            <Button title="Mark done" icon={Check} variant="secondary" style={{ flex: 1 }} onPress={markMainDone} />
          </View>
        </>
      ) : null}

      {sides.length ? (
        <>
          <Gap h={32} />
          <SectionLabel>Side tasks</SectionLabel>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {sides.map((t) => {
              const done = day.sideDone.includes(t.id);
              return (
                <Pressable key={t.id} onPress={() => toggleSideDone(t.id)} style={s.side} accessibilityState={{ checked: done }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <CategoryTag category={t.category} size="sm" />
                    <View style={[s.check, done && { backgroundColor: colors.success, borderColor: colors.success }]}>
                      {done ? <Check size={12} color={colors.white} strokeWidth={3} /> : null}
                    </View>
                  </View>
                  <Gap h={12} />
                  <Text style={[s.sideTitle, done && { color: colors.secondary, textDecorationLine: 'line-through' }]} numberOfLines={2}>
                    {t.title}
                  </Text>
                  <T v="label">{t.duration}</T>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      <Gap h={32} />
      <SectionLabel>Time plan</SectionLabel>
      <Timeline plan={day.plan} tasks={tasks} doneIds={doneIds} onMove={moveItem} onToggleSide={toggleSideDone} />
    </View>
  );
}

const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  bannerText: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.ink, flex: 1 },
  result: { backgroundColor: colors.white, borderRadius: radius.card, padding: 24, paddingTop: 28, overflow: 'visible' },
  stripe: { position: 'absolute', top: 0, left: 24, width: 40, height: 4, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  title: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: colors.ink, letterSpacing: -1.4 },
  why: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 20 },
  whyTitle: { fontFamily: fonts.sansSemi, fontSize: 17, color: colors.ink },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 5 },
  reasonDot: { width: 6, height: 6, borderRadius: 3 },
  side: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, gap: 2 },
  sideTitle: { fontFamily: fonts.sansSemi, fontSize: 16, lineHeight: 22, color: colors.ink },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
});
