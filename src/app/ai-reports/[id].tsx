import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { AiReportView } from "@/components/ai-report-view";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { Screen } from "@/components/screen";
import { dashboardColors } from "@/constants/dashboard-theme";
import { getAiReport, type AiReport } from "@/lib/ai";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

/** A past AI report. Reading it again does not use the monthly quota. */
export default function AiReportDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings } = useAppState();
  const { accountId } = useWellness();
  const colors = dashboardColors(settings);
  const [state, setState] = useState<{ report: AiReport | null } | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!accountId || !id) return;
    let active = true;
    getAiReport({ accountId }, id)
      .then((report) => active && setState({ report }))
      .catch(() => active && setState({ report: null }));
    return () => {
      active = false;
    };
  }, [accountId, id, retry]);

  return (
    <Screen title={t("aiPreview.title")} hasTabBar={false}>
      {!state ? <ActivityIndicator /> : null}
      {state?.report ? <AiReportView report={state.report} colors={colors} /> : null}
      {state && !state.report ? (
        <>
          <DashText size={14} color={colors.textSecondary}>
            {t("ai.notFound")}
          </DashText>
          <Button
            label={t("ai.retry")}
            onPress={() => {
              setState(null);
              setRetry((n) => n + 1);
            }}
          />
        </>
      ) : null}
    </Screen>
  );
}
