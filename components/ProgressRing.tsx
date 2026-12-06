import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs } from 'react-native-svg';
import { colors } from '@/theme';
import { AuraStops, useGradientId } from './Aura';

const ACircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({ size, progress, color, stroke = 4 }: {
  size: number;
  progress: number;
  color: string;
  stroke?: number;
}) {
  const id = useGradientId('ring');
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const p = useSharedValue(progress);
  useEffect(() => {
    p.value = withTiming(progress, { duration: 900, easing: Easing.linear });
  }, [progress, p]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - Math.min(1, Math.max(0, p.value))) }));
  return (
    <Svg width={size} height={size}>
      <Defs>
        <AuraStops id={id} />
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.hairline} strokeWidth={stroke} fill="none" />
      <ACircle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color === 'aura' ? `url(#${id})` : color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${len} ${len}`}
        animatedProps={props}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}
