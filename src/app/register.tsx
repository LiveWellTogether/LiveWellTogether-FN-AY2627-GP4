import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Switch, View } from 'react-native';

import { Button } from '@/components/button';
import { LegalModal } from '@/components/legal-modal';
import { PasswordRules } from '@/components/password-rules';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import type { LegalKind } from '@/content/legal';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { authErrorKey, googleSignInAvailable, signInWithGoogleWeb, signUpWithEmail } from '@/lib/auth';
import { useAfterSignIn } from '@/lib/use-after-sign-in';
import { isStrongPassword, isValidEmail } from '@/lib/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [healthConsent, setHealthConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [legalKind, setLegalKind] = useState<LegalKind | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const afterSignIn = useAfterSignIn();

  const emailError = submitted && !isValidEmail(email) ? t('register.emailError') : undefined;
  const passwordError =
    submitted && !isStrongPassword(password) ? t('register.passwordError') : undefined;
  const confirmError =
    submitted && confirm !== password ? t('register.mismatch') : undefined;
  // The button stays disabled until both consents are ticked.
  const consentsGiven = agreedToTerms && healthConsent;

  async function run(action: () => Promise<Parameters<typeof afterSignIn>[0]>) {
    setBusy(true);
    setError(undefined);
    try {
      await afterSignIn(await action());
    } catch (e) {
      setError(t(authErrorKey(e)));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    setSubmitted(true);
    const valid =
      isValidEmail(email) && isStrongPassword(password) && confirm === password && consentsGiven;
    if (!valid) return;
    await run(() => signUpWithEmail(email, password));
  }

  // Google sign-in also needs both consents, so the user agrees before any account is created.
  async function handleGoogle() {
    setSubmitted(true);
    if (!consentsGiven) return;
    await run(() => signInWithGoogleWeb());
  }

  return (
    <Screen
      title={t('register.title')}
      subtitle={t('register.subtitle')}
      hasTabBar={false}
      showQuickSettings
      showLogo>
      <TextField
        label={t('register.email')}
        value={email}
        onChangeText={setEmail}
        error={emailError}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label={t('register.password')}
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        autoCapitalize="none"
        autoComplete="new-password"
        secureTextEntry
        textContentType="newPassword"
      />
      <PasswordRules password={password} />
      <TextField
        label={t('register.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        error={confirmError}
        autoCapitalize="none"
        autoComplete="new-password"
        secureTextEntry
        textContentType="newPassword"
      />

      <View style={styles.consentRow}>
        <Switch
          accessibilityLabel={`${t('register.termsLink')} ${t('register.privacyLink')}`}
          value={agreedToTerms}
          onValueChange={setAgreedToTerms}
          trackColor={{ true: theme.accent, false: theme.border }}
        />
        <ThemedText type="small" style={styles.consentText}>
          {t('register.termsBefore')}
          <ThemedText
            type="small"
            themeColor="accent"
            accessibilityRole="link"
            style={styles.link}
            onPress={() => setLegalKind('terms')}>
            {t('register.termsLink')}
          </ThemedText>
          {t('register.termsMiddle')}
          <ThemedText
            type="small"
            themeColor="accent"
            accessibilityRole="link"
            style={styles.link}
            onPress={() => setLegalKind('privacy')}>
            {t('register.privacyLink')}
          </ThemedText>
          {t('register.termsAfter')}
        </ThemedText>
      </View>

      <SwitchRow
        label={t('register.healthConsent')}
        value={healthConsent}
        onValueChange={setHealthConsent}
      />

      {error ? (
        <ThemedText type="small" themeColor="danger" center accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
      <Button label={busy ? t('auth.wait') : t('register.submit')} onPress={() => void handleSubmit()} disabled={!consentsGiven || busy} />
      {googleSignInAvailable ? (
        <Button label={t('auth.google')} variant="secondary" onPress={() => void handleGoogle()} disabled={!consentsGiven || busy} />
      ) : null}

      <View style={styles.switchPage}>
        <ThemedText center>{t('register.haveAccount')}</ThemedText>
        <TextLink label={t('register.toLogin')} onPress={() => router.replace('/login')} />
      </View>

      <LegalModal kind={legalKind} onClose={() => setLegalKind(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  consentText: {
    flex: 1,
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: 700,
  },
  switchPage: {
    alignItems: 'center',
    gap: Spacing.one,
  },
});
