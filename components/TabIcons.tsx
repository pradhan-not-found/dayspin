import Svg, { Defs, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';
import { AuraStops, flowerPath, useGradientId } from './Aura';

type P = { focused: boolean; size?: number };

/** Focused icons fill with the aura gradient; idle ones are quiet grey outlines. */
function useInk(focused: boolean) {
  const id = useGradientId('tab');
  return { id, paint: focused ? `url(#${id})` : colors.secondary };
}

export function TodayIcon({ focused, size = 24 }: P) {
  const { id, paint } = useInk(focused);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <AuraStops id={id} />
      </Defs>
      <Path d={flowerPath(12, 12, 10, 6, 0.16, 96)} fill={focused ? paint : 'none'} stroke={paint} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d={flowerPath(12, 12, 4.2, 6, 0.12, 72)} fill={focused ? '#FFFFFF' : 'none'} stroke={focused ? 'none' : paint} strokeWidth={1.6} />
    </Svg>
  );
}

export function TasksIcon({ focused, size = 24 }: P) {
  const { id, paint } = useInk(focused);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <AuraStops id={id} />
      </Defs>
      <Rect x={3} y={3} width={18} height={18} rx={6} fill={focused ? paint : 'none'} stroke={paint} strokeWidth={1.6} />
      <Path d="M7.5 9.2l1.5 1.5 2.6-2.8M13.6 9.6h3M7.5 15h9" stroke={focused ? '#FFFFFF' : paint} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function ProgressIcon({ focused, size = 24 }: P) {
  const { id, paint } = useInk(focused);
  const bar = (x: number, y: number) => (
    <Rect x={x} y={y} width={4.4} height={21 - y} rx={2.2} fill={focused ? paint : 'none'} stroke={paint} strokeWidth={1.6} />
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <AuraStops id={id} />
      </Defs>
      {bar(3.2, 12)}
      {bar(9.8, 4)}
      {bar(16.4, 8.5)}
    </Svg>
  );
}
