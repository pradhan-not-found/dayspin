import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import type { Category } from '@/lib/types';
import { categories, colors, fonts, PAD, radius, type } from '@/theme';
import Svg, { Circle as SvgCircle, Defs, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Backdrop } from './Backdrop';

/** Content never stretches wider than this on tablets and desktop web. */
export const MAX_W = 620;
/** Space reserved under scroll content for the floating glass tab bar. */
export const TAB_SPACE = 104;

/* ---------- Text ---------- */

type Variant = keyof typeof type;

export function T({ v = 'body', style, ...rest }: TextProps & { v?: Variant }) {
  return <Text {...rest} style={[type[v], style]} />;
}

/**
 * Display headline where one word can be set in italic: pass the text with the emphasized
 * word wrapped in asterisks, e.g. "Your day, *decided*."
 */
export function Headline({ children, size = 'display', style, center }: {
  children: string;
  size?: 'display' | 'displayXL';
  style?: StyleProp<any>;
  center?: boolean;
}) {
  const parts = children.split(/(\*[^*]+\*)/g).filter(Boolean);
  const { width } = useWindowDimensions();
  // Scale display type down on small phones so lines never collide or clip.
  const k = width < 360 ? 0.84 : width < 390 ? 0.93 : 1;
  const base = type[size];
  return (
    <Text
      style={[base, { fontSize: base.fontSize * k, lineHeight: base.lineHeight * k }, center && { textAlign: 'center' }, style]}
      accessibilityRole="header"
    >
      {parts.map((p, i) =>
        p.startsWith('*') ? (
          <Text key={i} style={{ fontFamily: fonts.displayItalic }}>
            {p.slice(1, -1)}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

/* ---------- Layout ---------- */

export function Screen({ children, scroll = true, edges = ['top'], footer, contentStyle, tabs, glow = true }: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** Screen sits above the floating tab bar. */
  tabs?: boolean;
  glow?: boolean;
}) {
  const inner = [s.content, tabs && { paddingBottom: TAB_SPACE }, contentStyle];
  return (
    <SafeAreaView style={s.screen} edges={edges}>
      {glow ? <Backdrop /> : null}
      {scroll ? (
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={inner}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[inner, { flex: 1 }]}>{children}</View>
      )}
      {footer ? (
        <View style={s.footerWrap}>
          <View style={s.footer}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

/** Frosted glass surface: blur + translucent white + a fine light edge. */
/**
 * Surfaces, as on the landing page:
 * - glass: frosted white with a hairline border and a soft, wide shadow
 * - soft: a faint top-to-bottom grey gradient with a hairline border (the step cards)
 * - solid: flat surface grey
 */
export function Card({ children, style, tone = 'glass' }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'glass' | 'soft' | 'solid';
}) {
  if (tone === 'solid') return <View style={[s.card, s.solid, style]}>{children}</View>;
  if (tone === 'soft') {
    return (
      <View style={[s.card, s.soft, style]}>
        <LinearGradient colors={['#FAFAFB', '#F4F4F6']} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    );
  }
  return (
    <View style={[s.card, s.glass, style]}>
      <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.82)' }]} />
      {children}
    </View>
  );
}

/**
 * Dark showcase panel, as behind the phones on the landing page: a lit charcoal radial
 * gradient with a fine dot texture. Use for the moments that matter.
 */
export function Panel({ children, style, glow = { x: 0.5, y: 0.25 } }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  glow?: { x: number; y: number };
}) {
  // Measured so the light is placed in pixels: percentage-based radial gradients
  // stretch with the box and render flat on some platforms.
  const [box, setBox] = useState({ w: 0, h: 0 });
  const r = Math.max(box.w, box.h) * 0.85;
  return (
    <View style={[s.panel, style]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {box.w > 0 ? (
        <Svg width={box.w} height={box.h} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="pnl" cx={box.w * glow.x} cy={box.h * glow.y} r={r} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#3A3A3F" />
              <Stop offset="0.5" stopColor="#141416" />
              <Stop offset="1" stopColor="#000000" />
            </RadialGradient>
            <Pattern id="dots" width={4} height={4} patternUnits="userSpaceOnUse">
              <SvgCircle cx={1} cy={1} r={0.6} fill="#FFFFFF" opacity={0.05} />
            </Pattern>
          </Defs>
          <Rect width={box.w} height={box.h} fill="url(#pnl)" />
          <Rect width={box.w} height={box.h} fill="url(#dots)" />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

/** Small pill label with a dot, like the landing page eyebrow. */
export function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <View style={[s.eyebrow, dark && s.eyebrowDark]}>
      <View style={[s.eyebrowDot, dark && { backgroundColor: colors.white }]} />
      <Text style={[s.eyebrowText, dark && { color: 'rgba(255,255,255,0.7)' }]}>{children}</Text>
    </View>
  );
}

/** Short facts set with a leading dash, as under the landing hero. */
export function Facts({ items, center }: { items: string[]; center?: boolean }) {
  return (
    <View style={[s.facts, center && { justifyContent: 'center' }]}>
      {items.map((t) => (
        <View key={t} style={s.fact}>
          <View style={s.factDash} />
          <Text style={s.factText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

export function Gap({ h = 16 }: { h?: number }) {
  return <View style={{ height: h }} />;
}

/* ---------- Buttons ---------- */

const APressable = Animated.createAnimatedComponent(Pressable);

function useScale() {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return {
    style,
    onPressIn: () => (scale.value = withSpring(0.98, { damping: 20, stiffness: 400 })),
    onPressOut: () => (scale.value = withSpring(1, { damping: 14, stiffness: 300 })),
  };
}

/**
 * Glass control buttons (pill):
 * - primary: dark glass, a lit sheen over the top half and a fine bright edge
 * - secondary: frosted light glass with a top highlight and a soft drop shadow
 * - ghost: text only
 */
export function Button({ title, onPress, variant = 'primary', icon: Icon, disabled, style }: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: LucideIcon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const sc = useScale();
  const fg = variant === 'primary' ? colors.white : colors.ink;
  return (
    <APressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync();
        onPress?.();
      }}
      onPressIn={sc.onPressIn}
      onPressOut={sc.onPressOut}
      style={[s.btn, variant !== 'ghost' && s[`${variant}Shadow`], disabled && { opacity: 0.4 }, sc.style, style]}
    >
      {variant === 'primary' ? (
        <View style={[s.face, s.faceDark]} pointerEvents="none">
          <LinearGradient colors={['#2E2E33', '#121214', '#000000']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0)']}
            locations={[0, 0.5, 0.52]}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.edgeTopDark} />
        </View>
      ) : variant === 'secondary' ? (
        <View style={[s.face, s.faceLight]} pointerEvents="none">
          <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.7)', 'rgba(246,246,248,0.85)']}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.edgeTopLight} />
        </View>
      ) : null}
      {/* Content sits in its own views so it stacks above the glass layers on web */}
      {Icon ? (
        <View>
          <Icon size={20} color={fg} strokeWidth={1.75} />
        </View>
      ) : null}
      <View>
        <Text style={[s.btnText, { color: fg }]}>{title}</Text>
      </View>
    </APressable>
  );
}

export function IconButton({ icon: Icon, onPress, label, color = colors.ink }: {
  icon: LucideIcon;
  onPress: () => void;
  label: string;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: colors.surface }]}
    >
      <Icon size={22} color={color} strokeWidth={1.75} />
    </Pressable>
  );
}

/* ---------- Chips ---------- */

export function Chip({ label, selected, onPress, color = colors.accent, icon: Icon, style }: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  icon?: LucideIcon;
  style?: StyleProp<ViewStyle>;
} & Pick<PressableProps, 'accessibilityLabel'>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        Haptics.selectionAsync();
        onPress?.();
      }}
      style={({ pressed }) => [
        s.chip,
        selected ? { backgroundColor: color, borderColor: color } : null,
        pressed && !selected && { backgroundColor: colors.surface },
        style,
      ]}
    >
      {Icon ? <Icon size={16} color={selected ? colors.white : colors.ink} strokeWidth={1.75} /> : null}
      <Text style={[s.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow<V extends string>({ options, value, onChange, color }: {
  options: { value: V; label: string }[];
  value: V | undefined;
  onChange: (v: V) => void;
  color?: string;
}) {
  return (
    <View style={s.chipRow}>
      {options.map((o) => (
        <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(o.value)} color={color} />
      ))}
    </View>
  );
}

export function CategoryTag({ category, size = 'md', center, inverted }: {
  category: Category;
  size?: 'sm' | 'md';
  center?: boolean;
  /** White pill for use on a dark Panel. */
  inverted?: boolean;
}) {
  const c = categories[category];
  const bg = inverted ? colors.white : c.color;
  const fg = inverted ? colors.ink : c.onColor;
  return (
    <View style={[s.tag, { backgroundColor: bg }, size === 'sm' && { paddingHorizontal: 8, height: 22 }, center && { alignSelf: 'center' }]}>
      <Text style={[s.tagText, { color: fg }, size === 'sm' && { fontSize: 12 }]}>{c.short}</Text>
    </View>
  );
}

export function CategoryDot({ category, size = 10 }: { category: Category; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: categories[category].color }} />;
}

export function SectionLabel({ children, style }: { children: ReactNode; style?: StyleProp<any> }) {
  return <T v="label" style={[{ marginBottom: 12 }, style]}>{children}</T>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  content: { paddingHorizontal: PAD, paddingTop: 16, paddingBottom: 40, width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  footerWrap: { borderTopWidth: 1, borderTopColor: 'rgba(11,11,15,0.04)', backgroundColor: 'rgba(255,255,255,0.92)' },
  footer: { paddingHorizontal: PAD, paddingTop: 12, paddingBottom: 16, width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  card: { borderRadius: 24, padding: 20, overflow: 'hidden' },
  solid: { backgroundColor: colors.surface },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: colors.hairline,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 16 },
  },
  soft: { borderWidth: 1, borderColor: colors.hairline },
  panel: { borderRadius: 32, overflow: 'hidden', backgroundColor: '#0B0B0F' },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  eyebrowDark: { borderColor: 'rgba(255,255,255,0.16)', backgroundColor: 'rgba(255,255,255,0.06)' },
  eyebrowDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.ink },
  eyebrowText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.secondary },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 8 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factDash: { width: 12, height: 1, backgroundColor: colors.ink },
  factText: { fontFamily: fonts.sans, fontSize: 13, color: colors.secondary },
  btn: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  face: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.pill, overflow: 'hidden', borderWidth: 1 },
  faceDark: { borderColor: 'rgba(255,255,255,0.14)' },
  faceLight: { borderColor: 'rgba(11,11,15,0.09)' },
  edgeTopDark: { position: 'absolute', top: 0, left: 24, right: 24, height: 1, backgroundColor: 'rgba(255,255,255,0.5)' },
  edgeTopLight: { position: 'absolute', top: 0, left: 24, right: 24, height: 1, backgroundColor: '#FFFFFF' },
  primaryShadow: {
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  secondaryShadow: {
    shadowColor: '#000000',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  btnText: { fontFamily: fonts.sansSemi, fontSize: 16 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(11,11,15,0.08)',
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.ink },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { alignSelf: 'flex-start', height: 28, paddingHorizontal: 12, borderRadius: radius.pill, justifyContent: 'center' },
  tagText: { fontFamily: fonts.sansSemi, fontSize: 13 },
});
