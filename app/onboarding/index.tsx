import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { StepBar } from '@/components/StepBar';
import { Button, Gap, Headline, Screen, T } from '@/components/ui';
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
  const { width } = useWindowDimensions();
  return (
    <Screen
      scroll={false}
      edges={['top', 'bottom']}
      footer={<Button title="Get started" onPress={() => router.push('/onboarding/tasks')} />}
    >
      <StepBar step={1} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Wheel segments={DEMO} size={Math.min(width * 0.72, 340)} still hubLabel="" />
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
