import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, space } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  /** Wrap content in a ScrollView (listing/detail) or render fixed (detail hero). */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Keystone screen shell: dark canvas, safe-area insets, 20px gutter, and a
 * 720px max content width that centers on tablets.
 */
export function Screen({ children, scroll = false, style }: ScreenProps) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, style]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenGutter,
  },
  scrollContent: {
    // flexGrow lets a short screen (e.g. an empty state) centre its
    // content in the viewport height instead of hugging the top.
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenGutter,
    paddingTop: space[4],
    paddingBottom: space[8],
  },
});
