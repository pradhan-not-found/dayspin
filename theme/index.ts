import type { Category } from '@/lib/types';

export const colors = {
  bg: '#FFFFFF',
  surface: '#F6F6F8',
  ink: '#0B0B0F',
  secondary: '#6B6B76',
  hairline: '#ECECF0',
  accent: '#2B4BFF',
  success: '#00C26E',
  warning: '#FFB800',
  missed: '#FF4D2E',
  none: '#D9D9DF',
  white: '#FFFFFF',
} as const;

export const categories: Record<Category, { label: string; short: string; color: string; onColor: string }> = {
  study: { label: 'Study / Learning', short: 'Study', color: '#2B4BFF', onColor: '#FFFFFF' },
  work: { label: 'Work / Career', short: 'Work', color: '#FF4D2E', onColor: '#FFFFFF' },
  health: { label: 'Health / Fitness', short: 'Health', color: '#00C26E', onColor: '#06210F' },
  creative: { label: 'Creative / Side project', short: 'Creative', color: '#8A3FFC', onColor: '#FFFFFF' },
  home: { label: 'Home / Life admin', short: 'Home', color: '#FFB800', onColor: '#2A1C00' },
};

export const categoryOrder: Category[] = ['study', 'work', 'health', 'creative', 'home'];

export const fonts = {
  /** Instrument Sans only. Headlines are tight SemiBold; the emphasized word is italic. */
  display: 'InstrumentSans_600SemiBold',
  displayItalic: 'InstrumentSans_500Medium_Italic',
  boldItalic: 'InstrumentSans_600SemiBold_Italic',
  sans: 'InstrumentSans_400Regular',
  sansMedium: 'InstrumentSans_500Medium',
  sansSemi: 'InstrumentSans_600SemiBold',
  sansBold: 'InstrumentSans_700Bold',
} as const;

export const type = {
  displayXL: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: colors.ink, letterSpacing: -1.4 },
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.ink, letterSpacing: -1 },
  headline: { fontFamily: fonts.sansSemi, fontSize: 20, lineHeight: 26, color: colors.ink },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: colors.ink },
  bodyMedium: { fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 24, color: colors.ink },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, color: colors.secondary },
} as const;

export const space = (n: number) => n * 8;
export const PAD = 24;
export const radius = { card: 20, button: 16, pill: 999 };

/** The single soft shadow allowed in the system (wheel + result card). */
export const softShadow = {
  shadowColor: '#0B0B0F',
  shadowOpacity: 0.12,
  shadowRadius: 28,
  shadowOffset: { width: 0, height: 14 },
  elevation: 10,
};

/** Studio1 Raffle Picker print palette, used on the wheel face. */
export const wheelPalette = [
  { bg: '#F6A5C8', fg: '#1A1A1A' }, // blush
  { bg: '#93D9B8', fg: '#10301F' }, // mint
  { bg: '#FF5A1F', fg: '#1A0D06' }, // tangerine
  { bg: '#FFB61C', fg: '#2A1C00' }, // marigold
  { bg: '#6C4FA3', fg: '#F4F0E2' }, // violet
  { bg: '#E9E4CF', fg: '#1A1A1A' }, // bone
  { bg: '#1F7A3E', fg: '#F4F0E2' }, // emerald
  { bg: '#161616', fg: '#F4F0E2' }, // ink
];

/** Assigns swatches so no two neighbouring segments match (including wrap-around). */
export function wheelColors(count: number) {
  const P = wheelPalette;
  const out = Array.from({ length: count }, (_, i) => P[i % P.length]);
  if (count > 1 && out[count - 1] === out[0]) {
    out[count - 1] = P[(count + 2) % P.length];
    if (out[count - 1] === out[count - 2]) out[count - 1] = P[(count + 4) % P.length];
  }
  return out;
}
