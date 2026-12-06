import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { type ReactNode } from 'react';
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
export function Card({ children, style, tone = 'glass' }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'glass' | 'solid';
}) {
  if (tone === 'solid') return <View style={[s.card, s.solid, style]}>{children}</View>;
  return (
    <View style={[s.card, s.glass, style]}>
      <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(255,255,255,0.75)', 'rgba(255,255,255,0.45)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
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
      style={[s.btn, s[variant], variant === 'primary' && s.primaryShadow, disabled && { opacity: 0.4 }, sc.style, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={['#3A3A3F', '#151517', '#000000']}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.4, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius.button }]}
        />
      ) : null}
      {variant === 'primary' ? <View style={s.btnShine} pointerEvents="none" /> : null}
      {/* Wrapped so it stacks above the absolutely positioned gradient on web */}
      {Icon ? (
        <View>
          <Icon size={20} color={fg} strokeWidth={1.75} />
        </View>
      ) : null}
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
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

export function CategoryTag({ category, size = 'md', center }: { category: Category; size?: 'sm' | 'md'; center?: boolean }) {
  const c = categories[category];
  return (
    <View style={[s.tag, { backgroundColor: c.color }, size === 'sm' && { paddingHorizontal: 8, height: 22 }, center && { alignSelf: 'center' }]}>
      <Text style={[s.tagText, { color: c.onColor }, size === 'sm' && { fontSize: 12 }]}>{c.short}</Text>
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
  card: { borderRadius: radius.card, padding: 20, overflow: 'hidden' },
  solid: { backgroundColor: colors.surface },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#000000',
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  primaryShadow: {
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  btnShine: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  btn: {
    height: 56,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: colors.accent, overflow: 'visible' },
  secondary: { backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1, borderColor: colors.hairline },
  ghost: { backgroundColor: 'transparent' },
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
