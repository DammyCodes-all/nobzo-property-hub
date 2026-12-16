import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, space } from '@/theme';
import { textStyles } from '@/theme/typography';
import { Button } from './Button';
import { Icon } from './Icon';

export interface EmptyStateProps {
  /** True when a search/filter is active (shows the reset action). */
  filtered: boolean;
  onClearFilters?: () => void;
}

export function EmptyState({ filtered, onClearFilters }: EmptyStateProps) {
  return (
    <View style={[styles.panel, styles.panelEmpty]}>
      <Icon name="home" size={32} color={colors.inkTertiary} style={styles.icon} />
      <Text style={styles.heading}>
        {filtered ? 'No properties match your filters' : 'No homes listed yet'}
      </Text>
      <Text style={styles.body}>
        {filtered
          ? 'Try a different location, or clear the filters to see everything available.'
          : 'Available homes will appear here as soon as they are listed.'}
      </Text>
      {filtered && onClearFilters ? (
        <View style={styles.action}>
          <Button title="Clear filters" onPress={onClearFilters} />
        </View>
      ) : null}
    </View>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  actionLabel?: string;
}

export function ErrorState({ title, message, onRetry, actionLabel }: ErrorStateProps) {
  return (
    <View style={styles.panel}>
      <Icon name="alert" size={32} color={colors.danger} style={styles.icon} />
      <Text style={styles.heading}>{title ?? 'We couldn’t load properties'}</Text>
      <Text style={styles.body}>{message}</Text>
      {onRetry ? (
        <View style={styles.action}>
          <Button title={actionLabel ?? 'Try again'} onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: space[6],
    minHeight: 240,
    // Centred on mobile: icon, text, and action all sit on the centre axis.
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelEmpty: {
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  icon: {
    marginBottom: space[5],
  },
  heading: {
    ...textStyles.title,
    fontSize: 20,
    lineHeight: 25,
    color: colors.ink,
    textAlign: 'center',
  },
  body: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
    marginTop: space[2],
    maxWidth: 300,
    textAlign: 'center',
  },
  action: {
    marginTop: space[6],
    alignItems: 'center',
  },
});
