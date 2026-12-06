/**
 * The Dayspin wheel. The look follows Studio1's Raffle Picker: a dark lacquered metal rim
 * studded with silver pegs, a print-style face whose labels run along each wedge from the
 * hub outward, a dot near the rim of every wedge, a dark hub cap and a pearl teardrop
 * pointer with a steel pivot that flicks as each peg passes.
 *
 * Unlike the raffle, the outcome is decided before the spin: `spin(index)` computes the
 * final angle so the wheel decelerates onto that segment.
 */
import * as Haptics from 'expo-haptics';
import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Pattern, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import type { Category } from '@/lib/types';
import { categories, fonts, softShadow, wheelColors } from '@/theme';

export type WheelSegment = { key: string; label: string; category: Category };
export type WheelHandle = { spin: (index: number) => void };

type Props = {
  segments: WheelSegment[];
  size: number;
  onLand?: (index: number) => void;
  onHubPress?: () => void;
  hubLabel?: string;
  /** Show a static wheel (no interaction), e.g. on onboarding. */
  still?: boolean;
  ref?: Ref<WheelHandle>;
};

/* ---- Geometry, in a 1000×1000 viewBox ---- */
const C = 500;
const RIM_OUT = 490;
const RIM_IN = 424;
const FACE_R = 416;
const PEG_RING = 458;
const HUB_R = 104;
const DOT_R = FACE_R * 0.875;
const TAU = Math.PI * 2;

const pt = (a: number, r: number) => [C + r * Math.sin(a), C - r * Math.cos(a)] as const;

