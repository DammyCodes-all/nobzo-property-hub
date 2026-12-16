import { StyleSheet, Text, View } from 'react-native';

import { colors, radii } from '@/theme';
import { textStyles } from '@/theme/typography';

export type BadgeTone = 'available' | 'sale' | 'rent' | 'rented' | 'sold' | 'neutral';

const toneStyles: Record<BadgeTone, { backgroundColor: string; color: string }> = {
  available: { backgroundColor: colors.successSoft, color: colors.success },
  sale: { backgroundColor: colors.accentSoft, color: colors.accentText },
  rent: { backgroundColor: colors.neutralSoft, color: colors.inkSecondary },
  rented: { backgroundColor: colors.infoSoft, color: colors.info },
  sold: { backgroundColor: colors.neutralSoft, color: colors.inkTertiary },
  neutral: { backgroundColor: colors.neutralSoft, color: colors.inkSecondary },
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.badge, toneStyles[tone]]}>
      <Text style={[textStyles.overline, styles.label, { color: toneStyles[tone].color }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  label: {
    letterSpacing: 0.6,
  },
});
