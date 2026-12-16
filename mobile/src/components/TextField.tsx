import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Icon } from '@/components/Icon';
import { colors, radii, space } from '@/theme';
import { fontFamilies, textStyles } from '@/theme/typography';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  secureToggle?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Keystone labelled input: surface fill, strong border, laterite focus ring,
 * danger border + message when invalid. Matches the search field treatment.
 */
export function TextField({
  label,
  error,
  hint,
  secureToggle = false,
  secureTextEntry,
  style,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureToggle ? true : secureTextEntry === true);
  const isSecure = secureToggle ? hidden : secureTextEntry;

  return (
    <View style={[styles.wrap, style]}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          focused ? styles.fieldFocused : null,
          error ? styles.fieldError : null,
          rest.multiline ? styles.fieldMultiline : null,
        ]}
      >
        <TextInput
          {...rest}
          secureTextEntry={isSecure}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            rest.onBlur?.(event);
          }}
          placeholderTextColor={colors.inkTertiary}
          accessibilityLabel={label}
          style={[styles.input, rest.multiline ? styles.inputMultiline : null]}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            style={styles.eye}
          >
            <Icon
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={focused ? colors.accentText : colors.inkSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space[2],
  },
  label: {
    ...textStyles.label,
    color: colors.inkSecondary,
  },
  field: {
    // 48px to match the primary buttons; the search field sits at 44px.
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: space[3],
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldFocused: {
    borderColor: colors.accent,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  fieldMultiline: {
    alignItems: 'flex-start',
    paddingVertical: space[3],
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    paddingVertical: 0,
  },
  inputMultiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  eye: {
    paddingLeft: space[2],
  },
  hint: {
    ...textStyles.caption,
    color: colors.inkTertiary,
  },
  error: {
    ...textStyles.caption,
    color: colors.danger,
  },
});
