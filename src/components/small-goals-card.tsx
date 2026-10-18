import { Pressable, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { DashText } from "@/components/dash-text";
import { WellnessIcon, type WellnessIconName } from "@/components/wellness-icon";
import type { DashboardColors } from "@/constants/dashboard-theme";
import type { SmallGoal } from "@/lib/small-goals";
import type { Streak } from "@/lib/use-streak";

const ICONS: Record<SmallGoal["id"], WellnessIconName> = {
  move: "steps",
  water: "water",
  meals: "leaf",
  sleep: "moon",
  mood: "sparkles",
};

/** Today's three small goals with ticks, plus the check-in streak and the next award. */
export function SmallGoalsCard({
  goals,
  streak,
  colors,
}: {
  goals: SmallGoal[];
  streak: Streak | null;
  colors: DashboardColors;
}) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const locale = i18n.language === "zh-Hant" ? "zh-HK" : "en-GB";
  const format = (params: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, v.toLocaleString(locale)]),
    );
  const doneCount = goals.filter((g) => g.done).length;
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <DashText size={16} weight="800" color={colors.text} accessibilityRole="header">
          {t("smallGoals.title")}
        </DashText>
        <DashText size={12} weight="700" color={colors.steps}>
          {t("smallGoals.progress", { done: doneCount, total: goals.length })}
        </DashText>
      </View>

      {goals.map((goal) => {
        const ratio = goal.target > 0 ? Math.min(1, goal.current / goal.target) : 0;
        return (
          <View
            key={goal.id}
            accessible
            accessibilityLabel={`${t(goal.titleKey, format(goal.params))}. ${t(goal.detailKey, format(goal.params))}${goal.done ? ". " + t("smallGoals.doneLabel") : ""}`}
            style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: goal.done ? colors.steps : colors.soft,
              }}
            >
              <WellnessIcon
                name={goal.done ? "check" : ICONS[goal.id]}
                size={18}
                color={goal.done ? colors.onHero : colors.steps}
              />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <DashText size={14} weight="700" color={colors.text}>
                {t(goal.titleKey, format(goal.params))}
              </DashText>
              <DashText size={12} color={colors.textSecondary}>
                {t(goal.detailKey, format(goal.params))}
              </DashText>
              {!goal.tipOnly ? (
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: colors.track(colors.steps),
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${ratio * 100}%`,
                      height: "100%",
                      backgroundColor: colors.steps,
                    }}
                  />
                </View>
              ) : null}
            </View>
          </View>
        );
      })}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: 12,
          borderRadius: 16,
          backgroundColor: colors.soft,
        }}
      >
        <WellnessIcon name="flame" size={22} color={colors.kcal} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DashText size={14} weight="800" color={colors.text}>
            {streak
              ? t("smallGoals.streak", { count: streak.current })
              : t("smallGoals.streakLoading")}
          </DashText>
          {streak ? (
            <DashText size={11} color={colors.textSecondary}>
              {streak.nextAward
                ? t("smallGoals.nextAward", {
                    days: streak.nextAward - streak.current,
                    award: streak.nextAward,
                  })
                : t("smallGoals.allAwards")}
              {!streak.checkedInToday ? " " + t("smallGoals.keepStreak") : ""}
            </DashText>
          ) : null}
        </View>
        {streak && streak.awards.length ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
            <WellnessIcon name="award" size={18} color={colors.kcal} />
            <DashText size={12} weight="800" color={colors.kcal}>
              {streak.awards[streak.awards.length - 1]}
            </DashText>
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/calendar")}
        style={({ pressed }) => ({
          minHeight: 44,
          borderRadius: 22,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.hero,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <DashText size={14} weight="800" color={colors.onHero}>
          {t("smallGoals.logNow")}
        </DashText>
      </Pressable>
    </View>
  );
}