function wedge(a0: number, a1: number, r: number) {
  const [x0, y0] = pt(a0, r);
  const [x1, y1] = pt(a1, r);
  return `M${C} ${C} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
}

/* ---- Label layout (approximate metrics; no canvas on native) ---- */
type LabelStyle = { family: string; upper: boolean; cw: number; lh: number; tracking: number };
/** Alternating editorial styles, in the spirit of the raffle face. */
const STYLES: LabelStyle[] = [
  { family: fonts.boldItalic, upper: false, cw: 0.53, lh: 0.95, tracking: -1 },
  { family: fonts.sansBold, upper: true, cw: 0.66, lh: 0.95, tracking: 0.5 },
];

function splits(words: string[]): string[][] {
  const out: string[][] = [[words.join(' ')]];
  for (let i = 1; i < words.length; i++) out.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  return out;
}

function layoutLabel(raw: string, segAngle: number, style: LabelStyle) {
  const text = style.upper ? raw.toUpperCase() : raw;
  const tanH = Math.tan(Math.min(segAngle / 2, Math.PI / 2 - 0.05));
  const rEnd = DOT_R - 34;
  const rIn = HUB_R + 26;
  const fits = (lines: string[], fs: number) => {
    const len = Math.max(...lines.map((l) => l.length)) * style.cw * fs;
    if (rEnd - len < rIn) return false;
    const half = ((lines.length - 1) * fs * style.lh) / 2 + fs * 0.4;
    return half <= Math.min((rEnd - len) * tanH, 400) - 12;
  };
  let best: { lines: string[]; fs: number } | null = null;
  for (const lines of splits(text.split(/\s+/))) {
    let lo = 0, hi = 64;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (fits(lines, mid)) lo = mid;
      else hi = mid;
    }
    if (!best || lo > best.fs * 1.12 || (lines.length < best.lines.length && lo >= best.fs)) best = { lines, fs: lo };
  }
  const MIN = 22;
  if (best && best.fs >= MIN) return { ...best, rEnd };
  // Too long for the wedge even at the minimum size: one line, truncated.
  const maxChars = Math.max(3, Math.floor((rEnd - rIn) / (style.cw * MIN)));
  const cut = text.length > maxChars ? text.slice(0, maxChars - 1).trimEnd() + '…' : text;
  return { lines: [cut], fs: MIN, rEnd };
}

export function Wheel({ segments, size, onLand, onHubPress, hubLabel = 'SPIN', still, ref }: Props) {
  const n = Math.max(segments.length, 1);
  const segAngle = TAU / n;
  const segDeg = 360 / n;
  // Enough pegs to feel like a real wheel, always including every wedge boundary.
  const pegsPerSeg = Math.max(1, Math.ceil(12 / n));
  const pegDeg = segDeg / pegsPerSeg;

  const reduceMotion = useReducedMotion();
  const rotation = useSharedValue(0);
  const pointer = useSharedValue(0);
  const pulse = useSharedValue(0);
  const spinning = useRef(false);
  const lastTick = useRef(0);
  const [landed, setLanded] = useState<number | null>(null);

  // Studio1 Raffle Picker print palette; neighbours never share a swatch.
  const swatches = useMemo(() => wheelColors(n), [n]);
  const fills = swatches.map((w) => w.bg);

  const labels = useMemo(
    () => segments.map((s, i) => ({ ...layoutLabel(s.label, segAngle, STYLES[i % STYLES.length]), style: STYLES[i % STYLES.length] })),
    [segments, segAngle],
  );

  const tick = () => {
    const now = Date.now();
    if (now - lastTick.current < 45 || Platform.OS === 'web') return;
    lastTick.current = now;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const land = (index: number) => {
    spinning.current = false;
    setLanded(index);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    pulse.value = 0;
    pulse.value = withTiming(1, { duration: reduceMotion ? 1 : 1100, easing: Easing.out(Easing.cubic) });
    onLand?.(index);
  };

  useImperativeHandle(ref, () => ({
    spin: (index: number) => {
      if (spinning.current) return;
      spinning.current = true;
      pulse.value = 0;
      const jitter = (Math.random() - 0.5) * segDeg * 0.55; // never exactly centered: feels physical
      const cur = rotation.value;
      const mod = (a: number) => ((a % 360) + 360) % 360;
      const delta = mod(-index * segDeg + jitter - cur);
      const turns = reduceMotion ? 0 : 5;
      rotation.value = withTiming(
        cur + delta + 360 * turns,
        { duration: reduceMotion ? 450 : 3200, easing: Easing.bezier(0.12, 0.7, 0.08, 1) },
        (finished) => {
          if (finished) scheduleOnRN(land, index);
        },
      );
    },
  }));

  // Peg passes under the pointer: flick it and send a haptic tick.
  useAnimatedReaction(
    () => Math.floor((rotation.value + segDeg / 2) / pegDeg),
    (cur, prev) => {
      if (prev === null || cur === prev) return;
      pointer.value = withSequence(
        withTiming(-16, { duration: 30 }),
        withSpring(0, { damping: 7, stiffness: 320, mass: 0.35 }),
      );
      scheduleOnRN(tick);
    },
  );

  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  const pointerStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${pointer.value}deg` }] }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value === 0 ? 0 : 0.55 * (1 - pulse.value),
    transform: [{ scale: 0.98 + 0.14 * pulse.value }],
  }));

  const k = size / 1000;
  const pointerW = size * 0.115;
  const pointerH = pointerW * (112 / 70);
  const top = pointerH * 0.62; // headroom for the pointer above the rim
  const pivot = pointerW / 2; // pivot = steel ball centre, 35/70 of the width from the top

  return (
    <View style={{ width: size, height: size + top }} pointerEvents={still ? 'none' : 'auto'}>
      {/* Landing pulse in the winning swatch */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { top, width: size, height: size, borderRadius: size / 2, borderWidth: 6 * (size / 360) },
          { borderColor: landed !== null && swatches[landed] ? swatches[landed].bg : 'transparent' },
          pulseStyle,
        ]}
      />

      <View style={[{ position: 'absolute', top, width: size, height: size, borderRadius: size / 2 }, softShadow]}>
        {/* 1. Static body: lacquered black rim lit from above, gold trim. Lighting never rotates. */}
        <Svg width={size} height={size} viewBox="0 0 1000 1000" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="rimBody" x1="0.3" y1="0" x2="0.7" y2="1">
              <Stop offset="0" stopColor="#4A4A4F" />
              <Stop offset="0.18" stopColor="#1C1C1F" />
              <Stop offset="0.55" stopColor="#0B0B0C" />
              <Stop offset="0.85" stopColor="#151517" />
              <Stop offset="1" stopColor="#2C2C30" />
            </LinearGradient>
            <LinearGradient id="rimSpec" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
              <Stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.06" />
              <Stop offset="0.75" stopColor="#FFFFFF" stopOpacity="0" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.14" />
            </LinearGradient>
            <LinearGradient id="gold" x1="0.2" y1="0" x2="0.8" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" />
              <Stop offset="0.3" stopColor="#BDBDC2" />
              <Stop offset="0.6" stopColor="#6A6A70" />
              <Stop offset="0.85" stopColor="#E4E4E8" />
              <Stop offset="1" stopColor="#8C8C92" />
            </LinearGradient>
          </Defs>
          <Circle cx={C} cy={C} r={RIM_OUT + 4} fill="url(#rimBody)" />
          {/* outer bevel catches the light at the top, a softer kick at the bottom */}
          <Circle cx={C} cy={C} r={RIM_OUT - 2} fill="none" stroke="url(#rimSpec)" strokeWidth={5} />
          <Circle cx={C} cy={C} r={RIM_OUT + 3} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={2} />
          {/* recessed channel the pegs sit in */}
          <Circle cx={C} cy={C} r={PEG_RING} fill="none" stroke="#060607" strokeWidth={40} />
          <Circle cx={C} cy={C} r={PEG_RING + 20} fill="none" stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={1.5} />
          {/* gold trim and the dark lip the face sits under */}
          <Circle cx={C} cy={C} r={RIM_IN + 12} fill="none" stroke="url(#rimSpec)" strokeOpacity={0.5} strokeWidth={2} />
          <Circle cx={C} cy={C} r={RIM_IN + 3} fill="none" stroke="url(#gold)" strokeWidth={6} />
          <Circle cx={C} cy={C} r={RIM_IN} fill="#050505" />
        </Svg>

        {/* 2. Rotating face, dividers, labels and chrome studs */}
        <Animated.View style={[StyleSheet.absoluteFill, wheelStyle]}>
          <Svg width={size} height={size} viewBox="0 0 1000 1000">
            <Defs>
              <Pattern id="grain" width={40} height={40} patternUnits="userSpaceOnUse">
                {GRAIN.map(([x, y, r, o], i) => (
                  <Circle key={i} cx={x} cy={y} r={r} fill="#000" opacity={o} />
                ))}
              </Pattern>
              {/* Studs are domed and symmetric so they read correctly at any angle */}
              <RadialGradient id="stud" cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.18" stopColor="#F1F1F3" />
                <Stop offset="0.45" stopColor="#A8A8AE" />
                <Stop offset="0.8" stopColor="#5A5A60" />
                <Stop offset="1" stopColor="#25252A" />
              </RadialGradient>
              <RadialGradient id="studShadow" cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0.55" stopColor="#000" stopOpacity="0.7" />
                <Stop offset="1" stopColor="#000" stopOpacity="0" />
              </RadialGradient>
            </Defs>

            {segments.map((s, i) => (
              <Path key={s.key} d={wedge(i * segAngle - segAngle / 2, i * segAngle + segAngle / 2, FACE_R)} fill={fills[i]} />
            ))}
            {n === 1 ? <Circle cx={C} cy={C} r={FACE_R} fill={fills[0]} /> : null}
            <Circle cx={C} cy={C} r={FACE_R} fill="url(#grain)" />

            {/* Embossed dividers: a dark groove with a lit edge */}
            {n > 1
              ? segments.map((s, i) => {
                  const a = i * segAngle + segAngle / 2;
                  const [x0, y0] = pt(a, HUB_R);
                  const [x1, y1] = pt(a, FACE_R);
                  return (
                    <G key={`d-${s.key}`}>
                      <Path d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#000" strokeOpacity={0.28} strokeWidth={4} />
                      <Path d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={1.2} />
                    </G>
                  );
                })
              : null}

            {labels.map((l, i) => {
              const color = swatches[i].fg;
              return (
                <G key={segments[i].key} transform={`rotate(${i * segDeg - 90} ${C} ${C})`}>
                  {l.lines.map((line, j) => (
                    <SvgText
                      key={j}
                      x={C + l.rEnd}
                      y={C + (j - (l.lines.length - 1) / 2) * l.fs * l.style.lh + l.fs * 0.34}
                      fill={color}
                      fontFamily={l.style.family}
                      fontSize={l.fs}
                      letterSpacing={l.style.tracking}
                      textAnchor="end"
                    >
                      {line}
                    </SvgText>
                  ))}
                  <Circle cx={C + DOT_R} cy={C} r={Math.min(9, Math.max(4.5, (DOT_R * segAngle) / 9))} fill={color} opacity={0.9} />
                </G>
              );
            })}

            {Array.from({ length: n * pegsPerSeg }, (_, j) => {
              const a = (j * pegDeg + segDeg / 2) * (Math.PI / 180);
              const [x, y] = pt(a, PEG_RING);
              return (
                <G key={j}>
                  <Circle cx={x} cy={y} r={22} fill="url(#studShadow)" />
                  <Circle cx={x} cy={y} r={14} fill="url(#stud)" />
                  <Circle cx={x} cy={y} r={14} fill="none" stroke="#2A2A2E" strokeOpacity={0.6} strokeWidth={1} />
                </G>
              );
            })}
          </Svg>
        </Animated.View>

        {/* 3. Static light on the face: rim shadow, lacquer sheen, studs' highlights */}
        <Svg width={size} height={size} viewBox="0 0 1000 1000" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <ClipPath id="faceClip">
              <Circle cx={C} cy={C} r={FACE_R} />
            </ClipPath>
            <RadialGradient id="edge" cx="500" cy="500" r={FACE_R} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#000" stopOpacity="0" />
              <Stop offset="0.72" stopColor="#000" stopOpacity="0.03" />
              <Stop offset="0.93" stopColor="#000" stopOpacity="0.16" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.42" />
            </RadialGradient>
            <LinearGradient id="cast" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity="0.4" />
              <Stop offset="0.5" stopColor="#000" stopOpacity="0.08" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.02" />
            </LinearGradient>
            <RadialGradient id="sheen" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.32" />
              <Stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0.08" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={C} cy={C} r={FACE_R} fill="url(#edge)" />
          {/* the rim's lip casts a shadow onto the top of the face */}
          <Circle cx={C} cy={C} r={FACE_R - 9} fill="none" stroke="url(#cast)" strokeWidth={18} />
          <G clipPath="url(#faceClip)">
            <Ellipse cx={380} cy={250} rx={380} ry={210} fill="url(#sheen)" transform="rotate(-24 380 250)" />
          </G>
          {/* Thin highlight where the face meets the gold trim */}
          <Circle cx={C} cy={C} r={FACE_R - 1} fill="none" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={1.5} />
        </Svg>

        {/* 4. Hub: chrome bezel around a domed black lacquer cap */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Spin the wheel"
          onPress={onHubPress}
          disabled={!onHubPress}
          style={[styles.hub, { width: HUB_R * 2.3 * k, height: HUB_R * 2.3 * k, left: (C - HUB_R * 1.15) * k, top: (C - HUB_R * 1.15) * k }]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 258 258" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="hubDrop" cx="0.5" cy="0.53" r="0.5">
                <Stop offset="0.78" stopColor="#000" stopOpacity="0.45" />
                <Stop offset="1" stopColor="#000" stopOpacity="0" />
              </RadialGradient>
              <LinearGradient id="bezel" x1="0.2" y1="0" x2="0.8" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.25" stopColor="#B9B9BF" />
                <Stop offset="0.5" stopColor="#5C5C62" />
                <Stop offset="0.75" stopColor="#D6D6DB" />
                <Stop offset="1" stopColor="#7A7A80" />
              </LinearGradient>
              <RadialGradient id="cap" cx="0.5" cy="0.32" r="0.75">
                <Stop offset="0" stopColor="#3A3A3E" />
                <Stop offset="0.55" stopColor="#141416" />
                <Stop offset="1" stopColor="#050506" />
              </RadialGradient>
              <LinearGradient id="capSpec" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.38" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Circle cx={129} cy={133} r={128} fill="url(#hubDrop)" />
            <Circle cx={129} cy={129} r={112} fill="url(#bezel)" />
            <Circle cx={129} cy={129} r={101} fill="#0A0A0B" />
            <Circle cx={129} cy={129} r={98} fill="url(#cap)" />
            <Circle cx={129} cy={129} r={84} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />
            <Ellipse cx={129} cy={78} rx={66} ry={34} fill="url(#capSpec)" />
          </Svg>
          <Text style={[styles.hubText, { fontSize: Math.max(12, 42 * k) }]}>{hubLabel}</Text>
        </Pressable>
      </View>

      {/* 5. Pointer: pearl teardrop on a steel pivot, with a mount and a cast shadow */}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: size / 2 - pointerW / 2,
            top: top + 86 * k - pointerH,
            width: pointerW,
            height: pointerH,
            transformOrigin: `${pointerW / 2}px ${pivot}px`,
          },
          pointerStyle,
        ]}
      >
        <Svg width={pointerW} height={pointerH} viewBox="0 0 70 112" style={{ overflow: 'visible' }}>
          <Defs>
            <LinearGradient id="pearl" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#D6D6D8" />
              <Stop offset="0.22" stopColor="#FFFFFF" />
              <Stop offset="0.55" stopColor="#F0F0F1" />
              <Stop offset="1" stopColor="#A6A6AA" />
            </LinearGradient>
            <LinearGradient id="pearlShade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity="0" />
              <Stop offset="0.7" stopColor="#000" stopOpacity="0" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.18" />
            </LinearGradient>
            <RadialGradient id="ball" cx="0.38" cy="0.32" r="0.7">
              <Stop offset="0" stopColor="#FFFFFF" />
              <Stop offset="0.3" stopColor="#D5D5D9" />
              <Stop offset="0.7" stopColor="#6E6E74" />
              <Stop offset="1" stopColor="#2A2A2E" />
            </RadialGradient>
          </Defs>
          {/* cast shadow on the wheel below */}
          <Path d={TEAR} fill="#000" opacity={0.28} transform="translate(4 7)" />
          <Path d={TEAR} fill="url(#pearl)" />
          <Path d={TEAR} fill="url(#pearlShade)" />
          <Path d={TEAR} fill="none" stroke="#8A8A8F" strokeWidth={0.9} />
          {/* specular streak down the left flank */}
          <Path d="M14 30 C14 52 22 70 31 92" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          {/* pivot: chrome collar + steel ball */}
          <Circle cx={35} cy={35} r={14.5} fill="#3A3A3F" />
          <Circle cx={35} cy={35} r={13.5} fill="none" stroke="#E6E6EA" strokeWidth={1.4} />
          <Circle cx={35} cy={35} r={11} fill="url(#ball)" />
          <Circle cx={31.5} cy={31} r={2.6} fill="#FFFFFF" opacity={0.9} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const TEAR = 'M35 108 C24 84 6 62 6 35 A29 29 0 1 1 64 35 C64 62 46 84 35 108 Z';

/** Fine paper grain tile, as on the raffle's printed face. */
const GRAIN: [number, number, number, number][] = [
  [3, 5, 1.1, 0.07], [17, 2, 0.8, 0.05], [29, 11, 1.2, 0.06], [8, 19, 0.9, 0.05], [22, 24, 1.1, 0.07], [35, 31, 0.8, 0.05],
  [12, 34, 1, 0.06], [31, 4, 0.7, 0.04], [2, 28, 0.8, 0.05], [26, 17, 0.6, 0.04], [15, 12, 0.7, 0.05], [38, 21, 1, 0.06],
];

const styles = StyleSheet.create({
  hub: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  hubText: { fontFamily: fonts.sansBold, color: '#F5F5F5', letterSpacing: 1.2 },
});
