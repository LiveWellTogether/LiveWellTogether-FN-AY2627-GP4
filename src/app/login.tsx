import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { getRememberedEmail, setRememberedEmail, startSession } from '@/lib/session';
import { isValidEmail } from '@/lib/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Fill in the email the user asked us to remember last time.
  useEffect(() => {
    let active = true;
    void getRememberedEmail().then((saved) => {
      if (active && saved) setEmail((current) => current || saved);
    });
    return () => {
      active = false;
    };
  }, []);

  const emailError = submitted && !isValidEmail(email) ? t('login.emailError') : undefined;
  const passwordError = submitted && password.length === 0 ? t('login.passwordError') : undefined;

  async function handleSubmit() {
    setSubmitted(true);
    if (!isValidEmail(email) || password.length === 0) return;
    const cleanEmail = email.trim();
    await setRememberedEmail(remember ? cleanEmail : null);
    await startSession(cleanEmail, keepSignedIn);
    // TODO(api): call POST /api/auth/login and store the tokens before navigating.
    router.replace('/home');
  }

  return (
    <Screen
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      hasTabBar={false}
      showQuickSettings
      showLogo>
      <TextField
        label={t('login.email')}
        value={email}
        onChangeText={setEmail}
        error={emailError}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label={t('login.password')}
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        autoCapitalize="none"
        autoComplete="current-password"
        secureTextEntry
        textContentType="password"
      />

      <SwitchRow label={t('login.remember')} value={remember} onValueChange={setRemember} />
      <SwitchRow
        label={t('login.keepSignedIn')}
        value={keepSignedIn}
        onValueChange={setKeepSignedIn}
      />

      <Button label={t('login.submit')} onPress={() => void handleSubmit()} />
      <TextLink label={t('login.forgot')} onPress={() => router.push('/forgot-password')} />

      <View style={styles.switchPage}>
        <ThemedText center>{t('login.noAccount')}</ThemedText>
        <TextLink label={t('login.toRegister')} onPress={() => router.replace('/register')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  switchPage: {
    alignItems: 'center',
    gap: Spacing.one,
  },
});
