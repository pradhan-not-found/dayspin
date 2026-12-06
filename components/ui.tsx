import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import { type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
  return (
    <Text style={[type[size], center && { textAlign: 'center' }, style]} accessibilityRole="header">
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

export function Screen({ children, scroll = true, edges = ['top'], footer, contentStyle }: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={s.screen} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[s.content, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[s.content, { flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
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
      style={[s.btn, s[variant], disabled && { opacity: 0.4 }, sc.style, style]}
    >
      {Icon ? <Icon size={20} color={fg} strokeWidth={1.75} /> : null}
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
  content: { paddingHorizontal: PAD, paddingTop: 16, paddingBottom: 40 },
  footer: { paddingHorizontal: PAD, paddingTop: 12, paddingBottom: 16, backgroundColor: colors.bg },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 20 },
  btn: {
    height: 56,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.hairline },
  ghost: { backgroundColor: 'transparent' },
  btnText: { fontFamily: fonts.sansSemi, fontSize: 16 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.white,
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
