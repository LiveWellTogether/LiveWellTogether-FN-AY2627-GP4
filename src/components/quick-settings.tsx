import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AccessibilitySwitches } from "@/components/accessibility-switches";
import { ThemePicker } from "@/components/theme-picker";
import { Button } from "@/components/button";
import { ThemedText } from "@/components/themed-text";
import { LANGUAGE_CHOICES } from "@/constants/profile-options";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useUiScale } from "@/hooks/use-ui-scale";
import { setLanguage, type LanguageCode } from "@/i18n";

const GLOBE = "\u{1F310}";
const PANEL_TOP = 64;

type Panel = "accessibility" | "language" | null;

/**
 * Accessibility ("Aa", top left) and language (globe, top right) buttons for the screens before
 * login. The panels are drawn on top of the screen instead of using a Modal, which keeps them
 * simple and avoids the focus handling of web Modals.
 * Put this inside a full-size container such as the screen's SafeAreaView.
 */
export function QuickSettings() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { minTap } = useUiScale();
  const [panel, setPanel] = useState<Panel>(null);

  const currentLanguage =
    LANGUAGE_CHOICES.find((choice) => choice.value === i18n.language)?.label ??
    "English";
  const buttonStyle = [
    styles.button,
    {
      minHeight: minTap,
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
  ];

  function toggle(next: Exclude<Panel, null>) {
    setPanel((current) => (current === next ? null : next));
  }

  function chooseLanguage(code: string) {
    void setLanguage(code as LanguageCode);
    setPanel(null);
  }

  return (
    <>
      {/* Tapping anywhere else closes the open panel. */}
      {panel ? (
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={() => setPanel(null)}
          style={styles.backdrop}
        />
      ) : null}

      {/* Absolute children ignore the safe-area padding, so add the status bar height here. */}
      <View style={[styles.bar, { top: insets.top + Spacing.two }]} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("quick.open")}
          accessibilityState={{ expanded: panel === "accessibility" }}
          onPress={() => toggle("accessibility")}
          style={[buttonStyle, styles.accessibilityButton]}
        >
          <ThemedText type="smallBold">Aa</ThemedText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("language.title")}: ${currentLanguage}`}
          accessibilityState={{ expanded: panel === "language" }}
          onPress={() => toggle("language")}
          style={buttonStyle}
        >
          <ThemedText type="small">{GLOBE}</ThemedText>
          <ThemedText type="smallBold">{currentLanguage}</ThemedText>
          <ThemedText type="small">{"▾"}</ThemedText>
        </Pressable>
      </View>

      {panel === "accessibility" ? (
        <View
          style={[
            styles.panel,
            { top: insets.top + PANEL_TOP },
            styles.accessibilityPanel,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}
        >
          <ThemedText type="smallBold" center accessibilityRole="header">
            {t("quick.accessibility")}
          </ThemedText>
          <ThemePicker />
          <AccessibilitySwitches />
          <Button label={t("common.close")} onPress={() => setPanel(null)} />
        </View>
      ) : null}

      {panel === "language" ? (
        <View
          style={[
            styles.panel,
            { top: insets.top + PANEL_TOP },
            styles.languagePanel,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}
        >
          {LANGUAGE_CHOICES.map((choice) => {
            const selected = choice.value === i18n.language;
            return (
              <Pressable
                key={choice.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => chooseLanguage(choice.value)}
                style={[
                  styles.item,
                  { minHeight: minTap },
                  selected && { backgroundColor: theme.backgroundElement },
                ]}
              >
                <ThemedText
                  type="default"
                  style={selected && styles.selectedText}
                >
                  {selected ? `✓ ${choice.label}` : choice.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 5,
  },
  bar: {
    position: "absolute",
    top: Spacing.two,
    left: Spacing.three,
    right: Spacing.three,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 10,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 1,
  },
  accessibilityButton: {
    minWidth: 48,
  },
  panel: {
    position: "absolute",
    top: PANEL_TOP,
    zIndex: 11,
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
  },
  accessibilityPanel: {
    left: Spacing.three,
    right: Spacing.three,
    maxWidth: 420,
  },
  languagePanel: {
    right: Spacing.three,
    minWidth: 190,
    gap: Spacing.one,
    padding: Spacing.one,
  },
  item: {
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  selectedText: {
    fontWeight: 700,
  },
});
