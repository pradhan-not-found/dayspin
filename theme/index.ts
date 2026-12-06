import type { Category } from '@/lib/types';

export const colors = {
  bg: '#FFFFFF',
  surface: '#F6F6F8',
  ink: '#0B0B0F',
  secondary: '#6B6B76',
  hairline: '#ECECF0',
  // Strictly black and white. Outcomes are told apart by tone, not hue.
  accent: '#0B0B0F',
  success: '#0B0B0F',
  warning: '#8A8A93',
  missed: '#C4C4CB',
  none: '#ECECF0',
  white: '#FFFFFF',
} as const;

export const categories: Record<Category, { label: string; short: string; color: string; onColor: string }> = {
  // Monochrome: five steps from ink to light grey.
  study: { label: 'Study / Learning', short: 'Study', color: '#0B0B0F', onColor: '#FFFFFF' },
  work: { label: 'Work / Career', short: 'Work', color: '#3A3A40', onColor: '#FFFFFF' },
  health: { label: 'Health / Fitness', short: 'Health', color: '#6B6B76', onColor: '#FFFFFF' },
  creative: { label: 'Creative / Side project', short: 'Creative', color: '#A3A3AD', onColor: '#0B0B0F' },
  home: { label: 'Home / Life admin', short: 'Home', color: '#DCDCE1', onColor: '#0B0B0F' },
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
  displayXL: { fontFamily: fonts.display, fontSize: 44, lineHeight: 44, color: colors.ink, letterSpacing: -2.2 },
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, color: colors.ink, letterSpacing: -1.6 },
  headline: { fontFamily: fonts.sansSemi, fontSize: 20, lineHeight: 26, color: colors.ink, letterSpacing: -0.4 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: colors.ink },
  bodyMedium: { fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 24, color: colors.ink },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, color: colors.secondary },
} as const;

export const space = (n: number) => n * 8;
export const PAD = 24;
export const radius = { card: 20, button: 16, pill: 999 };

/** The single soft shadow allowed in the system (wheel + result card). */
export const softShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.14,
  shadowRadius: 28,
  shadowOffset: { width: 0, height: 14 },
  elevation: 10,
};

/** Monochrome print palette for the wheel face: alternating ink and paper tones. */
export const wheelPalette = [
  { bg: '#121214', fg: '#F5F5F5' }, // ink
  { bg: '#F4F4F2', fg: '#121214' }, // paper
  { bg: '#3A3A3E', fg: '#F5F5F5' }, // graphite
  { bg: '#D8D8DA', fg: '#121214' }, // silver
  { bg: '#232326', fg: '#F5F5F5' }, // charcoal
  { bg: '#E9E9E7', fg: '#121214' }, // bone
  { bg: '#55555A', fg: '#F5F5F5' }, // slate
  { bg: '#C2C2C6', fg: '#121214' }, // pewter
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
