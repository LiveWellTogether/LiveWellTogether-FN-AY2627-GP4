import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { ChoiceChips } from "@/components/choice-chips";
import { DashText } from "@/components/dash-text";
import { TextField } from "@/components/text-field";
import { dashboardColors } from "@/constants/dashboard-theme";
import { api } from "@/lib/api";
import {
  costSymbol,
  filterRecipes,
  RECIPE_FILTERS,
  type RecipeFilter,
  type RecipeSummary,
} from "@/lib/recipes";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

/** Healthy recipes from the API (picked from TheMealDB), with filters and search. */
export function RecipesList() {
  const { t } = useTranslation();
  const router = useRouter();
  const { settings } = useAppState();
  const { accountId } = useWellness();
  const colors = dashboardColors(settings);
  const [state, setState] = useState<{ list: RecipeSummary[]; error: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  const [filter, setFilter] = useState<RecipeFilter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    api<RecipeSummary[]>("/recipes", { auth: true, accountId })
      .then((list) => active && setState({ list, error: false }))
      .catch(() => active && setState({ list: [], error: true }));
    return () => {
      active = false;
    };
  }, [accountId, retry]);

  if (!state) return <ActivityIndicator accessibilityLabel={t("recipesUi.loading")} />;
  if (state.error)
    return (
      <View style={{ gap: 12 }}>
        <DashText size={14} color={colors.textSecondary}>
          {t("recipesUi.error")}
        </DashText>
        <Button label={t("recipesUi.retry")} onPress={() => {
            setState(null);
            setRetry((n) => n + 1);
          }} />
      </View>
    );

  const shown = filterRecipes(state.list, filter, query);
  return (
    <View style={{ gap: 14 }}>
      <DashText size={13} color={colors.textSecondary}>
        {t("recipesUi.intro")}
      </DashText>
      <TextField
        label={t("recipesUi.search")}
        value={query}
        onChangeText={setQuery}
        placeholder={t("recipesUi.searchHint")}
        autoCorrect={false}
      />
      <ChoiceChips
        choices={RECIPE_FILTERS.map((value) => ({
          value,
          labelKey: "recipesUi.filters." + value,
        }))}
        selected={[filter]}
        onChange={(next) => setFilter((next[0] as RecipeFilter) ?? "all")}
      />
      {shown.length === 0 ? (
        <DashText size={14} color={colors.textSecondary}>
          {t("recipesUi.none")}
        </DashText>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {shown.map((recipe) => (
          <Pressable
            key={recipe.id}
            accessibilityRole="button"
            accessibilityLabel={`${recipe.name}. ${t("recipesUi.cost." + recipe.cost)}. ${t("recipesUi.diet." + recipe.diet)}`}
            onPress={() => router.push({ pathname: "/healthy-recipe/[id]", params: { id: recipe.id } })}
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: "45%",
              minWidth: 150,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.card,
              overflow: "hidden",
              opacity: pressed ? 0.8 : 1,
            })}
          >
            {recipe.imageUrl ? (
              <Image
                source={{ uri: recipe.imageUrl + "/preview" }}
                contentFit="cover"
                accessibilityIgnoresInvertColors
                style={{ width: "100%", aspectRatio: 1.4 }}
              />
            ) : null}
            <View style={{ padding: 10, gap: 4 }}>
              <DashText size={14} weight="700" color={colors.text} numberOfLines={2}>
                {recipe.name}
              </DashText>
              <DashText size={11} color={colors.textSecondary}>
                {costSymbol(recipe.cost)} {t("recipesUi.cost." + recipe.cost)} ·{" "}
                {t("recipesUi.diet." + recipe.diet)}
              </DashText>
            </View>
          </Pressable>
        ))}
      </View>
      <DashText size={11} color={colors.textSecondary}>
        {t("recipesUi.credit")}
      </DashText>
    </View>
  );
}
