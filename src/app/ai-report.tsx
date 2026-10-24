import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AiConsent } from "@/components/ai-consent";
import { AiReportView } from "@/components/ai-report-view";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { Screen } from "@/components/screen";
import { TextLink } from "@/components/text-link";
import { dashboardColors } from "@/constants/dashboard-theme";
import {
  aiErrorCode,
  aiLanguage,
  createAiReport,
  getAiStatus,
  giveAiConsent,
  newIdempotencyKey,
  withdrawAiConsent,
  type AiErrorCode,
  type AiReport,
  type AiStatus,
} from "@/lib/ai";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

/**
 * AI health report: age check, consent, then a weekly report from the last 7 days.
 * The API checks every rule again; this screen only explains them.
 */
export default function AiReportScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { settings } = useAppState();
  const { accountId } = useWellness();
  const colors = dashboardColors(settings);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [writing, setWriting] = useState(false);
  const [askFewDays, setAskFewDays] = useState(false);
  const [error, setError] = useState<AiErrorCode | null>(null);
  const [report, setReport] = useState<AiReport | null>(null);
  const [confirmOff, setConfirmOff] = useState(false);
  const [turnedOff, setTurnedOff] = useState(false);
  // One key per "Analyse" press; kept after a network error so a retry cannot make a second report.
  const pressKey = useRef<string | null>(null);

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    getAiStatus({ accountId })
      .then((next) => {
        if (!active) return;
        setStatus(next);
        setLoadError(false);
      })
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, [accountId, reload]);

  if (!accountId || (!status && !loadError))
    return (
      <Screen title={t("aiPreview.title")} hasTabBar={false}>
        <ActivityIndicator />
      </Screen>
    );
  if (!status)
    return (
      <Screen title={t("aiPreview.title")} hasTabBar={false}>
        <DashText size={14} color={colors.textSecondary}>
          {t("ai.errors.network")}
        </DashText>
        <Button label={t("ai.retry")} onPress={() => setReload((n) => n + 1)} />
      </Screen>
    );

  const account = { accountId };
  async function consent() {
    if (!status) return;
    setBusy(true);
    setError(null);
    try {
      setStatus(await giveAiConsent(account, status.consentVersion));
      setTurnedOff(false);
    } catch (reason) {
      setError(aiErrorCode(reason));
    } finally {
      setBusy(false);
    }
  }
  async function turnOff() {
    if (!confirmOff) {
      setConfirmOff(true);
      return;
    }
    setBusy(true);
    try {
      await withdrawAiConsent(account);
      setConfirmOff(false);
      setTurnedOff(true);
      setReload((n) => n + 1);
    } catch (reason) {
      setError(aiErrorCode(reason));
    } finally {
      setBusy(false);
    }
  }
  async function analyse(confirmFewDays: boolean) {
    if (!status) return;
    setError(null);
    if (status.daysRecorded === 0) {
      setError("noData");
      return;
    }
    if (status.daysRecorded < status.reportDays && !confirmFewDays) {
      setAskFewDays(true);
      return;
    }
    setAskFewDays(false);
    setWriting(true);
    pressKey.current ??= newIdempotencyKey();
    try {
      setReport(await createAiReport(account, aiLanguage(i18n.language), confirmFewDays, pressKey.current));
      pressKey.current = null;
      setReload((n) => n + 1);
    } catch (reason) {
      const code = aiErrorCode(reason);
      if (code !== "network") pressKey.current = null;
      if (code === "fewDays") setAskFewDays(true);
      else setError(code);
      setReload((n) => n + 1);
    } finally {
      setWriting(false);
    }
  }

  const message = (text: string) => (
    <DashText size={14} color={colors.textSecondary}>
      {text}
    </DashText>
  );
  const historyLink = (
    <TextLink
      label={t("ai.allReports")}
      onPress={() => router.push({ pathname: "/explore", params: { section: "ai" } })}
    />
  );

  if (status.eligibility !== "adult")
    return (
      <Screen title={t("aiPreview.title")} hasTabBar={false}>
        {message(t("aiPreview." + status.eligibility))}
        {status.eligibility === "unknown" ? (
          <Button label={t("headers.editProfile")} onPress={() => router.push("/profile-edit")} />
        ) : null}
      </Screen>
    );

  return (
    <Screen title={t("aiPreview.title")} hasTabBar={false}>
      {message(t("ai.intro"))}
      {turnedOff ? message(t("ai.off")) : null}
      {!status.consent ? (
        <AiConsent colors={colors} busy={busy} onAccept={() => void consent()} />
      ) : (
        <View style={{ gap: 12 }}>
          {status.quota ? (
            <DashText size={13} weight="600" color={colors.text}>
              {t("ai.quota", { left: status.quota.left, limit: status.quota.limit })}
            </DashText>
          ) : null}
          {!status.available ? message(t("ai.unavailable." + (status.unavailableReason ?? "down"))) : null}
          {writing ? (
            <View style={{ alignItems: "center", gap: 10, paddingVertical: 12 }}>
              <ActivityIndicator />
              {message(t("ai.analysing"))}
            </View>
          ) : (
            <Button
              label={t("ai.analyse")}
              disabled={!status.available || status.quota?.left === 0}
              onPress={() => void analyse(false)}
            />
          )}
          {status.quota?.left === 0 && !report ? message(t("ai.errors.quota")) : null}
        </View>
      )}
      {error ? (
        <DashText size={14} color={colors.kcal}>
          {t("ai.errors." + error)}
        </DashText>
      ) : null}
      {report ? <AiReportView report={report} colors={colors} /> : null}
      {historyLink}
      {status.consent ? (
        <Button
          variant="secondary"
          label={t(confirmOff ? "ai.turnOffConfirm" : "ai.turnOff")}
          disabled={busy || writing}
          onPress={() => void turnOff()}
        />
      ) : null}
      {askFewDays ? (
        <BottomSheet
          title={t("ai.fewDaysTitle", { count: status.daysRecorded })}
          onClose={() => setAskFewDays(false)}
        >
          {message(t(status.quota ? "ai.fewDays" : "ai.fewDaysUnlimited", { count: status.daysRecorded }))}
          <Button label={t("ai.continue")} onPress={() => void analyse(true)} />
        </BottomSheet>
      ) : null}
    </Screen>
  );
}
