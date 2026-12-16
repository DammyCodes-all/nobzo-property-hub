import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/Button';
import { BackRow } from '@/components/BackRow';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, radii, space } from '@/theme';
import { textStyles } from '@/theme/typography';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const errors: typeof fieldErrors = {};
    if (trimmedName.length < 2) {
      errors.name = 'Enter your name (at least 2 characters).';
    }
    if (!trimmedEmail.includes('@')) {
      errors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      errors.confirm = 'Passwords do not match.';
    }
    setFieldErrors(errors);
    setFormError(null);
    if (errors.name || errors.email || errors.password || errors.confirm) {
      return;
    }

    setSubmitting(true);
    try {
      await signUp({ name: trimmedName, email: trimmedEmail, password });
      router.replace('/');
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
        <Text style={styles.heading}>Create your account</Text>

        <View style={styles.form}>
          <TextField
            label="Name"
            value={name}
            onChangeText={setName}
            error={fieldErrors.name}
            placeholder="Ada Okafor"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email}
            placeholder="ada@example.com"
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
            hint="At least 8 characters."
            placeholder="Choose a password"
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
          />
          <TextField
            label="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={fieldErrors.confirm}
            placeholder="Repeat your password"
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
          {formError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{formError}</Text>
            </View>
          ) : null}
          <Button title="Create account" loading={submitting} onPress={() => void submit()} />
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
});
