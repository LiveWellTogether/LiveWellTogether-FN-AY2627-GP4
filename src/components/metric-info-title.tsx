import { useState } from "react";
import { Pressable, View } from "react-native";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { ThemedText } from "@/components/themed-text";
import { BottomSheet } from "@/components/bottom-sheet";
import type { DashboardColors } from "@/constants/dashboard-theme";

export function MetricInfoTitle({
  title,
  metric,
  colors,
}: {
  title: string;
  metric: "steps" | "calories" | "distance" | "heartRate" | "water" | "sleep";
  colors: DashboardColors;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
        gap: 3,
      }}
    >
      <DashText
        size={12}
        weight="600"
        color={colors.text}
        style={{ flexShrink: 1 }}
      >
        {title}
      </DashText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("dashboard.metricInfoLabel", { title })}
        accessibilityState={{ expanded: open }}
        // A small button with a large hitSlop: still a 48 point touch area, but it leaves
        // room for the title in a narrow tile.
        hitSlop={12}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          minWidth: 24,
          minHeight: 24,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <View
          style={{
            width: 11,
            height: 11,
            borderRadius: 5.5,
            borderWidth: 1,
            borderColor: colors.textSecondary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <DashText
            decorative
            allowFontScaling={false}
            size={8}
            weight="800"
            color={colors.textSecondary}
          >
            !
          </DashText>
        </View>
      </Pressable>
      {open ? (
        <BottomSheet title={title} onClose={() => setOpen(false)}>
          <ThemedText>{t("dashboard.metricInfo." + metric)}</ThemedText>
        </BottomSheet>
      ) : null}
    </View>
  );
}
