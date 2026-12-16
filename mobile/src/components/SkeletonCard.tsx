import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';

import { colors, radii, space } from '@/theme';

/** Gentle opacity pulse; disabled when the system reduced-motion setting is on. */
function usePulse() {
  // Lazy one-time initialization (the ref-object pattern is flagged by
  // react-hooks/refs in current React Compiler-era rules).
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let cancelled = false;
    let loop: Animated.CompositeAnimation | null = null;

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled || reduceMotion) {
        return;
      }
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.55,
            duration: 700,
            // Web has no native animated module; JS driver there, native elsewhere.
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 700,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      );
      loop.start();
    });

    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [opacity]);

  return opacity;
}

/** Matches PropertyCard geometry so layout does not jump when data arrives. */
export function SkeletonCard() {
  const opacity = usePulse();

  return (
    <View style={styles.card} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.image, { opacity }]} />
      <View style={styles.body}>
        <Animated.View style={[styles.line, styles.priceLine, { opacity }]} />
        <Animated.View style={[styles.line, styles.titleLine, { opacity }]} />
        <Animated.View style={[styles.line, styles.metaLine, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: space[2],
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSunken,
  },
  body: {
    paddingHorizontal: space[2],
    paddingTop: space[3],
    paddingBottom: space[2],
  },
  line: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.skeleton,
  },
  priceLine: {
    width: '46%',
    height: 16,
  },
  titleLine: {
    width: '72%',
    height: 12,
    marginTop: space[2],
  },
  metaLine: {
    width: '58%',
    marginTop: space[2],
  },
});
