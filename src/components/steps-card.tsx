import { MetricInfoTitle } from "@/components/metric-info-title";
import { View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { WellnessIcon } from "@/components/wellness-icon";
import type { DashboardColors } from "@/constants/dashboard-theme";

export function StepsCard({
  value,
  goal,
  colors,
}: {
  value: number;
  goal: number;
  colors: DashboardColors;
}) {
  const { t } = useTranslation();
  const progress = goal > 0 ? Math.max(0, Math.min(1, value / goal)) : 0;
  const circumference = 2 * Math.PI * 35;
  const arc = circumference * 0.75;
  return (
    <View
      style={{
        flex: 1,
        minWidth: 140,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 12,
        gap: 6,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 5,
          flexWrap: "wrap",
        }}
      >
        <MetricInfoTitle
          title={t("dashboard.steps")}
          metric="steps"
          colors={colors}
        />
        <WellnessIcon name="steps" size={18} color={colors.distance} />
      </View>
      <View style={{ alignItems: "flex-start" }}>
        <DashText size={9} color={colors.textSecondary}>
          {t("activityProgress.goal")}
        </DashText>
        <DashText size={11} weight="600" color={colors.text}>
          {Math.round(goal).toLocaleString()} {t("dashboard.steps")}
        </DashText>
      </View>
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          justifyContent: "center",
        }}
      >
        <View
          accessible
          accessibilityLabel={`${t("dashboard.steps")}: ${Math.round(value)}, ${t("activityProgress.goal")}: ${Math.round(goal)}`}
          style={{ width: 116, height: 90, alignSelf: "center" }}
        >
          <Svg
            width={90}
            height={90}
            style={{ marginLeft: 26 }}
            viewBox="0 0 100 100"
            aria-hidden
          >
            <Circle
              cx={50}
              cy={50}
              r={35}
              fill="none"
              stroke={colors.track(colors.distance)}
              strokeWidth={15}
              strokeDasharray={`${arc} ${circumference}`}
              transform="rotate(225 50 50)"
            />
            <Circle
              cx={50}
              cy={50}
              r={35}
              fill="none"
              stroke={colors.distance}
              strokeWidth={15}
              strokeDasharray={`${arc * progress} ${circumference}`}
              transform="rotate(225 50 50)"
            />
            {Array.from({ length: 10 }, (_, index) => {
              const angle = ((225 + index * 30) * Math.PI) / 180;
              return (
                <Line
                  key={index}
                  x1={50 + 42 * Math.cos(angle)}
                  y1={50 + 42 * Math.sin(angle)}
                  x2={50 + 46 * Math.cos(angle)}
                  y2={50 + 46 * Math.sin(angle)}
                  stroke={colors.textSecondary}
                  strokeWidth={1}
                />
              );
            })}
          </Svg>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 72,
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <DashText size={18} weight="800" color={colors.text}>
              {Math.round(value).toLocaleString()}
            </DashText>
          </View>
        </View>
      </View>
    </View>
  );
}
