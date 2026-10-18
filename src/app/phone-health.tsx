import { useEffect, useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { phoneHealth } from "@/lib/phone-health";
import {
  loadPhoneSync,
  savePhoneSync,
  syncPhoneNow,
  type PhoneSyncState,
} from "@/lib/phone-sync";
import { useWellness } from "@/state/wellness-state";

/** Connect Apple Health or Health Connect so steps are filled in automatically. */
export default function PhoneHealthScreen() {
  const { t, i18n } = useTranslation();
  const { accountId, refresh } = useWellness();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [state, setState] = useState<PhoneSyncState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const store = phoneHealth.kind ? t("phoneHealth.store." + phoneHealth.kind) : "";

  useEffect(() => {
    void phoneHealth.isAvailable().then(setAvailable);
    if (accountId) void loadPhoneSync(accountId).then(setState);
  }, [accountId]);

  async function connect() {
    if (!accountId) return;
    setBusy(true);
    setMessage(null);
    try {
      if (!(await phoneHealth.requestAccess())) {
        setMessage({ text: t("phoneHealth.denied", { store }), error: true });
        return;
      }
      const next = await syncPhoneNow(accountId);
      setState(next);
      await refresh();
      setMessage({
        text: next.lastDays
          ? t("phoneHealth.synced", { count: next.lastDays })
          : t("phoneHealth.noData", { store }),
        error: false,
      });
    } catch {
      setMessage({ text: t("phoneHealth.failed"), error: true });
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    if (!accountId || !state) return;
    const next = { ...state, enabled: false };
    await savePhoneSync(accountId, next);
    setState(next);
    setMessage({ text: t("phoneHealth.off"), error: false });
  }

  const locale = i18n.language === "zh-Hant" ? "zh-HK" : "en-GB";
  return (
    <Screen title={t("phoneHealth.title")} hasTabBar={false}>
      <ThemedText>{t("phoneHealth.intro")}</ThemedText>
      {phoneHealth.kind === null ? (
        <ThemedText themeColor="textSecondary">{t("phoneHealth.web")}</ThemedText>
      ) : available === false ? (
        <ThemedText themeColor="textSecondary">
          {t(phoneHealth.kind === "healthConnect" ? "phoneHealth.installHealthConnect" : "phoneHealth.unavailable")}
        </ThemedText>
      ) : (
        <View style={{ gap: 12 }}>
          <ThemedText type="smallBold">
            {state?.enabled ? t("phoneHealth.connected", { store }) : t("phoneHealth.notConnected", { store })}
          </ThemedText>
          {state?.lastSync ? (
            <ThemedText themeColor="textSecondary">
              {t("phoneHealth.lastSync", {
                time: new Date(state.lastSync).toLocaleString(locale, {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              })}
            </ThemedText>
          ) : null}
          <Button
            label={state?.enabled ? t("phoneHealth.syncNow") : t("phoneHealth.connect", { store })}
            onPress={() => void connect()}
            disabled={busy || available === null}
          />
          {state?.enabled ? (
            <Button variant="secondary" label={t("phoneHealth.turnOff")} onPress={() => void turnOff()} />
          ) : null}
        </View>
      )}
      {message ? (
        <ThemedText themeColor={message.error ? "danger" : "accent"} accessibilityLiveRegion="polite">
          {message.text}
        </ThemedText>
      ) : null}
      <ThemedText type="small" themeColor="textSecondary">
        {t("phoneHealth.privacy", { store: store || t("phoneHealth.store.generic") })}
      </ThemedText>
    </Screen>
  );
}
