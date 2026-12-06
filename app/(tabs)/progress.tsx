import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowDownToLine, Check, ChevronRight, LogOut, RefreshCw, RotateCw } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { AURA, AuraBar } from '@/components/Aura';
import { TimeField } from '@/components/Pickers';
import { Gap, Headline, Screen, SectionLabel } from '@/components/ui';
import { WeekChart } from '@/components/WeekChart';
import { requestPermission, supported } from '@/lib/notifications';
import { bestStreak, bestTimeOfDay, categoryRates, currentStreak, lastSevenDays, mostSkipped } from '@/lib/stats';
import { applyUpdate, checkAndDownload, currentVersionLabel, useUpdater, type UpdateStatus } from '@/lib/updates';
import { useAuth } from '@/store/useAuth';
import { useStore } from '@/store/useStore';
import { categories, colors, fonts } from '@/theme';

export default function Progress() {
  const days = useStore((s) => s.days);
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const user = useAuth((s) => s.user);
  const logOut = useAuth((s) => s.logOut);

  const week = lastSevenDays(days);
  const rates = categoryRates(days, tasks);
  const skipped = mostSkipped(days, tasks);
  const best = bestTimeOfDay(days);
  const streak = currentStreak(days);
  const record = bestStreak(days);

  return (
    <Screen tabs>
      <Text style={s.kicker}>This week</Text>
      <Headline>{'Your *progress*'}</Headline>
      <Gap h={24} />

      {/* Streaks */}
      <View style={s.pair}>
        <View style={[s.stat, s.statMain]}>
          <LinearGradient colors={[...AURA]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['rgba(255,255,255,0.32)', 'rgba(255,255,255,0)']} locations={[0, 0.6]} style={StyleSheet.absoluteFill} />
          <Text style={s.statNum}>{streak}</Text>
          <Text style={s.statLabel}>day streak</Text>
        </View>
        <View style={s.stat}>
          <Text style={[s.statNum, { color: colors.ink }]}>{record}</Text>
          <Text style={[s.statLabel, { color: colors.secondary }]}>best streak</Text>
        </View>
      </View>

      <Gap h={16} />
      <WeekChart days={week} />

      <Gap h={32} />
      <SectionLabel>Completion by category</SectionLabel>
      <Group>
        {rates.length ? (
          rates.map((r, i) => (
            <View key={r.category} style={[s.meter, i > 0 && s.divider]}>
              <View style={s.meterHead}>
                <Text style={s.rowTitle}>{categories[r.category].short}</Text>
                <Text style={s.rowValue}>{Math.round(r.rate * 100)}%</Text>
              </View>
              <View style={s.track}>
                <View style={[s.fill, { width: `${Math.max(4, r.rate * 100)}%` }]}>
                  <AuraBar width="100%" height={6} />
                </View>
              </View>
              <Text style={s.rowSub}>
                {r.total} {r.total === 1 ? 'day' : 'days'} closed
              </Text>
            </View>
          ))
        ) : (
          <Text style={[s.rowSub, { padding: 18 }]}>Close a few days with the evening review to see this.</Text>
        )}
      </Group>

      <Gap h={32} />
      <SectionLabel>Insights</SectionLabel>
      <Group>
        <Row title="Most skipped" value={skipped ? `${skipped.task.title} · ${skipped.count}×` : 'Nothing yet'} />
        <Row
          divider
          title="Best time of day"
          value={best ? `${best.slot[0].toUpperCase()}${best.slot.slice(1)} · ${Math.round(best.rate * 100)}%` : 'A few more days'}
        />
      </Group>

      <Gap h={40} />
      <Headline>Settings</Headline>
      <Gap h={20} />
      <SectionLabel>Profile</SectionLabel>
      <Group>
        <View style={s.row}>
          <Text style={s.rowTitle}>Name</Text>
          <TextInput
            value={settings.name}
            onChangeText={(name) => setSettings({ name })}
            placeholder="Your first name"
            placeholderTextColor={colors.secondary}
            style={s.inlineInput}
          />
        </View>
      </Group>

      <Gap h={24} />
      <SectionLabel>Schedule</SectionLabel>
      <Group>
        <View style={s.block}>
          <Text style={s.rowTitle}>Morning check-in</Text>
          <Gap h={10} />
          <TimeField label="Morning check-in" value={settings.morning} onChange={(morning) => setSettings({ morning })} />
        </View>
        <View style={[s.block, s.divider]}>
          <Text style={s.rowTitle}>Evening review</Text>
          <Gap h={10} />
          <TimeField label="Evening review" value={settings.evening} onChange={(evening) => setSettings({ evening })} />
        </View>
        {supported ? (
          <View style={[s.row, s.divider]}>
            <Text style={s.rowTitle}>Notifications</Text>
            <Switch
              value={settings.notificationsEnabled}
              trackColor={{ true: colors.accent, false: colors.hairline }}
              thumbColor={colors.white}
              onValueChange={async (v) => setSettings({ notificationsEnabled: v ? await requestPermission() : false })}
            />
          </View>
        ) : null}
      </Group>

      <Gap h={24} />
      <SectionLabel>App</SectionLabel>
      <Group>
        <UpdateRow />
      </Group>

      <Gap h={24} />
      <SectionLabel>Account</SectionLabel>
      <Group>
        <View style={s.account}>
          <View style={s.avatar}>
            <LinearGradient colors={[...AURA]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <Text style={s.avatarText}>{(user?.name || '?').slice(0, 1).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.rowTitle} numberOfLines={1}>
              {user?.name}
            </Text>
            <Text style={s.rowSub} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [s.row, s.divider, pressed && s.pressed]}
          onPress={async () => {
            await logOut();
            router.replace('/onboarding');
          }}
        >
          <View style={s.rowLead}>
            <LogOut size={18} color={colors.ink} strokeWidth={1.75} />
            <Text style={s.rowTitle}>Log out</Text>
          </View>
          <ChevronRight size={18} color={colors.secondary} strokeWidth={1.75} />
        </Pressable>
      </Group>
      <Gap h={16} />
      <Text style={s.footnote}>Your data stays on this device.</Text>
    </Screen>
  );
}

