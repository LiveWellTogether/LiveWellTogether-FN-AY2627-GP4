import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { SwitchRow } from "@/components/switch-row";
import type { DashboardColors } from "@/constants/dashboard-theme";

const POINTS = ["consentSent", "consentNotSent", "consentChina", "consentAdvice", "consentWithdraw"] as const;

/** Consent before the first AI report (SEC-02): what is sent, to whom, and how to stop. AI stays off until agreed. */
export function AiConsent({
  colors,
  busy,
  onAccept,
}: {
  colors: DashboardColors;
  busy: boolean;
  onAccept: () => void;
}) {
  const { t } = useTranslation();
  const [agreed, setAgreed] = useState(false);
  return (
    <View
      style={{
        gap: 12,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <DashText size={17} weight="700" color={colors.text} accessibilityRole="header">
        {t("ai.consentTitle")}
      </DashText>
      {POINTS.map((key) => (
        <View key={key} style={{ flexDirection: "row", gap: 8 }}>
          <DashText size={14} color={colors.hero}>
            •
          </DashText>
          <DashText size={14} color={colors.text} style={{ flex: 1 }}>
            {t("ai." + key)}
          </DashText>
        </View>
      ))}
      <SwitchRow testID="ai-agreement" label={t("ai.agree")} value={agreed} onValueChange={setAgreed} />
      <Button label={t("ai.turnOn")} disabled={!agreed || busy} onPress={onAccept} />
    </View>
  );
}
