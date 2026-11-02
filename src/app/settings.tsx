import { api } from "@/lib/api";
import { loadTokens, tokenAccountId } from "@/lib/tokens";
import { useWellness } from "@/state/wellness-state";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";
import { useTranslation } from "react-i18next";
import { AccessibilitySwitches } from "@/components/accessibility-switches";
import { Button } from "@/components/button";
import { BottomSheet } from "@/components/bottom-sheet";
import { LanguagePicker } from "@/components/language-picker";
import { LegalModal } from "@/components/legal-modal";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { DashText } from "@/components/dash-text";
import {
  WellnessIcon,
  type WellnessIconName,
} from "@/components/wellness-icon";
import { useTheme } from "@/hooks/use-theme";
import type { LegalKind } from "@/content/legal";
import { deleteAccount, signOutCurrentDevice } from "@/lib/auth";
import { useAppState } from "@/state/app-state";

type Panel = "accessibility" | "language" | "export" | "delete" | null;

export default function SettingsScreen() {
  const { accountId } = useAppState();
  return <SettingsContents key={accountId ?? "signed-out"} />;
}

function SettingsContents() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const {
    settings,
    updateSettings,
    exportData,
    resetAll,
    accountId,
    hydrated,
  } = useAppState();
  const wellness = useWellness();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [exportText, setExportText] = useState("");
  const [legalKind, setLegalKind] = useState<LegalKind | null>(null);
  const dark = settings.themeMode === "dark";
  async function accountAction(action: "logout" | "delete") {
    setBusy(true);
    setActionError(false);
    try {
      if (action === "delete") {
        await deleteAccount();
        resetAll();
      } else await signOutCurrentDevice();
      router.replace("/login");
    } catch {
      setActionError(true);
    } finally {
      setBusy(false);
    }
  }
  async function prepareExport() {
    if (busy || !accountId || !hydrated || wellness.accountId !== accountId)
      return;
    setBusy(true);
    setActionError(false);
    setExportText("");
    setPanel("export");
    try {
      const local = exportData();
      const server = await api("/me/export", { auth: true, accountId });
      const snapshot = await wellness.exportSnapshot(accountId);
      const tokens = await loadTokens();
      if (!tokens || tokenAccountId(tokens.accessToken) !== accountId)
        throw new Error("Account changed");
      setExportText(
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            server,
            local,
            wellness: snapshot,
          },
          null,
          2,
        ),
      );
    } catch {
      setActionError(true);
    } finally {
      setBusy(false);
    }
  }
  function open(next: Panel) {
    setActionError(false);
    setPanel(next);
  }
  return (
    <Screen title={t("dashboard.settings")} hasTabBar={false}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/home")
        }
        style={[styles.back, { backgroundColor: theme.backgroundSelected }]}
      >
        <DashText size={24} color={theme.text}>
          ‹
        </DashText>
      </Pressable>
      <Section title={t("settingsUi.appearance")}>
        <View
          style={[
            styles.row,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[styles.icon, { backgroundColor: theme.backgroundSelected }]}
          >
            <WellnessIcon name="moon" color={theme.accent} size={21} />
          </View>
          <View style={styles.labels}>
            <DashText size={15} weight="600" color={theme.text}>
              {t("settingsUi.darkMode")}
            </DashText>
            <DashText size={11} color={theme.textSecondary}>
              {t(dark ? "appearance.dark" : "appearance.light")}
            </DashText>
          </View>
          <Switch
            accessibilityLabel={t("settingsUi.darkMode")}
            value={dark}
            onValueChange={(value) =>
              updateSettings({ themeMode: value ? "dark" : "light" })
            }
            trackColor={{ false: theme.border, true: theme.accent }}
            thumbColor={dark ? theme.onAccent : theme.backgroundElement}
          />
        </View>
        <SettingRow
          icon="person"
          title={t("me.accessibility")}
          subtitle={t("settingsUi.accessibilityHint")}
          onPress={() => open("accessibility")}
        />
      </Section>
      <Section title={t("settingsUi.assistance")}>
        <SettingRow
          icon="bell"
          title={t("headers.reminders")}
          subtitle={t("settingsUi.remindersHint")}
          onPress={() => router.push("/reminders")}
        />
        <SettingRow
          icon="globe"
          title={t("settingsUi.language")}
          subtitle={i18n.language === "zh-Hant" ? "繁體中文" : "English"}
          onPress={() => open("language")}
        />
        <SettingRow
          icon="settings"
          title={t("wellness.unitsTitle")}
          subtitle={t("settingsUi.unitsHint")}
          onPress={() => router.push("/units")}
        />
      </Section>
      <Section title={t("settingsUi.privacy")}>
        <SettingRow
          icon="shield"
          title={t("devices.title")}
          subtitle={t("settingsUi.devicesHint")}
          onPress={() => router.push("/devices")}
        />
        <SettingRow
          icon="sparkles"
          title={t("aiPreview.title")}
          subtitle={t("ai.settingsHint")}
          onPress={() => router.push("/ai-report")}
        />
        <SettingRow
          icon="heart"
          title={t("phoneHealth.title")}
          subtitle={t("phoneHealth.settingsHint")}
          onPress={() => router.push("/phone-health")}
        />
        <SettingRow
          icon="document"
          title={t("legal.terms")}
          subtitle={t("settingsUi.termsHint")}
          onPress={() => setLegalKind("terms")}
        />
        <SettingRow
          icon="shield"
          title={t("legal.privacy")}
          subtitle={t("settingsUi.privacyHint")}
          onPress={() => setLegalKind("privacy")}
        />
        <SettingRow
          icon="document"
          title={t("me.export")}
          subtitle={t("settingsUi.exportHint")}
          disabled={
            busy || !hydrated || !accountId || wellness.accountId !== accountId
          }
          onPress={() => void prepareExport()}
        />
      </Section>
      <Section title={t("settingsUi.account")}>
        <SettingRow
          icon="document"
          title={t("help.title")}
          subtitle={t("help.settingsHint")}
          onPress={() => router.push("/help")}
        />
        <SettingRow
          icon="exit"
          title={t("me.logout")}
          subtitle={t("settingsUi.logoutHint")}
          disabled={busy}
          onPress={() => void accountAction("logout")}
        />
        <SettingRow
          icon="trash"
          title={t("me.deleteAccount")}
          subtitle={t("settingsUi.deleteHint")}
          danger
          onPress={() => open("delete")}
        />
      </Section>
      {actionError && !panel ? (
        <ThemedText themeColor="danger">
          {t("accountUi.actionError")}
        </ThemedText>
      ) : null}
      <DashText
        size={11}
        color={theme.textSecondary}
        style={{ textAlign: "center" }}
      >
        {t("me.medicalNote")}
      </DashText>
      {panel ? (
        <BottomSheet
          title={t(
            panel === "accessibility"
              ? "me.accessibility"
              : panel === "language"
                ? "settingsUi.language"
                : panel === "export"
                  ? "me.export"
                  : "me.deleteAccount",
          )}
          onClose={() => setPanel(null)}
          busy={busy}
        >
          {panel === "accessibility" ? (
            <AccessibilitySwitches />
          ) : panel === "language" ? (
            <LanguagePicker />
          ) : panel === "export" ? (
            busy ? (
              <ThemedText>{t("auth.wait")}</ThemedText>
            ) : actionError ? (
              <ThemedText themeColor="danger">
                {t("accountUi.actionError")}
              </ThemedText>
            ) : (
              <ThemedText type="code" selectable>
                {exportText}
              </ThemedText>
            )
          ) : (
            <>
              <ThemedText themeColor="danger">
                {t("me.deleteConfirm")}
              </ThemedText>
              {actionError ? (
                <ThemedText themeColor="danger">
                  {t("accountUi.actionError")}
                </ThemedText>
              ) : null}
              <Button
                label={t("me.deleteYes")}
                disabled={busy}
                variant="danger"
                onPress={() => void accountAction("delete")}
              />
            </>
          )}
        </BottomSheet>
      ) : null}
      <LegalModal kind={legalKind} onClose={() => setLegalKind(null)} />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <DashText
        size={12}
        weight="600"
        color={theme.textSecondary}
        accessibilityRole="header"
        style={{ paddingHorizontal: 4 }}
      >
        {title}
      </DashText>
      {children}
    </View>
  );
}
function SettingRow({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
  disabled = false,
}: {
  icon: WellnessIconName;
  title: string;
  subtitle: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          opacity: pressed || disabled ? 0.6 : 1,
        },
      ]}
    >
      <View
        style={[styles.icon, { backgroundColor: theme.backgroundSelected }]}
      >
        <WellnessIcon
          name={icon}
          color={danger ? theme.danger : theme.accent}
          size={21}
        />
      </View>
      <View style={styles.labels}>
        <DashText
          size={15}
          weight="600"
          color={danger ? theme.danger : theme.text}
        >
          {title}
        </DashText>
        <DashText size={11} color={theme.textSecondary}>
          {subtitle}
        </DashText>
      </View>
      <DashText size={23} color={theme.textSecondary}>
        ›
      </DashText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderRadius: 20,
    minHeight: 80,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  labels: { flex: 1, minWidth: 0, gap: 5 },
});
