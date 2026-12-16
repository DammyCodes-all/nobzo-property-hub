import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { colors, radii, space } from '@/theme';
import { textStyles } from '@/theme/typography';

/**
 * Renders children only for signed-in admins. Signed-out visitors get a
 * login prompt; signed-in members get a short notice. The server also
 * enforces this with 403. This gate is about clear messaging, not security.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user, isAdmin, isRestoring, signOut } = useAuth();

  if (isRestoring) {
    return <Text style={styles.body}>Checking your saved login…</Text>;
  }

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <View style={styles.panel}>
      <Icon name="lock" size={28} color={colors.inkTertiary} />
      <Text style={styles.heading}>
        {user ? 'Unavailable for this account' : 'Log in to continue'}
      </Text>
      {user ? (
        <Text style={styles.body}>You do not have access to this area.</Text>
      ) : null}
      {user ? (
        <Button
          variant="secondary"
          title="Sign out"
          icon={<Icon name="logout" size={18} color={colors.ink} />}
          onPress={() => void signOut()}
          style={styles.action}
        />
      ) : (
        <Button
          title="Log in"
          icon={<Icon name="user" size={18} color={colors.canvas} />}
          onPress={() => router.push('/login')}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    // Centred on the centre axis, same treatment as the state panels.
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: space[6],
    gap: space[3],
    marginTop: space[5],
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
    textAlign: 'center',
  },
  action: {
    marginTop: space[2],
    alignSelf: 'center',
  },
});
