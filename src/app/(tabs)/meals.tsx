import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { ChoiceChips } from '@/components/choice-chips';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { DIET_NEEDS, PRICE_LIMITS } from '@/constants/profile-options';
import { Spacing } from '@/constants/theme';
import { RECIPES } from '@/data/recipes';
import { formatCost } from '@/lib/format';
import { useAppState } from '@/state/app-state';

export default function MealsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, settings, favourites } = useAppState();
  const [query, setQuery] = useState('');
  const [lowCarbonOnly, setLowCarbonOnly] = useState(false);
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [diets, setDiets] = useState<string[]>(profile.dietNeeds);
  const [priceLimit, setPriceLimit] = useState<string[]>([profile.budget === 'tight' ? '2' : 'any']);

  const maxCost = priceLimit[0] === 'any' ? Infinity : Number(priceLimit[0]);
  const text = query.trim().toLowerCase();

  const results = RECIPES.filter(
    (recipe) =>
      t(`recipes.${recipe.id}.name`).toLowerCase().includes(text) &&
      diets.every((diet) => recipe.suitableFor.includes(diet)) &&
      recipe.costPerPortion < maxCost &&
      (!lowCarbonOnly || recipe.carbon === 'low') &&
      (!favouritesOnly || favourites.includes(recipe.id)),
  );

  return (
    <Screen title={t('meals.title')} subtitle={t('meals.subtitle')}>
      {/* Simple mode hides the filters. The list is already matched to the user's profile. */}
      {settings.simpleMode ? null : (
        <>
          <TextField
            label={t('meals.search')}
            value={query}
            onChangeText={setQuery}
            placeholder={t('meals.searchPlaceholder')}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <ThemedText type="smallBold" center>
            {t('meals.priceTitle')}
          </ThemedText>
          <ChoiceChips choices={PRICE_LIMITS} selected={priceLimit} onChange={setPriceLimit} />

          <ThemedText type="smallBold" center>
            {t('meals.dietTitle')}
          </ThemedText>
          <ChoiceChips multiple choices={DIET_NEEDS} selected={diets} onChange={setDiets} />

          <SwitchRow
            label={t('meals.lowCarbonOnly')}
            value={lowCarbonOnly}
            onValueChange={setLowCarbonOnly}
          />
          <SwitchRow
            label={t('meals.favouritesOnly')}
            value={favouritesOnly}
            onValueChange={setFavouritesOnly}
          />
        </>
      )}

      <ThemedText type="small" themeColor="textSecondary" center>
        {t('meals.count', { n: results.length })}
      </ThemedText>

      {results.length === 0 ? (
        <Card>
          <ThemedText center>{t('meals.empty')}</ThemedText>
        </Card>
      ) : null}

      {results.map((recipe) => {
        const name = t(`recipes.${recipe.id}.name`);
        const summary = t('meals.perPortion', {
          cost: formatCost(recipe.costPerPortion),
          minutes: recipe.minutes,
        });
        return (
          <Card
            key={recipe.id}
            accessibilityLabel={`${name}, ${summary}`}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}>
            <ThemedText type="smallBold">
              {favourites.includes(recipe.id) ? `♥ ${name}` : name}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {summary}
            </ThemedText>
            <View style={styles.badges}>
              {recipe.carbon === 'low' ? <Badge label={t('meals.lowCarbon')} tone="accent" /> : null}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
});
