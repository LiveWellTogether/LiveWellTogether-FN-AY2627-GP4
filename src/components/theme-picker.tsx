import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SegmentedControl } from "@/components/segmented-control";
import { ThemedText } from "@/components/themed-text";
import { useAppState } from "@/state/app-state";
import { useTheme } from "@/hooks/use-theme";

export function ThemePicker() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useAppState();
  const theme = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <ThemedText type="smallBold" center>
        {t("appearance.title")}
      </ThemedText>
      <SegmentedControl
        options={[
          { value: "light", label: t("appearance.light") },
          { value: "dark", label: t("appearance.dark") },
        ]}
        value={settings.themeMode ?? "light"}
        accessibilityLabel={t("appearance.title")}
        onChange={(value) => updateSettings({ themeMode: value })}
        colors={{
          card: theme.backgroundElement,
          border: theme.border,
          text: theme.onAccent,
          textSecondary: theme.textSecondary,
          selected: theme.accent,
        }}
      />
    </View>
  );
}
