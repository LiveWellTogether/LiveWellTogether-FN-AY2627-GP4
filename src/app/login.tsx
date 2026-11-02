import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AuthButton, AuthDivider } from '@/components/auth-button';
import { AuthField } from '@/components/auth-field';
import { AuthFormPanel, AuthLayout } from '@/components/auth-layout';
import { DashText } from '@/components/dash-text';
import { TextLink } from '@/components/text-link';
import { useTheme } from '@/hooks/use-theme';
import { useUiScale } from '@/hooks/use-ui-scale';
import { authErrorKey, googleSignInAvailable, signInWithEmail, signInWithGoogleWeb } from '@/lib/auth';
import { getRememberedEmail, setRememberedEmail } from '@/lib/session';
import { useAfterSignIn } from '@/lib/use-after-sign-in';
import { isValidEmail } from '@/lib/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useTheme();
  const { minTap } = useUiScale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const afterSignIn = useAfterSignIn();

  useEffect(() => {
    let active = true;
    void getRememberedEmail().then((saved) => { if (active && saved) setEmail((current) => current || saved); });
    return () => { active = false; };
  }, []);

  const emailError = submitted && !isValidEmail(email) ? t('login.emailError') : undefined;
  const passwordError = submitted && password.length === 0 ? t('login.passwordError') : undefined;

  async function handleSubmit() {
    setSubmitted(true);
    if (!isValidEmail(email) || password.length === 0 || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const cleanEmail = email.trim();
      await setRememberedEmail(remember ? cleanEmail : null);
      await afterSignIn(await signInWithEmail(cleanEmail, password));
    } catch (e) { setError(t(authErrorKey(e))); }
    finally { setBusy(false); }
  }

  async function handleGoogle() {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try { await afterSignIn(await signInWithGoogleWeb()); }
    catch (e) { setError(t(authErrorKey(e))); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title={t('login.welcome')} subtitle={t('login.formIntro')}>
      <AuthFormPanel>
        <AuthField label={t('login.email')} value={email} onChangeText={setEmail} error={emailError}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
        <AuthField label={t('login.password')} value={password} onChangeText={setPassword} error={passwordError}
          autoCapitalize="none" autoComplete="current-password" secureTextEntry textContentType="password"
          returnKeyType="go" onSubmitEditing={() => void handleSubmit()} />
      </AuthFormPanel>
      <View style={styles.options}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: remember }} onPress={() => setRemember((value) => !value)} style={[styles.remember, { minHeight: minTap }]}>
          <Svg width={18} height={18} viewBox="0 0 24 24" aria-hidden>
            <Circle cx={12} cy={12} r={9} fill={remember ? theme.accent : 'none'} stroke={theme.accent} strokeWidth={1.5} />
            {remember ? <Path d="m7 12 3 3 7-7" stroke={theme.onAccent} strokeWidth={2} fill="none" strokeLinecap="round" /> : null}
          </Svg>
          <DashText size={11} color={theme.textSecondary}>{t('login.rememberShort')}</DashText>
        </Pressable>
        <TextLink compact label={t('login.forgotShort')} onPress={() => router.push('/forgot-password')} />
      </View>
      {error ? <DashText size={12} color={theme.danger} accessibilityLiveRegion="polite" style={styles.center}>{error}</DashText> : null}
      <AuthButton label={busy ? t('auth.wait') : t('login.submit')} onPress={() => void handleSubmit()} disabled={busy} />
      {googleSignInAvailable ? <><AuthDivider /><AuthButton google label={t('auth.google')} onPress={() => void handleGoogle()} disabled={busy} /></> : null}
      <View style={styles.footer}>
        <DashText size={12} color={theme.textSecondary}>{t('login.noAccount')}</DashText>
        <TextLink compact label={t('login.signUp')} onPress={() => router.replace('/register')} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 4 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 8 },
  center: { textAlign: 'center' },
});
