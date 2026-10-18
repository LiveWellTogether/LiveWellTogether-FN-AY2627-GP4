import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { PasswordRules } from "@/components/password-rules";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { finishPasswordReset } from "@/lib/auth";
import { isStrongPassword } from "@/lib/validation";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** The page the "forgot password" email links to: /reset-password?oobCode=... */
export default function ResetPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { oobCode } = useLocalSearchParams<{ oobCode?: string }>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [invalid, setInvalid] = useState(false);
  // Static HTML has no query string. The hydration snapshot must match the server.
  const mounted = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );

  const passwordError =
    submitted && !isStrongPassword(password)
      ? t("register.passwordError")
      : undefined;
  const confirmError =
    submitted && confirm !== password ? t("reset.mismatch") : undefined;

  async function handleSubmit() {
    setSubmitted(true);
    if (!oobCode || !isStrongPassword(password) || confirm !== password) return;
    setBusy(true);
    try {
      await finishPasswordReset(String(oobCode), password);
      setDone(true);
    } catch {
      setInvalid(true);
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) {
    return (
      <Screen title={t("reset.title")} hasTabBar={false} showQuickSettings>
        <ThemedText center accessibilityLiveRegion="polite">
          {t("auth.wait")}
        </ThemedText>
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen title={t("reset.title")} hasTabBar={false} showQuickSettings>
        <Card>
          <ThemedText center accessibilityLiveRegion="polite">
            {t("reset.done")}
          </ThemedText>
        </Card>
        <Button
          label={t("reset.toLogin")}
          onPress={() => router.replace("/login")}
        />
      </Screen>
    );
  }

  if (!oobCode || invalid) {
    return (
      <Screen title={t("reset.title")} hasTabBar={false} showQuickSettings>
        <Card>
          <ThemedText center accessibilityLiveRegion="polite">
            {t("reset.invalidLink")}
          </ThemedText>
        </Card>
        <Button
          label={t("forgot.title")}
          onPress={() => router.replace("/forgot-password")}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title={t("reset.title")}
      subtitle={t("reset.subtitle")}
      hasTabBar={false}
      showQuickSettings
    >
      <TextField
        label={t("reset.password")}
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
        label={t("reset.confirm")}
        value={confirm}
        onChangeText={setConfirm}
        error={confirmError}
        autoCapitalize="none"
        autoComplete="new-password"
        secureTextEntry
        textContentType="newPassword"
      />
      <Button
        label={busy ? t("auth.wait") : t("reset.submit")}
        onPress={() => void handleSubmit()}
        disabled={busy}
      />
    </Screen>
  );
}
