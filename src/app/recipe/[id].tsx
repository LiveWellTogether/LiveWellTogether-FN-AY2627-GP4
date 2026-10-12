import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { RECIPES } from '@/data/recipes';
import { formatCost } from '@/lib/format';
import { useAppState } from '@/state/app-state';

export default function RecipeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addMeal, favourites, toggleFavourite } = useAppState();
  const recipe = RECIPES.find((item) => item.id === id);

  if (!recipe) {
    return (
      <Screen title={t('recipe.notFound')} hasTabBar={false}>
        <Button label={t('recipe.backToMeals')} onPress={() => router.replace('/meals')} />
      </Screen>
    );
  }

  const ingredients = t(`recipes.${recipe.id}.ingredients`, { returnObjects: true }) as unknown as string[];
  const steps = t(`recipes.${recipe.id}.steps`, { returnObjects: true }) as unknown as string[];

  function handleAdd() {
    if (!recipe) return;
    addMeal({
      kind: 'recipe',
      recipeId: recipe.id,
      cost: recipe.costPerPortion,
      vegPortions: recipe.vegPortions,
    });
    router.push('/meal-log');
  }

  return (
    <Screen
      title={t(`recipes.${recipe.id}.name`)}
      subtitle={t('meals.perPortion', {
        cost: formatCost(recipe.costPerPortion),
        minutes: recipe.minutes,
      })}
      hasTabBar={false}>
      {recipe.carbon === 'low' ? <Badge label={t('meals.lowCarbon')} tone="accent" /> : null}

      <Card>
        <ThemedText type="smallBold">{t('recipe.ingredients')}</ThemedText>
        {ingredients.map((item) => (
          <ThemedText key={item}>{`•  ${item}`}</ThemedText>
        ))}
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('recipe.method')}</ThemedText>
        {steps.map((step, index) => (
          <ThemedText key={step}>{`${index + 1}. ${step}`}</ThemedText>
        ))}
      </Card>

      <ThemedText type="small" themeColor="textSecondary" center>
        {t('recipe.allergyNote')}
      </ThemedText>

      <Button label={t('recipe.add')} onPress={handleAdd} />
      <Button
        label={
          favourites.includes(recipe.id)
            ? `♥ ${t('recipe.removeFavourite')}`
            : t('recipe.addFavourite')
        }
        variant="secondary"
        onPress={() => toggleFavourite(recipe.id)}
      />
    </Screen>
  );
}