/** A grouped list card with hairline rows. */
function Group({ children }: { children: ReactNode }) {
  return <View style={s.group}>{children}</View>;
}

function Row({ title, value, divider }: { title: string; value: string; divider?: boolean }) {
  return (
    <View style={[s.row, divider && s.divider]}>
      <Text style={s.rowTitle}>{title}</Text>
      <Text style={s.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const updateCopy: Record<UpdateStatus, string> = {
  idle: 'Check for the latest version',
  checking: 'Checking…',
  downloading: 'Downloading in the background…',
  ready: 'Update downloaded. Restart to finish.',
  current: "You're on the latest version",
  error: "Couldn't reach the update server",
  unavailable: 'Updates install in release builds',
};

/** Software update: checks and downloads in the background, then restarts into the new version. */
function UpdateRow() {
  const status = useUpdater((s) => s.status);
  const busy = status === 'checking' || status === 'downloading';
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const ready = status === 'ready';

  return (
    <View style={s.update}>
      <View style={[s.updIcon, ready && { backgroundColor: colors.ink }]}>
        {busy ? (
          <ActivityIndicator size="small" color={colors.ink} />
        ) : ready ? (
          <ArrowDownToLine size={18} color={colors.white} strokeWidth={2} />
        ) : status === 'current' ? (
          <Check size={18} color={colors.ink} strokeWidth={2} />
        ) : (
          <RefreshCw size={18} color={colors.ink} strokeWidth={1.75} />
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.rowTitle}>Software update</Text>
        <Text style={s.rowSub}>{updateCopy[status]}</Text>
        <Text style={s.version}>{currentVersionLabel(version)}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={busy || status === 'unavailable'}
        onPress={() => (ready ? applyUpdate() : checkAndDownload())}
        style={({ pressed }) => [s.pill, ready && s.pillDark, (busy || status === 'unavailable') && { opacity: 0.4 }, pressed && s.pressed]}
      >
        {ready ? <RotateCw size={14} color={colors.white} strokeWidth={2} /> : null}
        <Text style={[s.pillText, ready && { color: colors.white }]}>{ready ? 'Restart' : 'Check'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.secondary, marginBottom: 6 },
  pair: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, borderRadius: 28, padding: 20, paddingTop: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.hairline, overflow: 'hidden', minHeight: 132, justifyContent: 'flex-end' },
  statMain: { borderColor: 'transparent' },
  statNum: { fontFamily: fonts.display, fontSize: 64, lineHeight: 64, letterSpacing: -3.5, color: colors.ink },
  statLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: 'rgba(11,11,15,0.7)', marginTop: 4 },

  group: { borderRadius: 24, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.hairline, overflow: 'hidden' },
  row: { minHeight: 56, paddingHorizontal: 18, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  rowLead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  block: { padding: 18 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(11,11,15,0.1)' },
  pressed: { backgroundColor: colors.surface },
  rowTitle: { fontFamily: fonts.sansSemi, fontSize: 15, color: colors.ink },
  rowValue: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.secondary, flexShrink: 1, textAlign: 'right' },
  rowSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.secondary, marginTop: 2 },
  inlineInput: { flex: 1, textAlign: 'right', fontFamily: fonts.sansMedium, fontSize: 15, color: colors.ink, paddingVertical: 4 },

  meter: { padding: 18 },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, overflow: 'hidden' },

  update: { padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  updIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  version: { fontFamily: fonts.sans, fontSize: 12, color: '#A3A3AD', marginTop: 4 },
  pill: { height: 36, paddingHorizontal: 16, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.white, borderWidth: 1, borderColor: 'rgba(11,11,15,0.12)' },
  pillDark: { backgroundColor: colors.ink, borderColor: colors.ink },
  pillText: { fontFamily: fonts.sansSemi, fontSize: 14, color: colors.ink },

  account: { padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.sansSemi, fontSize: 18, color: colors.ink },
  footnote: { fontFamily: fonts.sans, fontSize: 12, color: '#A3A3AD', textAlign: 'center' },
});
