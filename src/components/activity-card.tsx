import { useState } from "react";
import { useUiScale } from "@/hooks/use-ui-scale";
import { activityRingLayout } from "@/lib/readability";
import { MetricInfoTitle } from "@/components/metric-info-title";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import {
  WellnessIcon,
  type WellnessIconName,
} from "@/components/wellness-icon";
import type { DashboardColors } from "@/constants/dashboard-theme";

/**
 * One card for today's movement: a step ring with calories and distance beside it.
 * Calories and distance are estimated from the steps, so they share one card instead of three.
 */
export function ActivityCard({
  steps,
  stepGoal,
  kcal,
  kcalGoal,
  distance,
  distanceUnit,
  colors,
  distanceColor,
}: {
  steps: number;
  stepGoal: number;
  kcal: number | null;
  kcalGoal: number;
  /** Already converted to the user's unit; null when height is missing. */
  distance: number | null;
  distanceUnit: string;
  colors: DashboardColors;
  distanceColor: string;
}) {
  const { t } = useTranslation();
  const { layoutTextScale } = useUiScale();
  const [availableWidth, setAvailableWidth] = useState(0);
  const stepsText = Math.round(steps).toLocaleString();
  const layout = activityRingLayout(availableWidth, layoutTextScale, stepsText);
  const progress =
    stepGoal > 0 ? Math.max(0, Math.min(1, steps / stepGoal)) : 0;
  const r = 40;
  const circumference = 2 * Math.PI * r;
  const percent = Math.round(progress * 100);
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 14,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <MetricInfoTitle
          title={t("dashboard.activityCard")}
          metric="steps"
          colors={colors}
        />
        <WellnessIcon name="steps" size={18} color={colors.distance} />
      </View>
      <View
        onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
        style={{
          flexDirection: layout.stacked ? "column" : "row",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <View
          accessible
          accessibilityLabel={`${t("dashboard.steps")}: ${Math.round(steps)}, ${t("activityProgress.goal")}: ${Math.round(stepGoal)}`}
          style={{
            width: "100%",
            maxWidth: layout.stacked ? undefined : 160,
            alignItems: "center",
            gap: 8,
          }}
        >
          <Svg width={160} height={160} viewBox="0 0 100 100" aria-hidden>
            <Circle
              cx={50}
              cy={50}
              r={r}
              fill="none"
              stroke={colors.track(colors.distance)}
              strokeWidth={11}
            />
            <Circle
              cx={50}
              cy={50}
              r={r}
              fill="none"
              stroke={colors.distance}
              strokeWidth={11}
              strokeLinecap="round"
              strokeDasharray={`${circumference * progress} ${circumference}`}
              transform="rotate(-90 50 50)"
            />
          </Svg>
          <View
            pointerEvents="none"
            style={{
              position: layout.numberOutside ? "relative" : "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DashText size={20} weight="800" color={colors.text}>
              {stepsText}
            </DashText>
          </View>
        </View>
        <View
          style={{
            flex: layout.stacked ? undefined : 1,
            width: layout.stacked ? "100%" : undefined,
            minWidth: 0,
            gap: 12,
          }}
        >
          <DashText size={14} color={colors.textSecondary}>
            {t("dashboard.stepsOfGoal", {
              goal: Math.round(stepGoal).toLocaleString(),
            })}
          </DashText>
          <Row
            icon="steps"
            color={colors.distance}
            label={t("dashboard.steps")}
            value={`${percent}%`}
            unit={t("dashboard.ofGoal")}
            colors={colors}
          />
          <Row
            icon="flame"
            color={colors.kcal}
            label={t("dashboard.calories")}
            value={kcal === null ? "—" : Math.round(kcal).toLocaleString()}
            unit={
              kcalGoal > 0
                ? `/ ${Math.round(kcalGoal).toLocaleString()} ${t("dashboard.kcalUnit")}`
                : t("dashboard.kcalUnit")
            }
            colors={colors}
          />
          <Row
            icon="distance"
            color={distanceColor}
            label={t("dashboard.distance")}
            value={distance === null ? "—" : distance.toFixed(2)}
            unit={distanceUnit}
            colors={colors}
          />
        </View>
      </View>
    </View>
  );
}

function Row({
  icon,
  color,
  label,
  value,
  unit,
  colors,
}: {
  icon: WellnessIconName;
  color: string;
  label: string;
  value: string;
  unit: string;
  colors: DashboardColors;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value} ${unit}`}
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <WellnessIcon name={icon} size={18} color={color} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <DashText size={11} color={colors.textSecondary}>
          {label}
        </DashText>
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: 4,
          }}
        >
          <DashText size={18} weight="800" color={colors.text}>
            {value}
          </DashText>
          <DashText size={10} color={colors.textSecondary}>
            {unit}
          </DashText>
        </View>
      </View>
    </View>
  );
}
