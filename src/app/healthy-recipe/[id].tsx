import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { Screen } from "@/components/screen";
import { WellnessIcon } from "@/components/wellness-icon";
import { dashboardColors } from "@/constants/dashboard-theme";
import { api } from "@/lib/api";
import { costSymbol, type Recipe } from "@/lib/recipes";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

/** One healthy recipe: photo, ingredients, steps, and the video and source links. */
export default function HealthyRecipeScreen() {
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings } = useAppState();
  const { accountId } = useWellness();
  const colors = dashboardColors(settings);
  const [state, setState] = useState<{ recipe: Recipe | null; error: boolean } | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!accountId || !id) return;
    let active = true;
    api<Recipe>("/recipes/" + encodeURIComponent(id), { auth: true, accountId })
      .then((recipe) => active && setState({ recipe, error: false }))
      .catch(() => active && setState({ recipe: null, error: true }));
    return () => {
      active = false;
    };
  }, [accountId, id, retry]);

  if (!state) return <Screen title={t("recipesUi.loading")} hasTabBar={false}><ActivityIndicator /></Screen>;
  const recipe = state.recipe;
  if (!recipe)
    return (
      <Screen title={t("recipesUi.notFound")} hasTabBar={false}>
        <Button label={t("recipesUi.retry")} onPress={() => setRetry((n) => n + 1)} />
      </Screen>
    );

  const link = (url: string) => () => void Linking.openURL(url);
  return (
    <Screen title={recipe.name} hasTabBar={false}>
      {recipe.imageUrl ? (
        <Image
          source={{ uri: recipe.imageUrl }}
          contentFit="cover"
          accessibilityLabel={recipe.name}
          style={{ width: "100%", aspectRatio: 1.5, borderRadius: 20 }}
        />
      ) : null}
      <DashText size={13} color={colors.textSecondary}>
        {recipe.area ?? ""}
        {"  "}
        {costSymbol(recipe.cost)} {t("recipesUi.cost." + recipe.cost)} · {t("recipesUi.diet." + recipe.diet)}
      </DashText>
      {i18n.language !== "en" ? (
        <DashText size={12} color={colors.textSecondary}>
          {t("recipesUi.englishOnly")}
        </DashText>
      ) : null}

      {recipe.videoUrl ? (
        <Pressable
          accessibilityRole="link"
          onPress={link(recipe.videoUrl)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            minHeight: 48,
            borderRadius: 24,
            backgroundColor: colors.hero,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <WellnessIcon name="play" size={20} color={colors.onHero} />
          <DashText size={15} weight="800" color={colors.onHero}>
            {t("recipesUi.video")}
          </DashText>
        </Pressable>
      ) : null}

      <DashText size={18} weight="800" color={colors.text} accessibilityRole="header">
        {t("recipesUi.ingredients", { count: recipe.ingredients.length })}
      </DashText>
      <View style={{ gap: 6 }}>
        {recipe.ingredients.map((item, index) => (
          <View key={index} style={{ flexDirection: "row", gap: 8 }}>
            <DashText size={14} color={colors.steps}>•</DashText>
            <DashText size={14} color={colors.text} style={{ flex: 1 }}>
              {item.measure ? `${item.measure} ` : ""}
              {item.name}
            </DashText>
          </View>
        ))}
      </View>

      <DashText size={18} weight="800" color={colors.text} accessibilityRole="header">
        {t("recipesUi.method")}
      </DashText>
      <View style={{ gap: 12 }}>
        {recipe.steps.map((step, index) => (
          <View key={index} style={{ flexDirection: "row", gap: 10 }}>
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.soft,
              }}
            >
              <DashText size={12} weight="800" color={colors.steps}>
                {index + 1}
              </DashText>
            </View>
            <DashText size={14} color={colors.text} style={{ flex: 1, lineHeight: 21 }}>
              {step}
            </DashText>
          </View>
        ))}
      </View>

      <DashText size={11} color={colors.textSecondary}>
        {t("recipesUi.creditDetail", { credit: recipe.credit })}
      </DashText>
      {recipe.sourceUrl ? (
        <Button variant="secondary" label={t("recipesUi.source")} onPress={link(recipe.sourceUrl)} />
      ) : null}
      <DashText size={11} color={colors.textSecondary}>
        {t("recipesUi.disclaimer")}
      </DashText>
    </Screen>
  );
}
