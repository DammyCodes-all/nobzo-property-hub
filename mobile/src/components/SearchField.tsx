import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, radii } from '@/theme';
import { fontFamilies } from '@/theme/typography';

export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

export function SearchField({
  value,
  onChangeText,
  onClear,
  placeholder = 'Lekki, Ikoyi, Abuja',
  accessibilityLabel = 'Search properties',
}: SearchFieldProps) {
  const [focused, setFocused] = useState(false);
  const clear = onClear ?? (() => onChangeText(''));

  return (
    <View style={[styles.container, focused ? styles.containerFocused : null]}>
      <Feather name="search" size={18} color={colors.inkTertiary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
          <Feather name="x" size={18} color={colors.inkSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
