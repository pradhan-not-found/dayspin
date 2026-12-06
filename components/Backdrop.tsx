import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/**
 * Soft light behind the glass surfaces: three soft grey fields at the top of the
 * screen fading into the white canvas (black and white only). Purely decorative.
 */
export function Backdrop() {
  const { width, height: winH } = useWindowDimensions();
  // Tall enough that every glow fades to nothing before the edge: no hard line.
  const r = Math.max(width, 420) * 0.75;
  const height = Math.max(winH, r * 2);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height, overflow: 'hidden' }]}>
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id="g1" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#0B0B0F" stopOpacity="0.07" />
            <Stop offset="1" stopColor="#0B0B0F" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="g2" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#0B0B0F" stopOpacity="0.05" />
            <Stop offset="1" stopColor="#0B0B0F" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="g3" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#0B0B0F" stopOpacity="0.035" />
            <Stop offset="1" stopColor="#0B0B0F" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={width * 0.05} cy={-r * 0.15} r={r} fill="url(#g1)" />
        <Circle cx={width * 1.0} cy={r * 0.05} r={r * 0.85} fill="url(#g2)" />
        <Circle cx={width * 0.55} cy={Math.min(height * 0.42, 520)} r={r * 0.7} fill="url(#g3)" />
      </Svg>
    </View>
  );
}
