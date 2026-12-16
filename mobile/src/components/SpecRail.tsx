import { StyleSheet, Text, View } from 'react-native';

import { colors, space } from '@/theme';
import { fontFamilies, textStyles } from '@/theme/typography';

export interface SpecItem {
  label: string;
  value: string;
}

export interface SpecRailProps {
  items: SpecItem[];
  /** Smaller values for tight layouts (phone detail sheet). */
  compact?: boolean;
}

/**
 * Keystone spec rail: values measured along a hairline with end ticks.
 * Open layout — no boxes, no table. Items with null data are omitted by
 * the caller, never rendered as "0".
 */
export function SpecRail({ items, compact = false }: SpecRailProps) {
  return (
    <View style={styles.rail}>
      <View style={[styles.tick, styles.tickLeft]} />
      {items.map((item, index) => (
        <View
          key={item.label}
          style={[
            styles.item,
            index > 0 ? styles.itemDivider : null,
            compact ? styles.itemCompact : null,
          ]}
        >
          <Text style={textStyles.overline}>{item.label}</Text>
          <Text
            numberOfLines={1}
            style={[compact ? styles.valueCompact : styles.value, styles.valueBase]}
          >
            {item.value}
          </Text>
        </View>
      ))}
      <View style={[styles.tick, styles.tickRight]} />
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: 'relative',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
    paddingTop: space[3],
    marginTop: space[4],
  },
  tick: {
    position: 'absolute',
    top: -1,
    width: 1,
    height: 8,
    backgroundColor: colors.borderStrong,
  },
  tickLeft: {
    left: 0,
  },
  tickRight: {
    right: 0,
  },
  item: {
    flex: 1,
    minWidth: 0,
    paddingRight: space[3],
  },
  itemCompact: {
    paddingRight: space[2],
  },
  itemDivider: {
    paddingLeft: space[4],
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
  },
  valueBase: {
    fontFamily: fontFamilies.semibold,
    color: colors.ink,
    marginTop: space[1],
    fontVariant: ['tabular-nums'],
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
  },
  valueCompact: {
    fontSize: 17,
    lineHeight: 21,
  },
});
