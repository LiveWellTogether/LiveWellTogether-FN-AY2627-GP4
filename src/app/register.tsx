import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthButton, AuthDivider } from '@/components/auth-button';
import { AuthField } from '@/components/auth-field';
import { AuthFormPanel, AuthLayout } from '@/components/auth-layout';
import { DashText } from '@/components/dash-text';
import { LegalModal } from '@/components/legal-modal';
import { PasswordRules } from '@/components/password-rules';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import type { LegalKind } from '@/content/legal';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { authErrorKey, googleSignInAvailable, signInWithGoogle, signUpWithEmail } from '@/lib/auth';
import { useAfterSignIn } from '@/lib/use-after-sign-in';
import { isStrongPassword, isValidEmail } from '@/lib/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showConsentDetails, setShowConsentDetails] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [legalKind, setLegalKind] = useState<LegalKind | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const afterSignIn = useAfterSignIn();

  const emailError = submitted && !isValidEmail(email) ? t('register.emailError') : undefined;
  const passwordError =
    submitted && !isStrongPassword(password) ? t('register.passwordError') : undefined;
  const confirmError =
    submitted && confirm !== password ? t('register.mismatch') : undefined;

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
      isValidEmail(email) && isStrongPassword(password) && confirm === password;
    if (!valid) return;
    await run(() => signUpWithEmail(email, password));
  }

  // The agreement notice applies when the user continues with Google.
  async function handleGoogle() {
    await run(() => signInWithGoogle());
  }

  return (
    <AuthLayout title={t('register.title')} subtitle={t('register.formIntro')}>
      <AuthFormPanel>
      <AuthField
        label={t('register.email')}
        value={email}
        onChangeText={setEmail}
        error={emailError}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <AuthField
        label={t('register.password')}
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        autoCapitalize="none"
        autoComplete="new-password"
        secureTextEntry
        textContentType="newPassword"
        onFocus={() => setShowRules(true)}
      />
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: showRules || !!passwordError }} onPress={() => setShowRules((value) => !value)} style={styles.rulesToggle}>
        <ThemedText type="small" themeColor="accent">{t('register.passwordGuide')} {showRules ? '−' : '+'}</ThemedText>
      </Pressable>
      {showRules || passwordError ? <PasswordRules password={password} /> : null}
      <AuthField
        label={t('register.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        error={confirmError}
        autoCapitalize="none"
        autoComplete="new-password"
        secureTextEntry
        textContentType="newPassword"
      />

      </AuthFormPanel>

      {error ? (
        <ThemedText type="small" themeColor="danger" center accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
      <AuthButton testID="register-submit" label={busy ? t('auth.wait') : t('register.submit')} onPress={() => void handleSubmit()} disabled={busy} />
      {googleSignInAvailable ? (
        <><AuthDivider /><AuthButton google label={t('auth.google')} onPress={() => void handleGoogle()} disabled={busy} /></>
      ) : null}

      <View style={styles.agreement}>
      <DashText size={12} color={theme.textSecondary} style={styles.termsNote}>
        {t('register.continuingBefore')}
        <DashText size={12} weight="600" color={theme.accent} accessibilityRole="link" style={styles.link} onPress={() => setLegalKind('terms')}>{t('register.termsLink')}</DashText>
        {t('register.termsMiddle')}
        <DashText size={12} weight="600" color={theme.accent} accessibilityRole="link" style={styles.link} onPress={() => setLegalKind('privacy')}>{t('register.privacyLink')}</DashText>
        {t('register.termsAfter')}
      </DashText>
      <DashText size={12} color={theme.textSecondary} style={styles.termsNote}>
        {t('register.continuingHealthBefore')}
        <DashText size={12} weight="600" color={theme.accent} accessibilityRole="link" style={styles.link} onPress={() => setShowConsentDetails((value) => !value)}>{t('register.healthDataLink')}</DashText>
        {t('register.continuingHealthAfter')}
      </DashText>
      {showConsentDetails ? <DashText size={12} color={theme.textSecondary} style={styles.termsNote}>{t('register.healthConsent')}</DashText> : null}

      </View>

      <View style={styles.switchPage}>
        <ThemedText type="small" themeColor="textSecondary" center>{t('register.haveAccount')}</ThemedText>
        <TextLink compact label={t('register.toLogin')} onPress={() => router.replace('/login')} />
      </View>

      <LegalModal kind={legalKind} onClose={() => setLegalKind(null)} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  link: {
    textDecorationLine: 'underline',
    fontWeight: 700,
  },
  switchPage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
  },
  agreement: { gap: 8, marginTop: 4 },
  termsNote: { textAlign: 'center', paddingHorizontal: 8 },
  rulesToggle: { minHeight: 44, justifyContent: 'center' },
});
