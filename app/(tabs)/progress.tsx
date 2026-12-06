import { AuraBar } from '@/components/Aura';
import { router } from 'expo-router';
import { Flame, LogOut, Repeat, Sun, Trophy } from 'lucide-react-native';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { TimeField } from '@/components/Pickers';
import { Button, Card, Gap, Headline, Screen, SectionLabel, T } from '@/components/ui';
import { requestPermission, supported } from '@/lib/notifications';
import { bestStreak, bestTimeOfDay, categoryRates, currentStreak, lastSevenDays, mostSkipped, type DotState } from '@/lib/stats';
import { useAuth } from '@/store/useAuth';
import { useStore } from '@/store/useStore';
import { categories, colors, fonts, radius } from '@/theme';

const dotColor: Record<DotState, string> = {
  done: colors.success,
  partly: colors.warning,
  missed: colors.missed,
  none: colors.none,
  pending: colors.accent,
};

export default function Progress() {
  const days = useStore((s) => s.days);
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const week = lastSevenDays(days);
  const rates = categoryRates(days, tasks);
  const skipped = mostSkipped(days, tasks);
  const best = bestTimeOfDay(days);
  const user = useAuth((s) => s.user);
  const logOut = useAuth((s) => s.logOut);

  return (
    <Screen tabs>
      <Headline>{'Your *progress*'}</Headline>
      <Gap h={24} />

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card tone="soft" style={{ flex: 1 }}>
          <Flame size={20} color={colors.ink} strokeWidth={1.75} />
          <Text style={s.big}>{currentStreak(days)}</Text>
          <T v="label">Current streak</T>
        </Card>
        <Card tone="soft" style={{ flex: 1 }}>
          <Trophy size={20} color={colors.ink} strokeWidth={1.75} />
          <Text style={s.big}>{bestStreak(days)}</Text>
          <T v="label">Best streak</T>
        </Card>
      </View>

      <Gap h={32} />
      <SectionLabel>This week</SectionLabel>
      <View style={s.week}>
        {week.map((d) => (
          <View key={d.key} style={{ alignItems: 'center', gap: 8 }}>
            <View style={[s.dot, { backgroundColor: dotColor[d.state] }, d.state === 'pending' && s.pending]} />
            <T v="label">{d.label}</T>
          </View>
        ))}
      </View>
      <View style={s.legend}>
        {(['done', 'partly', 'missed', 'none'] as const).map((k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={[s.mini, { backgroundColor: dotColor[k] }]} />
            <T v="label">{{ done: 'Done', partly: 'Partly', missed: 'Missed', none: 'No spin' }[k]}</T>
          </View>
        ))}
      </View>

      <Gap h={32} />
      <SectionLabel>Completion by category</SectionLabel>
      {rates.length ? (
        rates.map((r) => (
          <View key={r.category} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={s.barLabel}>{categories[r.category].short}</Text>
              <T v="label">{Math.round(r.rate * 100)}% · {r.total} {r.total === 1 ? 'day' : 'days'}</T>
            </View>
            <View style={s.track}>
              <View style={[s.fill, { width: `${Math.max(4, r.rate * 100)}%`, overflow: 'hidden' }]}>
                <AuraBar width="100%" height={10} />
              </View>
            </View>
          </View>
        ))
      ) : (
        <T style={{ color: colors.secondary }}>Close a few days with the evening review to see this.</T>
      )}

      <Gap h={24} />
      <SectionLabel>Insights</SectionLabel>
      <View style={{ gap: 12 }}>
        <Card style={s.insight}>
          <Repeat size={20} color={colors.ink} strokeWidth={1.75} />
          <View style={{ flex: 1 }}>
            <T v="label">Most skipped task</T>
            <Text style={s.insightText}>{skipped ? `${skipped.task.title} · ${skipped.count}×` : 'Nothing skipped yet'}</Text>
          </View>
        </Card>
        <Card style={s.insight}>
          <Sun size={20} color={colors.ink} strokeWidth={1.75} />
          <View style={{ flex: 1 }}>
            <T v="label">Best time of day for you</T>
            <Text style={s.insightText}>
              {best ? `${best.slot[0].toUpperCase()}${best.slot.slice(1)} · ${Math.round(best.rate * 100)}% done` : 'Needs a few more days'}
            </Text>
          </View>
        </Card>
      </View>

      <Gap h={40} />
      <Headline>Settings</Headline>
      <Gap h={16} />
      <SectionLabel>Name</SectionLabel>
      <TextInput
        value={settings.name}
        onChangeText={(name) => setSettings({ name })}
        placeholder="Your first name"
        placeholderTextColor={colors.secondary}
        style={s.input}
      />
      <Gap h={20} />
      <SectionLabel>Morning check-in</SectionLabel>
      <TimeField label="Morning check-in" value={settings.morning} onChange={(morning) => setSettings({ morning })} />
      <Gap h={20} />
      <SectionLabel>Evening review</SectionLabel>
      <TimeField label="Evening review" value={settings.evening} onChange={(evening) => setSettings({ evening })} />
      {supported ? (
        <>
          <Gap h={20} />
          <View style={s.switchRow}>
            <T v="bodyMedium">Notifications</T>
            <Switch
              value={settings.notificationsEnabled}
              trackColor={{ true: colors.accent, false: colors.hairline }}
              onValueChange={async (v) => setSettings({ notificationsEnabled: v ? await requestPermission() : false })}
            />
          </View>
        </>
      ) : null}
      <Gap h={32} />
      <SectionLabel>Account</SectionLabel>
      <Card style={{ gap: 4 }}>
        <T v="bodyMedium">{user?.name}</T>
        <T v="label">{user?.email}</T>
      </Card>
      <Gap h={12} />
      <Button
        title="Log out"
        icon={LogOut}
        variant="secondary"
        onPress={async () => {
          await logOut();
          router.replace('/onboarding');
        }}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  big: { fontFamily: fonts.display, fontSize: 64, lineHeight: 66, letterSpacing: -3.5, color: colors.ink, marginTop: 14 },
  week: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#FAFAFB', borderWidth: 1, borderColor: colors.hairline, borderRadius: 24, padding: 20 },
  dot: { width: 28, height: 28, borderRadius: 14 },
  pending: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.accent },
  legend: { flexDirection: 'row', gap: 16, marginTop: 12, flexWrap: 'wrap' },
  mini: { width: 10, height: 10, borderRadius: 5 },
  barLabel: { fontFamily: fonts.sansSemi, fontSize: 15, color: colors.ink },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  insight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  insightText: { fontFamily: fonts.sansSemi, fontSize: 16, color: colors.ink, marginTop: 2 },
  input: { fontFamily: fonts.sansMedium, fontSize: 18, color: colors.ink, backgroundColor: colors.surface, borderRadius: radius.button, paddingHorizontal: 18, height: 56 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.card, padding: 16 },
});
