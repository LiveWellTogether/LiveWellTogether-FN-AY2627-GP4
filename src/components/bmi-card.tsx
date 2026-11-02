import { useState } from "react";
import { Pressable, View } from "react-native";
import { BottomSheet } from "@/components/bottom-sheet";
import { ThemedText } from "@/components/themed-text";
import { useTranslation } from "react-i18next";
import { DashText } from "@/components/dash-text";
import { WellnessIcon } from "@/components/wellness-icon";
import { BmiLifter } from "@/components/bmi-lifter";
import { bmi, bmiCategory } from "@/lib/body";
import { weightFromKg } from "@/lib/units";
import type { DashboardColors } from "@/constants/dashboard-theme";

export function BmiCard({
  heightCm,
  profileWeight,
  todayWeight,
  age,
  weightUnit,
  colors,
}: {
  heightCm?: number;
  profileWeight?: number;
  todayWeight?: number;
  age?: number;
  weightUnit: "kg" | "lb";
  colors: DashboardColors;
}) {
  const { t } = useTranslation();
  const [infoOpen, setInfoOpen] = useState(false);
  const daily =
    todayWeight !== undefined &&
    Number.isFinite(todayWeight) &&
    todayWeight > 0;
  const weight = daily ? todayWeight : profileWeight;
  const value = bmi(weight, heightCm);
  const adult = age !== undefined && age >= 20;
  const category = adult ? bmiCategory(value) : undefined;
  const position = Math.max(
    0,
    Math.min(100, (((value ?? 15) - 15) / 25) * 100),
  );
  return (
    <View
      style={{
        padding: 16,
        gap: 12,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <View style={{ flex: 1, gap: 5 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <DashText size={14} weight="700" color={colors.text}>
              {t("dashboard.bmi")}
            </DashText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("dashboard.bmiInfoTitle")}
              accessibilityState={{ expanded: infoOpen }}
              onPress={() => setInfoOpen(true)}
              style={({ pressed }) => ({
                minWidth: 44,
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: colors.textSecondary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <DashText size={8} weight="800" color={colors.textSecondary}>
                  !
                </DashText>
              </View>
            </Pressable>
          </View>
          <DashText size={11} color={colors.textSecondary}>
            {value === undefined
              ? t("setup.bmiEmpty")
              : t(
                  daily
                    ? "dashboard.bmiTodayWeight"
                    : "dashboard.bmiProfileWeight",
                  {
                    value: weightFromKg(weight!, weightUnit).toFixed(1),
                    unit: weightUnit,
                  },
                )}
          </DashText>
        </View>
        <View style={{ alignItems: "flex-end", gap: 3 }}>
          <DashText size={30} weight="800" color={colors.text}>
            {value === undefined ? "—" : value.toFixed(1)}
          </DashText>
          {category ? (
            <DashText size={11} weight="600" color={colors.steps}>
              {t("dashboard.bmiCategory." + category)}
            </DashText>
          ) : null}
        </View>
        <WellnessIcon name="person" size={24} color={colors.steps} />
      </View>
      {adult && value !== undefined ? (
        <View style={{ gap: 5 }}>
          <View style={{ paddingTop: 58, paddingBottom: 4 }}>
            <View
              style={{
                position: "absolute",
                top: 4,
                left: `${position}%`,
                marginLeft: -22,
              }}
            >
              <BmiLifter color={colors.steps} accent={colors.steps} />
            </View>
            <View style={{ flexDirection: "row", gap: 3, height: 7 }}>
              {[
                { flex: 3.5, color: colors.distance },
                { flex: 6.5, color: colors.steps },
                { flex: 5, color: colors.kcal },
                { flex: 10, color: "#E85D6A" },
              ].map((segment, index) => (
                <View
                  key={index}
                  style={{
                    flex: segment.flex,
                    backgroundColor: segment.color,
                    borderRadius: 4,
                  }}
                />
              ))}
            </View>
            <View
              style={{
                position: "absolute",
                top: 54,
                left: `${position}%`,
                marginLeft: -5,
                width: 10,
                height: 15,
                borderRadius: 5,
                backgroundColor: colors.text,
                borderWidth: 2,
                borderColor: colors.card,
              }}
            />
          </View>
          <View style={{ height: 14 }}>
            {[
              { text: "15", at: 0 },
              { text: "18.5", at: 14 },
              { text: "25", at: 40 },
              { text: "30", at: 60 },
              { text: "40", at: 100 },
            ].map((tick) => (
              <DashText
                key={tick.text}
                size={9}
                color={colors.textSecondary}
                style={{
                  position: "absolute",
                  left: `${tick.at}%`,
                  marginLeft: tick.at === 0 ? 0 : tick.at === 100 ? -14 : -9,
                }}
              >
                {tick.text}
              </DashText>
            ))}
          </View>
        </View>
      ) : null}
      <DashText size={10} color={colors.textSecondary}>
        {t("setup.bmiNote")}
      </DashText>
      {infoOpen ? (
        <BottomSheet
          title={t("dashboard.bmiInfoTitle")}
          onClose={() => setInfoOpen(false)}
        >
          <ThemedText>{t("dashboard.bmiInfoBody")}</ThemedText>
          <ThemedText>{t("dashboard.bmiInfoWeight")}</ThemedText>
          <ThemedText>{t("dashboard.bmiInfoAge")}</ThemedText>
          <ThemedText type="small">{t("setup.bmiNote")}</ThemedText>
        </BottomSheet>
      ) : null}
    </View>
  );
}
