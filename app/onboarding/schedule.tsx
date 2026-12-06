import { router } from 'expo-router';
import { BellRing, CalendarCheck, MoonStar, Sunrise } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { TimeField } from '@/components/Pickers';
import { StepBar } from '@/components/StepBar';
import { Button, Card, Gap, Headline, Screen, SectionLabel, T } from '@/components/ui';
import { requestPermission, supported } from '@/lib/notifications';
import { useStore } from '@/store/useStore';
import { colors, fonts, radius } from '@/theme';

export default function OnboardingSchedule() {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const [askingPermission, setAsking] = useState(false);

  const finish = (notificationsEnabled: boolean) => {
    setSettings({ onboarded: true, notificationsEnabled });
    router.replace('/');
  };

  if (askingPermission) {
    return (
      <Screen
        scroll={false}
        edges={['top', 'bottom']}
        footer={
          <View style={{ gap: 4 }}>
            <Button
              title="Allow notifications"
              icon={BellRing}
              onPress={async () => finish(await requestPermission())}
            />
            <Button title="Not now" variant="ghost" onPress={() => finish(false)} />
          </View>
        }
      >
        <StepBar step={4} total={4} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={s.bell}>
            <BellRing size={32} color={colors.accent} strokeWidth={1.75} />
          </View>
          <Gap h={24} />
          <Headline>{'Let Dayspin\n*follow up*.'}</Headline>
          <Gap h={12} />
          <T style={{ color: colors.secondary }}>
            A few quiet reminders a day, never more. You can turn them off any time.
          </T>
          <Gap h={28} />
          {[
            { icon: Sunrise, text: 'A morning nudge to check in and spin' },
            { icon: CalendarCheck, text: 'A heads-up when your main task starts' },
            { icon: MoonStar, text: 'An evening review to close the day' },
          ].map(({ icon: Icon, text }) => (
            <View key={text} style={s.bullet}>
              <Icon size={20} color={colors.ink} strokeWidth={1.75} />
              <T style={{ flex: 1 }}>{text}</T>
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={<Button title="Continue" onPress={() => (supported ? setAsking(true) : finish(false))} />}
    >
      <StepBar step={4} total={4} />
      <Gap h={32} />
      <Headline>{'When should we\n*check in*?'}</Headline>
      <Gap h={8} />
      <T style={{ color: colors.secondary }}>One quick check-in in the morning, one short review at night.</T>
      <Gap h={28} />

      <SectionLabel>What should we call you?</SectionLabel>
      <TextInput
        value={settings.name}
        onChangeText={(name) => setSettings({ name })}
        placeholder="Your first name"
        placeholderTextColor={colors.secondary}
        style={s.input}
        maxLength={24}
        autoCapitalize="words"
      />
      <Gap h={28} />

      <SectionLabel>Morning check-in</SectionLabel>
      <TimeField label="Morning check-in" value={settings.morning} onChange={(morning) => setSettings({ morning })} />
      <Gap h={24} />
      <SectionLabel>Evening review</SectionLabel>
      <TimeField label="Evening review" value={settings.evening} onChange={(evening) => setSettings({ evening })} />
      <Gap h={24} />
      <Card>
        <T v="label">You can change these any time in Progress → Settings.</T>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  input: {
    fontFamily: fonts.sansMedium,
    fontSize: 18,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    paddingHorizontal: 18,
    height: 56,
  },
  bell: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
});
