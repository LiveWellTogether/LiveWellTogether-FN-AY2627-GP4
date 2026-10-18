import { AvatarEditor } from "@/components/avatar-editor";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "@/components/screen";
import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { DashText } from "@/components/dash-text";
import {
  WellnessIcon,
  type WellnessIconName,
} from "@/components/wellness-icon";
import { useTheme } from "@/hooks/use-theme";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";
import { heightFromCm, weightFromKg } from "@/lib/units";
import { ageFromBirthDate } from "@/lib/body";
import { needsParent, DEFAULT_STEP_GOAL } from "@/types/profile";

export default function MeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile } = useAppState();
  const { preferences } = useWellness();
  const theme = useTheme();
  const name = profile.displayName?.trim();
  const age = ageFromBirthDate(profile.birthDate);
  const edit = () => router.push("/profile-edit");
  const tiles: {
    label: string;
    value: string;
    unit?: string;
    icon: WellnessIconName;
  }[] = [
    {
      label: t("dashboard.height"),
      value: profile.heightCm
        ? heightFromCm(profile.heightCm, preferences.heightUnit).toFixed(1)
        : "—",
      unit: preferences.heightUnit,
      icon: "distance",
    },
    {
      label: t("dashboard.weight"),
      value: profile.weightKg
        ? weightFromKg(profile.weightKg, preferences.weightUnit).toFixed(1)
        : "—",
      unit: preferences.weightUnit,
      icon: "person",
    },
    {
      label: t("profileUi.age"),
      value:
        age !== undefined ? String(age) : t("options.age." + profile.ageGroup),
      unit: age !== undefined ? t("profileUi.years") : undefined,
      icon: "home",
    },
    {
      label: t("profileUi.dailyGoal"),
      value: (profile.stepGoal ?? DEFAULT_STEP_GOAL).toLocaleString(),
      unit: t("dashboard.steps"),
      icon: "steps",
    },
  ];
  return (
    <Screen title={t("dashboard.profile")}>
      <View
        style={[styles.hero, { backgroundColor: theme.backgroundSelected }]}
      >
        <View
          pointerEvents="none"
          style={[styles.orbit, { borderColor: theme.accent }]}
        />
        <View style={{ marginBottom: 14 }}>
          <AvatarEditor />
        </View>
        <View
          style={[
            styles.leaf,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <WellnessIcon name="leaf" color={theme.accent} size={19} />
        </View>
      </View>
      <View
        style={[
          styles.identity,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <DashText size={23} weight="800" color={theme.text}>
            {name || t("accountUi.noName")}
          </DashText>
          <DashText size={12} color={theme.textSecondary}>
            {t("profileUi.subtitle")}
          </DashText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("headers.editProfile")}
          onPress={edit}
          style={({ pressed }) => [
            styles.edit,
            {
              backgroundColor: theme.backgroundSelected,
              opacity: pressed ? 0.65 : 1,
            },
          ]}
        >
          <WellnessIcon name="edit" color={theme.accent} size={21} />
        </Pressable>
      </View>
      <DashText
        size={18}
        weight="800"
        color={theme.text}
        accessibilityRole="header"
      >
        {t("profileUi.overview")}
      </DashText>
      <View style={styles.grid}>
        {tiles.map((tile) => (
          <View
            key={tile.label}
            style={[
              styles.tile,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.tileTop}>
              <DashText
                size={12}
                weight="600"
                color={theme.textSecondary}
                style={{ flex: 1 }}
              >
                {tile.label}
              </DashText>
              <WellnessIcon name={tile.icon} color={theme.accent} size={20} />
            </View>
            <View style={styles.value}>
              <DashText
                size={26}
                weight="800"
                color={theme.text}
                style={{ flexShrink: 1 }}
              >
                {tile.value}
              </DashText>
              {tile.unit ? (
                <DashText size={11} color={theme.textSecondary}>
                  {tile.unit}
                </DashText>
              ) : null}
            </View>
          </View>
        ))}
      </View>
      <Card>
        <DashText size={17} weight="700" color={theme.text}>
          {t("accountUi.preferences")}
        </DashText>
        {[
          { label: t("dashboard.sex"), value: t("options.sex." + profile.sex) },
          {
            label: t("profile.budget"),
            value: t("options.budget." + profile.budget),
          },
          {
            label: t("profileUi.activity"),
            value: t("options.exercise." + profile.exercise),
          },
        ].map((item, index) => (
          <View
            key={item.label}
            style={[
              styles.preference,
              { borderTopColor: theme.border, borderTopWidth: index ? 1 : 0 },
            ]}
          >
            <DashText size={12} color={theme.textSecondary}>
              {item.label}
            </DashText>
            <DashText
              size={14}
              weight="600"
              color={theme.text}
              style={{ flexShrink: 1, textAlign: "right" }}
            >
              {item.value}
            </DashText>
          </View>
        ))}
      </Card>
      {needsParent(profile.ageGroup) ? (
        <Card>
          <ThemedText type="smallBold">{t("me.parentTitle")}</ThemedText>
          <ThemedText>{t("me.parentText")}</ThemedText>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 156,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  orbit: {
    position: "absolute",
    width: 230,
    height: 230,
    borderWidth: 1,
    borderRadius: 115,
    top: 35,
    opacity: 0.16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  leaf: {
    position: "absolute",
    top: 25,
    right: "26%",
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-15deg" }],
  },
  identity: {
    marginTop: -42,
    marginHorizontal: 10,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  edit: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    flexGrow: 1,
    flexBasis: "44%",
    minWidth: 110,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    minHeight: 126,
    justifyContent: "space-between",
    gap: 22,
  },
  tileTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  value: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 5,
  },
  preference: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 12,
  },
});
