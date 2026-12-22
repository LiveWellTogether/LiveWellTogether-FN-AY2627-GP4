import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ApiError } from '@/lib/api';
import { authErrorKey, startBackendSession, verifyTwoFactor } from '@/lib/auth';
import { useAfterSignIn } from '@/lib/use-after-sign-in';

/** New device: type the 6 digit code that was emailed. */
export default function VerifyTwoFactorScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ challengeId?: string; minutes?: string; demoCode?: string }>();
  const afterSignIn = useAfterSignIn();
  const [challengeId, setChallengeId] = useState(params.challengeId ?? '');
  // Demo account in demo mode: the API sends the code, because the demo mailbox does not exist.
  const [code, setCode] = useState(/^\d{6}$/.test(params.demoCode ?? '') ? params.demoCode! : '');
  const [demo, setDemo] = useState(/^\d{6}$/.test(params.demoCode ?? ''));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [resent, setResent] = useState(false);

  async function handleVerify() {
    if (code.length !== 6 || !challengeId) return;
    setBusy(true);
    setError(undefined);
    try {
      await verifyTwoFactor(challengeId, code);
      await afterSignIn({ status: 'signedIn' });
    } catch (e) {
      setError(e instanceof ApiError && e.status === 400 ? t('twoFactor.wrong') : t(authErrorKey(e)));
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setBusy(true);
    setError(undefined);
    setResent(false);
    try {
      const outcome = await startBackendSession();
      if (outcome.status === 'twoFactor') {
        setChallengeId(outcome.challengeId);
        setCode(outcome.demoCode ?? '');
        setDemo(!!outcome.demoCode);
        setResent(true);
      } else {
        await afterSignIn(outcome);
      }
    } catch (e) {
      setError(t(authErrorKey(e)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      title={t('twoFactor.title')}
      subtitle={t('twoFactor.subtitle', { minutes: params.minutes ?? '10' })}
      hasTabBar={false}>
      <TextField testID="verification-code"
        label={t('twoFactor.code')}
        value={code}
        onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        error={error}
      />
      {demo ? (
        <ThemedText type="small" themeColor="accent" center accessibilityLiveRegion="polite">
          {t('twoFactor.demoFilled')}
        </ThemedText>
      ) : null}
      {resent ? (
        <ThemedText type="small" themeColor="accent" center accessibilityLiveRegion="polite">
          {t('twoFactor.resent')}
        </ThemedText>
      ) : null}
      <Button
        label={busy ? t('auth.wait') : t('twoFactor.verify')}
        onPress={() => void handleVerify()}
        disabled={busy || code.length !== 6}
      />
      <Button label={t('twoFactor.resend')} variant="secondary" onPress={() => void handleResend()} disabled={busy} />
      <ThemedText type="small" themeColor="textSecondary" center>
        {t('twoFactor.once')}
      </ThemedText>
      <Button label={t('forgot.back')} variant="secondary" onPress={() => router.replace('/login')} />
    </Screen>
  );
}
