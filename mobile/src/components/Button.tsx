import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radii } from '@/theme';
import { textStyles } from '@/theme/typography';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const labelColor: Record<ButtonVariant, string> = {
  primary: colors.canvas,
  secondary: colors.ink,
  ghost: colors.brandText,
  destructive: colors.dangerLabel,
};

const spinnerColor: Record<ButtonVariant, string> = {
  primary: colors.canvas,
  secondary: colors.ink,
  ghost: colors.brandText,
  destructive: colors.dangerLabel,
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  icon,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled === true || loading;

  return (
    <Pressable
      {...rest}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !isDisabled ? styles[`${variant}Pressed`] : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <>
          <ActivityIndicator color={spinnerColor[variant]} size="small" />
          <Text
            accessibilityLabel={`${title}. Working`}
            style={[textStyles.label, { color: labelColor[variant] }]}
          >
            Working…
          </Text>
        </>
      ) : (
        <>
          {icon}
          <Text
            numberOfLines={1}
            style={[
              textStyles.label,
              { color: labelColor[variant] },
              isDisabled ? styles.labelDisabled : null,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primary: { backgroundColor: colors.ink },
  primaryPressed: { backgroundColor: colors.inkPressed },
  secondary: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  secondaryPressed: { borderColor: colors.inkTertiary },
  ghost: { backgroundColor: 'transparent' },
  ghostPressed: { backgroundColor: colors.brandSoft },
  destructive: { backgroundColor: colors.danger },
  destructivePressed: { backgroundColor: colors.dangerPressed },
  disabled: { backgroundColor: colors.surfaceSunken, borderColor: 'transparent' },
  labelDisabled: { color: colors.inkTertiary },
});
