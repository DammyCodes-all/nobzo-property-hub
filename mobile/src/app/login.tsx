import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';

import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { BackRow } from '@/components/BackRow';
import { TextField } from '@/components/TextField';
import { colors, radii, space } from '@/theme';
import { textStyles } from '@/theme/typography';

export default function LoginScreen() {
  const { user, isAdmin, isRestoring, signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (isRestoring) {
    return (
      <Screen scroll>
        <BackRow />
        <View style={styles.centered}>
          <Text style={styles.body}>Checking your saved login…</Text>
        </View>
      </Screen>
    );
  }

  if (user) {
    return (
      <Screen scroll>
        <BackRow />
        <View style={styles.centered}>
          <Text style={styles.heading}>Your account</Text>
          <View style={styles.accountCard}>
            <View style={styles.accountTop}>
              <Text style={styles.accountName}>{user.name}</Text>
              <Badge label={isAdmin ? 'Admin' : 'Member'} tone={isAdmin ? 'sale' : 'neutral'} />
            </View>
            <Text style={styles.bodyS}>{user.email}</Text>
          </View>
          {isAdmin ? (
            <Button
              title="New property"
              icon={<Icon name="add" size={18} color={colors.canvas} />}
              onPress={() => router.push('/properties/new')}
              style={styles.action}
            />
          ) : null}
          <Button
            variant="secondary"
            title="Sign out"
            icon={<Icon name="logout" size={18} color={colors.ink} />}
            onPress={() => void signOut()}
            style={styles.action}
          />
        </View>
      </Screen>
    );
  }

  const submit = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    const errors: { email?: string; password?: string } = {};
    if (!trimmedEmail.includes('@')) {
      errors.email = 'Enter a valid email address.';
    }
    if (password.length === 0) {
      errors.password = 'Enter your password.';
    }
    setFieldErrors(errors);
    setFormError(null);
    if (errors.email || errors.password) {
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: trimmedEmail, password });
      goBack();
    } catch (error) {
      if (error instanceof ApiError) {
        const detail = error.details?.join(' ');
        setFormError(detail ? `${error.message} ${detail}` : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <BackRow />
      <View style={styles.centered}>
        <Text style={styles.heading}>Welcome back</Text>

        <View style={styles.form}>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email}
            placeholder="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
            placeholder="Your password"
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
          {formError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{formError}</Text>
            </View>
          ) : null}
          <Button title="Log in" loading={submitting} onPress={() => void submit()} />
        </View>

        <View style={styles.registerRow}>
          <Text style={styles.bodyS}>No account yet?</Text>
          <Pressable
            onPress={() => router.push('/register')}
            accessibilityRole="button"
            accessibilityLabel="Create an account"
            hitSlop={8}
          >
            <Text style={styles.link}>Create one</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: space[6],
  },
  heading: {
    ...textStyles.displayL,
    color: colors.ink,
  },
  body: {
    ...textStyles.body,
    color: colors.inkSecondary,
    marginTop: space[4],
  },
  form: {
    gap: space[4],
    marginTop: space[6],
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.md,
    padding: space[3],
  },
  errorText: {
    ...textStyles.bodyS,
    color: colors.danger,
  },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    marginTop: space[5],
  },
  link: {
    ...textStyles.bodyS,
    color: colors.accentText,
    fontFamily: 'Archivo_600SemiBold',
  },
  accountCard: {
    marginTop: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: space[5],
    gap: space[2],
  },
  accountTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  accountName: {
    ...textStyles.title,
    color: colors.ink,
    flexShrink: 1,
  },
  bodyS: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
  },
  action: {
    marginTop: space[4],
    alignSelf: 'stretch',
  },
});
