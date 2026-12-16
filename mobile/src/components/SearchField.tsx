import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';

import { colors, radii, space } from '@/theme';
import { fontFamilies } from '@/theme/typography';

export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

/**
 * Always-visible full-width search field for the listing header.
 * Typing filters live (the parent debounces); the clear button only
 * appears once there is text to clear. No pop-open dialog involved.
 */
export function SearchField({
  value,
  onChangeText,
  onClear,
  placeholder = 'Lekki, Ikoyi, Abuja',
  accessibilityLabel = 'Search homes',
}: SearchFieldProps) {
  const [focused, setFocused] = useState(false);
  const clear = onClear ?? (() => onChangeText(''));

  return (
    <View style={[styles.container, focused ? styles.containerFocused : null]}>
      <Icon
        name="search"
        size={18}
        color={focused ? colors.accentText : colors.inkTertiary}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={() => Keyboard.dismiss()}
        placeholder={placeholder}
        placeholderTextColor={colors.inkTertiary}
        accessibilityLabel={accessibilityLabel}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={clear}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={styles.clearButton}
        >
          <Icon name="close" size={18} color={colors.accentText} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  containerFocused: {
    borderColor: colors.accent,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    paddingVertical: 0,
  },
  clearButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
