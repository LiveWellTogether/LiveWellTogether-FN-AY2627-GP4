import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from "expo-router/ui";
import { useTranslation } from "react-i18next";
import { Pressable, View, StyleSheet } from "react-native";

import { DashText } from "./dash-text";
import { WellnessIcon, type WellnessIconName } from "./wellness-icon";

import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useUiScale } from "@/hooks/use-ui-scale";

export default function AppTabs() {
  const { t } = useTranslation();

  return (
    <Tabs>
      <TabSlot style={{ height: "100%" }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/home" asChild>
            <TabButton icon="home">{t("tabs.home")}</TabButton>
          </TabTrigger>
          <TabTrigger name="calendar" href="/calendar" asChild>
            <TabButton icon="calendar">{t("calendarUi.title")}</TabButton>
          </TabTrigger>
          <TabTrigger name="progress" href="/progress" asChild>
            <TabButton icon="chart">{t("activityProgress.title")}</TabButton>
          </TabTrigger>
          <TabTrigger name="me" href="/me" asChild>
            <TabButton icon="person" hidden>
              {t("tabs.me")}
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({
  children,
  isFocused,
  icon,
  hidden,
  ...props
}: TabTriggerSlotProps & { icon: WellnessIconName; hidden?: boolean }) {
  const colors = useTheme();
  const { minTap } = useUiScale();
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tabButtonView,
        hidden && { display: "none" },
        {
          minHeight: minTap,
          backgroundColor: isFocused
            ? colors.backgroundSelected
            : "transparent",
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <WellnessIcon
        name={icon}
        color={isFocused ? colors.accent : colors.textSecondary}
        size={22}
      />
      <DashText
        size={11}
        weight="700"
        color={isFocused ? colors.accent : colors.textSecondary}
      >
        {children}
      </DashText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const colors = useTheme();
  return (
    <View {...props} style={styles.tabListContainer}>
      <View
        style={[
          styles.innerContainer,
          { backgroundColor: colors.background, borderColor: colors.border },
        ]}
      >
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: Spacing.three,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  innerContainer: {
    padding: 8,
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: Math.min(MaxContentWidth, 420),
    boxShadow: "0 8px 30px rgba(25, 57, 44, 0.12)",
  },
  tabButtonView: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 20,
  },
});
