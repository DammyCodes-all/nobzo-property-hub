// Keystone design tokens — mirror of docs/design-system.md (dark palette).
// React Native receives the same hex values as the web preview.

export const colors = {
  canvas: '#16130F',
  surface: '#201B15',
  surfaceSunken: '#1A1610',
  skeleton: '#2C261C',
  neutralSoft: '#2A251E',

  ink: '#F3EEE3',
  inkSecondary: '#BFB5A3',
  inkTertiary: '#9C927F',
  inkPressed: '#E6DCC3',

  border: '#393227',
  borderStrong: '#554A38',

  brand: '#2C7154',
  brandPressed: '#256B4F',
  brandSoft: '#1E3A2C',
  brandText: '#93D3B0',

  accent: '#E07A52',
  accentSoft: '#3D251B',
  accentText: '#E89B78',

  success: '#6FCB95',
  successSoft: '#173325',
  warning: '#E3B25C',
  warningSoft: '#3A2C14',
  danger: '#F08271',
  dangerSoft: '#3B211C',
  dangerPressed: '#F49B8C',
  dangerLabel: '#22100B',
  info: '#97BEDE',
  infoSoft: '#1C2F47',

  overlay: 'rgba(10, 8, 5, 0.52)',
} as const;

export type ColorToken = keyof typeof colors;

/** 4-based spacing scale (docs/design-system.md). Access as space[4], space[5]… */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/**
 * Elevation is declared once: cards use borders only, floating controls use
 * this shadow only. Never combine the two on one element.
 */
export const shadows = {
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

export const layout = {
  screenGutter: 20,
  cardGap: 20,
  sectionGap: 32,
  contentMaxWidth: 720,
} as const;
