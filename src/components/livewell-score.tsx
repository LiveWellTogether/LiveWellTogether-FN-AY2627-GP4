import { useUiScale } from "@/hooks/use-ui-scale";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { WellnessIcon } from "@/components/wellness-icon";
import { DashText } from "@/components/dash-text";
import { BottomSheet } from "@/components/bottom-sheet";
import { Card } from "@/components/card";
import { Rings } from "@/components/ring";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import type { Day } from "@/lib/wellness-model";

export function LiveWellScore({
  day,
  pending,
  onAiPress,
  aiOpen = false,
}: {
  day: Day;
  pending: boolean;
  onAiPress?: () => void;
  aiOpen?: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { layoutTextScale } = useUiScale();
  const [availableWidth, setAvailableWidth] = useState(0);
  const stacked = availableWidth < 340 || layoutTextScale > 1.2;
  const scoreSize = 144;
  const scoreOutside = layoutTextScale > 1.5;
  const [details, setDetails] = useState(false);
  const score = day.score;
  const reason = score.parts
    .filter((p) => p.ratio !== null)
    .sort((a, b) => (a.ratio ?? 0) - (b.ratio ?? 0))[0];
  return (
    <Card>
      <View
        onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
        style={{
          flexDirection: stacked ? "column" : "row",
          alignItems: "center",
          justifyContent: "flex-start",
          minHeight: 180,
          gap: 16,
        }}
      >
        <View
          style={{
            width: stacked ? "100%" : scoreSize,
            flexShrink: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: scoreOutside ? "100%" : scoreSize,
              height: scoreOutside ? undefined : scoreSize,
              alignItems: "center",
              justifyContent: "center",
            }}
            accessible
            accessibilityLabel={
              score.value === null
                ? t("wellness.noScore")
                : t("wellness.scoreAccessible", {
                    value: score.value,
                    reason: reason ? t("wellness.part." + reason.id) : "",
                  })
            }
          >
            <Rings
              size={scoreSize}
              strokeWidth={9}
              rings={[
                {
                  progress: (score.value ?? 0) / 100,
                  color: theme.accent,
                  track: theme.border,
                },
              ]}
              accessibilityLabel={t("wellness.scoreTitle")}
            />
            <View
              style={{
                position: scoreOutside ? "relative" : "absolute",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: scoreOutside ? undefined : "100%",
              }}
            >
              <DashText size={26} weight="800" color={theme.text}>
                {score.value === null ? "—" : String(score.value)}
              </DashText>
              <DashText size={11} color={theme.textSecondary}>
                / 100
              </DashText>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("wellness.breakdown")}
            onPress={() => setDetails(true)}
            style={({ pressed }) => ({
              minHeight: 48,
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <DashText
              size={11}
              weight="600"
              color={theme.accent}
              style={{ textAlign: "center" }}
            >
              {t("wellness.breakdown")}
            </DashText>
          </Pressable>
        </View>
        <View
          style={{
            flex: stacked ? undefined : 1,
            width: stacked ? "100%" : undefined,
            minWidth: 0,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ThemedText type="smallBold" style={{ flex: 1 }}>
              {t("wellness.scoreTitle")}
              {pending ? " · " + t("wellness.preview") : ""}
            </ThemedText>
            {onAiPress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("aiPreview.button")}
                accessibilityState={{ expanded: aiOpen }}
                onPress={onAiPress}
                style={({ pressed }) => ({
                  minWidth: 64,
                  minHeight: 48,
                  paddingHorizontal: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  opacity: pressed ? 0.65 : 1,
                })}
              >
                <WellnessIcon name="sparkles" size={23} color={theme.accent} />
                <DashText size={16} weight="800" color={theme.accent}>
                  AI
                </DashText>
              </Pressable>
            ) : null}
          </View>
          <DashText size={13} color={theme.text}>
            {score.value === null
              ? t("wellness.noScore")
              : score.change === null
                ? t("wellness.noPrevious")
                : t("wellness.scoreChange", {
                    value: (score.change > 0 ? "+" : "") + score.change,
                  })}
          </DashText>
          <DashText size={11} color={theme.textSecondary}>
            {t("wellness.prototype")}
          </DashText>
        </View>
      </View>
      {details ? (
        <BottomSheet
          title={t("wellness.breakdown")}
          onClose={() => setDetails(false)}
        >
          <ThemedText>{t("wellness.reweight")}</ThemedText>
          {score.parts.map((part) => (
            <Card key={part.id}>
              <ThemedText type="smallBold">
                {t("wellness.part." + part.id)} · {part.weight}%
              </ThemedText>
              <ThemedText>
                {part.ratio === null
                  ? t("wellness.missing")
                  : t("wellness.contribution", {
                      points: part.contribution.toFixed(1),
                      weight: part.effectiveWeight.toFixed(1),
                    })}
              </ThemedText>
              <ThemedText type="small">
                {t("wellness.explain." + part.id)}
              </ThemedText>
              {score.previous !== null ? (
                <ThemedText type="small">
                  {t("wellness.partChange", {
                    value: (
                      score.changes.find((c) => c.id === part.id)?.difference ??
                      0
                    ).toFixed(1),
                  })}
                </ThemedText>
              ) : null}
            </Card>
          ))}
          <ThemedText type="small">{t("wellness.prototype")}</ThemedText>
        </BottomSheet>
      ) : null}
    </Card>
  );
}
