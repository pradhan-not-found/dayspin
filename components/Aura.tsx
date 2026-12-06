import { useId } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** The one accent in an otherwise monochrome app: a soft citron → stone → sky gradient. */
export const AURA = ['#EEE873', '#ABA9A3', '#7EC7F2'] as const;
export const AURA_LOCATIONS = [0, 0.5, 1] as const;

/** Unique, DOM-safe gradient id (web needs distinct ids per instance). */
export function useGradientId(prefix = 'aura') {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

/** Diagonal gradient stops, top-left citron to bottom-right sky. */
export function AuraStops({ id }: { id: string }) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      {AURA.map((c, i) => (
        <Stop key={c} offset={AURA_LOCATIONS[i]} stopColor={c} />
      ))}
    </LinearGradient>
  );
}

/** Six soft lobes: r(θ) = base + amp·cos(6θ), sampled into a closed path. */
export function flowerPath(cx: number, cy: number, r: number, lobes = 6, amp = 0.14, steps = 144) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const rr = r * (1 - amp + amp * Math.cos(lobes * (a + Math.PI / 2)));
    const x = cx + rr * Math.cos(a);
    const y = cy + rr * Math.sin(a);
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

function circlePath(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
}

/** The Dayspin bloom: a gradient disc with a six-lobed cut-out. */
export function Bloom({ size, style }: { size: number; style?: StyleProp<ViewStyle> }) {
  const id = useGradientId('bloom');
  const c = size / 2;
  return (
    <Svg width={size} height={size} style={style} pointerEvents="none">
      <Defs>
        <AuraStops id={id} />
      </Defs>
      <Path d={`${circlePath(c, c, c)}${flowerPath(c, c, c * 0.8)}`} fill={`url(#${id})`} fillRule="evenodd" />
    </Svg>
  );
}

/** A horizontal gradient bar fill, for meters. */
export function AuraBar({ width, height }: { width: number | `${number}%`; height: number }) {
  const id = useGradientId('bar');
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          {AURA.map((c, i) => (
            <Stop key={c} offset={AURA_LOCATIONS[i]} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height={height} rx={height / 2} fill={`url(#${id})`} />
    </Svg>
  );
}
