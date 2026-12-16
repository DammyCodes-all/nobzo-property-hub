import type { TextStyle } from 'react-native';

/**
 * Keystone type tokens (docs/design-system.md).
 * RN has no em-based letterSpacing, so tracking is approximated in points.
 * Font family names must match the keys passed to useFonts in src/app/_layout.tsx.
 */
export const fontFamilies = {
  display: 'Gloock_400Regular',
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  semibold: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
} as const;

export const textStyles = {
  displayXL: {
    fontFamily: fontFamilies.display,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.7,
  },
  displayL: {
    fontFamily: fontFamilies.display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  displayM: {
    fontFamily: fontFamilies.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  priceL: {
    fontFamily: fontFamilies.display,
    fontSize: 28,
    lineHeight: 34,
  },
  priceM: {
    fontFamily: fontFamilies.display,
    fontSize: 22,
    lineHeight: 28,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyS: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  /** Spec-rail and badge labels only — never an eyebrow above a heading. */
  overline: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

export type TextStyleToken = keyof typeof textStyles;
