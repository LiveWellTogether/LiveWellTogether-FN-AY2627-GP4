import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { dashboardColors } from "@/constants/dashboard-theme";
import { getAiStatus, listAiReports, reportPeriod, type AiReport, type AiStatus } from "@/lib/ai";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

/** Explore > AI: every past AI report, newest first. Opening one does not use the monthly quota. */
export function AiHistory() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { settings } = useAppState();
  const { accountId } = useWellness();
  const colors = dashboardColors(settings);
  const [state, setState] = useState<{ status: AiStatus; reports: AiReport[] } | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    Promise.all([getAiStatus({ accountId }), listAiReports({ accountId })])
      .then(([status, reports]) => {
        if (!active) return;
        setState({ status, reports });
        setError(false);
      })
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, [accountId, retry]);

  if (error)
    return (
      <View style={{ gap: 12 }}>
        <DashText size={14} color={colors.textSecondary}>
          {t("ai.errors.network")}
        </DashText>
        <Button label={t("ai.retry")} onPress={() => setRetry((n) => n + 1)} />
      </View>
    );
  if (!state) return <ActivityIndicator />;

  const { status, reports } = state;
  if (status.eligibility !== "adult")
    return (
      <DashText size={14} color={colors.textSecondary}>
        {t("aiPreview." + status.eligibility)}
      </DashText>
    );

  return (
    <View style={{ gap: 14 }}>
      <DashText size={13} color={colors.textSecondary}>
        {t("ai.intro")}
      </DashText>
      <Button
        label={t(status.consent ? "ai.newReport" : "ai.turnOn")}
        onPress={() => router.push("/ai-report")}
      />
      <DashText size={16} weight="700" color={colors.text} accessibilityRole="header">
        {t("ai.history")}
      </DashText>
      {reports.length === 0 ? (
        <DashText size={14} color={colors.textSecondary}>
          {t("ai.noReports")}
        </DashText>
      ) : null}
      {reports.map((report) => {
        const period = t("ai.period", { period: reportPeriod(report, i18n.language), count: report.daysRecorded });
        return (
          <Pressable
            key={report.id}
            accessibilityRole="button"
            accessibilityLabel={`${period}. ${report.summary}`}
            onPress={() => router.push({ pathname: "/ai-reports/[id]", params: { id: report.id } })}
            style={({ pressed }) => ({
              gap: 6,
              padding: 14,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.card,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <DashText size={12} weight="600" color={colors.textSecondary}>
              {period}
              {report.sample ? " · " + t("ai.sample") : ""}
            </DashText>
            <DashText size={14} color={colors.text} numberOfLines={2}>
              {report.summary}
            </DashText>
          </Pressable>
        );
      })}
    </View>
  );
}
