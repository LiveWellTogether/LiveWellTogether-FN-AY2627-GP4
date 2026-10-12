import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatCost } from '@/lib/format';
import { useAppState, type MealEntry } from '@/state/app-state';

const WATER_GOAL = 6;
const VEG_GOAL = 5; // NHS "5 A Day"

export default function MealLogScreen() {
  const { t } = useTranslation();
  const { mealLog, addMeal, updateMealLabel, removeMeal } = useAppState();
  const [customName, setCustomName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  function startEdit(entry: MealEntry) {
    setEditingId(entry.id);
    setEditText(entry.label ?? '');
  }

  function saveEdit() {
    const label = editText.trim();
    if (editingId && label) updateMealLabel(editingId, label);
    setEditingId(null);
  }

  const spend = mealLog.reduce((total, entry) => total + entry.cost, 0);
  const vegPortions = mealLog.reduce((total, entry) => total + entry.vegPortions, 0);
  const glasses = mealLog.filter((entry) => entry.kind === 'water').length;

  function entryName(entry: MealEntry): string {
    if (entry.kind === 'water') return t('mealLog.waterName');
    if (entry.kind === 'veg') return t('mealLog.vegName');
    if (entry.kind === 'recipe' && entry.recipeId) return t(`recipes.${entry.recipeId}.name`);
    return entry.label ?? '';
  }

  function handleAddCustom() {
    const label = customName.trim();
    if (!label) return;
    addMeal({ kind: 'custom', label, cost: 0, vegPortions: 0 });
    setCustomName('');
  }

  return (
    <Screen title={t('mealLog.title')} subtitle={t('mealLog.subtitle')} hasTabBar={false}>
      <Card>
        <ThemedText type="smallBold">
          {t('mealLog.fruitVeg', { n: vegPortions, goal: VEG_GOAL })}
        </ThemedText>
        <ProgressBar value={vegPortions} max={VEG_GOAL} label={t('mealLog.fruitVegLabel')} />
        <ThemedText type="smallBold">{t('mealLog.water', { n: glasses, goal: WATER_GOAL })}</ThemedText>
        <ProgressBar value={glasses} max={WATER_GOAL} label={t('mealLog.waterLabel')} />
        <ThemedText type="small" themeColor="textSecondary">
          {t('mealLog.spend', { cost: formatCost(spend) })}
        </ThemedText>
      </Card>

      <ThemedText type="smallBold" center>
        {t('mealLog.quickAdd')}
      </ThemedText>
      <View style={styles.quickRow}>
        <View style={styles.quickButton}>
          <Button
            label={t('mealLog.addWater')}
            variant="secondary"
            onPress={() => addMeal({ kind: 'water', cost: 0, vegPortions: 0 })}
          />
        </View>
        <View style={styles.quickButton}>
          <Button
            label={t('mealLog.addVeg')}
            variant="secondary"
            onPress={() => addMeal({ kind: 'veg', cost: 0, vegPortions: 1 })}
          />
        </View>
      </View>

      <TextField
        label={t('mealLog.other')}
        value={customName}
        onChangeText={setCustomName}
        placeholder={t('mealLog.otherPlaceholder')}
        returnKeyType="done"
        onSubmitEditing={handleAddCustom}
      />
      <Button
        label={t('common.add')}
        onPress={handleAddCustom}
        disabled={customName.trim().length === 0}
      />

      <ThemedText type="smallBold" center>
        {t('mealLog.logged', { n: mealLog.length })}
      </ThemedText>
      {mealLog.length === 0 ? (
        <Card>
          <ThemedText center>{t('mealLog.empty')}</ThemedText>
        </Card>
      ) : null}
      {mealLog.map((entry) => (
        <Card key={entry.id}>
          {editingId === entry.id ? (
            <>
              <TextField
                label={t('mealLog.editField')}
                value={editText}
                onChangeText={setEditText}
                returnKeyType="done"
                onSubmitEditing={saveEdit}
              />
              <Button label={t('common.save')} onPress={saveEdit} disabled={editText.trim().length === 0} />
              <Button label={t('common.cancel')} variant="secondary" onPress={() => setEditingId(null)} />
            </>
          ) : (
            <ThemedText type="smallBold">{entryName(entry)}</ThemedText>
          )}
          {entry.cost > 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              {formatCost(entry.cost)}
            </ThemedText>
          ) : null}
          {entry.kind === 'custom' && editingId !== entry.id ? (
            <Button
              label={t('common.edit')}
              variant="secondary"
              accessibilityLabel={t('mealLog.editLabel', { name: entryName(entry) })}
              onPress={() => startEdit(entry)}
            />
          ) : null}
          <Button
            label={t('common.remove')}
            variant="secondary"
            accessibilityLabel={t('mealLog.removeLabel', { name: entryName(entry) })}
            onPress={() => removeMeal(entry.id)}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  quickButton: {
    flex: 1,
  },
});
