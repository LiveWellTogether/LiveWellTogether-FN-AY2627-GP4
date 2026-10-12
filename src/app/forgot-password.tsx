import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { isValidEmail } from '@/lib/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);

  const emailError = submitted && !isValidEmail(email) ? t('forgot.emailError') : undefined;

  function handleSubmit() {
    setSubmitted(true);
    if (!isValidEmail(email)) return;
    // TODO(api): call POST /api/auth/forgot-password. The message below is the same whether or
    // not the email has an account, so nobody can use this form to find out who is registered.
    setSent(true);
  }

  return (
    <Screen title={t('forgot.title')} subtitle={t('forgot.subtitle')} hasTabBar={false}>
      {sent ? (
        <Card>
          <ThemedText center accessibilityLiveRegion="polite">
            {t('forgot.sent')}
          </ThemedText>
        </Card>
      ) : (
        <>
          <TextField
            label={t('forgot.email')}
            value={email}
            onChangeText={setEmail}
            error={emailError}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Button label={t('forgot.submit')} onPress={handleSubmit} />
        </>
      )}
      <Button label={t('forgot.back')} variant="secondary" onPress={() => router.replace('/login')} />
    </Screen>
  );
}
