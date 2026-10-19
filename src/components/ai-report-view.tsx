import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { WellnessIcon, type WellnessIconName } from "@/components/wellness-icon";
import type { DashboardColors } from "@/constants/dashboard-theme";
import { reportPeriod, type AiReport } from "@/lib/ai";

/** One AI health report: period, summary, 3 insights, 3 actions and the disclaimer. */
export function AiReportView({ report, colors }: { report: AiReport; colors: DashboardColors }) {
  const { t, i18n } = useTranslation();
  const block = (icon: WellnessIconName, title: string, items: string[]) => (
    <View
      style={{
        gap: 10,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <WellnessIcon name={icon} size={20} color={colors.hero} />
        <DashText size={16} weight="700" color={colors.text} accessibilityRole="header">
          {title}
        </DashText>
      </View>
      {items.map((item, index) => (
        <View key={index} style={{ flexDirection: "row", gap: 8 }}>
          {items.length > 1 ? (
            <DashText size={14} weight="700" color={colors.hero}>
              {index + 1}.
            </DashText>
          ) : null}
          <DashText size={14} color={colors.text} style={{ flex: 1 }}>
            {item}
          </DashText>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <DashText size={13} color={colors.textSecondary}>
        {t("ai.period", { period: reportPeriod(report, i18n.language), count: report.daysRecorded })}
      </DashText>
      {report.sample ? (
        <View
          style={{
            alignSelf: "flex-start",
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 12,
            backgroundColor: colors.soft,
          }}
        >
          <DashText size={12} weight="600" color={colors.text}>
            {t("ai.sample")}
          </DashText>
        </View>
      ) : null}
      {block("sparkles", t("ai.summary"), [report.summary])}
      {block("check", t("ai.insights"), report.insights)}
      {block("steps", t("ai.actions"), report.actions)}
      <DashText size={11} color={colors.textSecondary}>
        {t("ai.disclaimer")}
      </DashText>
    </View>
  );
}
