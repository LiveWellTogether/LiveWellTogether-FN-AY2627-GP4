import Constants from "expo-constants";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { Screen } from "@/components/screen";
import { dashboardColors } from "@/constants/dashboard-theme";
import { useAppState } from "@/state/app-state";

const STEPS = ["checkIn", "goals", "explore", "together"] as const;
const QUESTIONS = ["score", "data", "ai", "phone", "delete", "offline"] as const;

/** Help and About (DV-76): how to use the app, common questions, and where things come from. */
export default function HelpScreen() {
  const { t } = useTranslation();
  const { settings } = useAppState();
  const colors = dashboardColors(settings);
  const card = {
    gap: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  } as const;
  const heading = (text: string) => (
    <DashText size={17} weight="700" color={colors.text} accessibilityRole="header">
      {text}
    </DashText>
  );
  const body = (text: string) => (
    <DashText size={14} color={colors.textSecondary}>
      {text}
    </DashText>
  );
  return (
    <Screen title={t("help.title")} hasTabBar={false}>
      {body(t("help.intro"))}
      <View style={card}>
        {heading(t("help.howTitle"))}
        {STEPS.map((key, index) => (
          <View key={key} style={{ flexDirection: "row", gap: 8 }}>
            <DashText size={14} weight="700" color={colors.hero}>
              {index + 1}.
            </DashText>
            <DashText size={14} color={colors.text} style={{ flex: 1 }}>
              {t("help.steps." + key)}
            </DashText>
          </View>
        ))}
      </View>
      <View style={card}>
        {heading(t("help.faqTitle"))}
        {QUESTIONS.map((key) => (
          <View key={key} style={{ gap: 2, paddingVertical: 4 }}>
            <DashText size={14} weight="700" color={colors.text}>
              {t("help.faq." + key + ".q")}
            </DashText>
            {body(t("help.faq." + key + ".a"))}
          </View>
        ))}
      </View>
      <View style={card}>
        {heading(t("help.aboutTitle"))}
        {body(t("help.version", { version: Constants.expoConfig?.version ?? "1.0.0" }))}
        {body(t("help.team"))}
        {body(t("help.credits"))}
        {body(t("help.medical"))}
      </View>
    </Screen>
  );
}
