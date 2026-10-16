import { MetricInfoTitle } from "@/components/metric-info-title";
import { View } from "react-native";
import Svg, { Path, Line, Circle } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { WellnessIcon } from "@/components/wellness-icon";
import type { DashboardColors } from "@/constants/dashboard-theme";

export function CaloriesCard({
  value,
  goal,
  colors,
}: {
  value: number | null;
  goal: number;
  colors: DashboardColors;
}) {
  const { t } = useTranslation();
  const progress =
    goal > 0 && value !== null ? Math.max(0, Math.min(1, value / goal)) : 0;
  const angle = Math.PI * (1 - progress);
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
          title={t("dashboard.calories")}
          metric="calories"
          colors={colors}
        />
        <WellnessIcon name="flame" color={colors.kcal} size={18} />
      </View>
      <View style={{ alignItems: "flex-start" }}>
        <DashText size={9} color={colors.textSecondary}>
          {t("activityProgress.goal")}
        </DashText>
        <DashText size={11} weight="600" color={colors.text}>
          {goal > 0 ? Math.round(goal).toLocaleString() : "—"}{" "}
          {t("dashboard.kcalUnit")}
        </DashText>
      </View>
      <View
        accessible
        accessibilityLabel={`${t("activityProgress.totalCalories")}: ${value === null ? "—" : Math.round(value)}, ${t("activityProgress.goal")}: ${goal > 0 ? Math.round(goal) : "—"} ${t("dashboard.kcalUnit")}`}
        style={{ width: "100%", aspectRatio: 2.1, justifyContent: "flex-end" }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 200 114" aria-hidden>
          {Array.from({ length: 41 }, (_, index) => {
            const a = Math.PI * (1 - index / 40);
            return (
              <Line
                key={index}
                x1={100 + 96 * Math.cos(a)}
                y1={105 - 96 * Math.sin(a)}
                x2={100 + 91 * Math.cos(a)}
                y2={105 - 91 * Math.sin(a)}
                stroke={index / 40 <= progress ? colors.text : colors.border}
                strokeWidth={1}
              />
            );
          })}
          <Path
            d="M 20 105 A 80 80 0 0 1 180 105"
            fill="none"
            stroke={colors.track(colors.kcal)}
            strokeWidth={12}
          />
          <Path
            d="M 20 105 A 80 80 0 0 1 180 105"
            fill="none"
            stroke={colors.kcal}
            strokeWidth={12}
            strokeDasharray={`${progress * Math.PI * 80} ${Math.PI * 80}`}
          />
          <Line
            x1={100}
            y1={105}
            x2={100 + 23 * Math.cos(angle)}
            y2={105 - 23 * Math.sin(angle)}
            stroke={colors.kcal}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Circle cx={100} cy={105} r={5} fill={colors.kcal} />
        </Svg>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "16%",
            alignItems: "center",
          }}
        >
          <DashText size={21} weight="800" color={colors.text}>
            {value === null ? "—" : Math.round(value).toLocaleString()}
          </DashText>
          <DashText size={9} color={colors.textSecondary}>
            {t("dashboard.kcalUnit")}
          </DashText>
        </View>
      </View>
    </View>
  );
}
