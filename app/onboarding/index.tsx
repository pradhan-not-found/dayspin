import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { StepBar } from '@/components/StepBar';
import { Button, Gap, Headline, Screen, T } from '@/components/ui';
import { useAuth } from '@/store/useAuth';
import { Wheel, type WheelSegment } from '@/components/Wheel';

const DEMO: WheelSegment[] = [
  { key: 'a', label: 'Study', category: 'study' },
  { key: 'b', label: 'Ship it', category: 'work' },
  { key: 'c', label: 'Gym', category: 'health' },
  { key: 'd', label: 'Side project', category: 'creative' },
  { key: 'e', label: 'Life admin', category: 'home' },
  { key: 'f', label: 'Read', category: 'study' },
];

export default function Welcome() {
  const { width, height } = useWindowDimensions();
  const signedIn = useAuth((s) => !!s.user);
  return (
    <Screen
      scroll={false}
      edges={['top', 'bottom']}
      footer={
        <View style={{ gap: 4 }}>
          <Button
            title="Get started"
            onPress={() => router.push(signedIn ? '/onboarding/tasks' : { pathname: '/onboarding/account', params: { mode: 'signup' } })}
          />
          {!signedIn ? (
            <Button
              title="I already have an account"
              variant="ghost"
              onPress={() => router.push({ pathname: '/onboarding/account', params: { mode: 'login' } })}
            />
          ) : null}
        </View>
      }
    >
      <StepBar step={1} total={4} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Wheel segments={DEMO} size={Math.min(width * 0.72, height * 0.38, 360)} still hubLabel="" />
      </View>
      <Headline size="displayXL">{'Stop deciding.\nStart *doing*.'}</Headline>
      <Gap h={12} />
      <T v="body" style={{ color: '#6B6B76' }}>
        A 20-second check-in each morning. One smart pick for your day, with the reasons behind it.
      </T>
      <Gap h={8} />
    </Screen>
  );
}
