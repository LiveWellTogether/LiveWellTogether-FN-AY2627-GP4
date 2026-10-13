import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import {
  AGE_GROUPS,
  BUDGETS,
  DIET_NEEDS,
  EXERCISE_PREFERENCES,
  GOALS,
  SEX_OPTIONS,
  SMOKING_OPTIONS,
} from '@/constants/profile-options';
import {
  HEIGHT_RANGE_CM,
  isInRange,
  parseOptionalNumber,
  WEIGHT_RANGE_KG,
} from '@/lib/validation';
import { useAppState } from '@/state/app-state';
import { isBelowMinimumAge, isYouth } from '@/types/profile';

/** Edit the answers from the 3 setup steps (story US1D). Same questions, one page. */
export default function ProfileEditScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, setProfile } = useAppState();

  const [ageGroup, setAgeGroup] = useState([profile.ageGroup]);
  const [sex, setSex] = useState([profile.sex]);
  const [smoking, setSmoking] = useState([profile.smoking]);
  const [goals, setGoals] = useState(profile.goals);
  const [budget, setBudget] = useState([profile.budget]);
  const [dietNeeds, setDietNeeds] = useState(profile.dietNeeds);
  const [exercise, setExercise] = useState([profile.exercise]);
  const [height, setHeight] = useState(profile.heightCm ? String(profile.heightCm) : '');
  const [weight, setWeight] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [saved, setSaved] = useState(false);

  const isAdult = !isYouth(ageGroup[0]);
  const heightValue = parseOptionalNumber(height);
  const weightValue = parseOptionalNumber(weight);
  const bodyValid = !isAdult || (isInRange(heightValue, HEIGHT_RANGE_CM) && isInRange(weightValue, WEIGHT_RANGE_KG));
  const canSave = goals.length > 0 && bodyValid && !isBelowMinimumAge(ageGroup[0]);

  function handleSave() {
    if (!canSave) return;
    setProfile({
      ageGroup: ageGroup[0],
      sex: sex[0] ?? 'prefer_not',
      smoking: smoking[0],
      goals,
      dietNeeds,
      budget: budget[0],
      exercise: exercise[0],
      heightCm: isAdult ? heightValue : undefined,
      weightKg: isAdult ? weightValue : undefined,
    });
    // TODO(api): call PUT /api/profile.
    setSaved(true);
  }

  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  return (
    <Screen title={t('profileEdit.title')} hasTabBar={false}>
      <ThemedText type="smallBold" center>{t('profile.age')}</ThemedText>
      <ChoiceChips choices={AGE_GROUPS} selected={ageGroup} onChange={change(setAgeGroup)} />
      {isBelowMinimumAge(ageGroup[0]) ? (
        <ThemedText type="smallBold" themeColor="danger" center>
          {t('profile.underAgeNote')}
        </ThemedText>
      ) : null}

      <ThemedText type="smallBold" center>{t('profile.sex')}</ThemedText>
      <ChoiceChips choices={SEX_OPTIONS} selected={sex} onChange={change(setSex)} />

      <ThemedText type="smallBold" center>{t('profile.smoking')}</ThemedText>
      <ChoiceChips choices={SMOKING_OPTIONS} selected={smoking} onChange={change(setSmoking)} />

      <ThemedText type="smallBold" center>{t('profile.goals')}</ThemedText>
      <ChoiceChips multiple choices={GOALS} selected={goals} onChange={change(setGoals)} />

      <ThemedText type="smallBold" center>{t('profile.budget')}</ThemedText>
      <ChoiceChips choices={BUDGETS} selected={budget} onChange={change(setBudget)} />

      <ThemedText type="smallBold" center>{t('profile.diet')}</ThemedText>
      <ChoiceChips multiple choices={DIET_NEEDS} selected={dietNeeds} onChange={change(setDietNeeds)} />

      <ThemedText type="smallBold" center>{t('profile.exercise')}</ThemedText>
      <ChoiceChips choices={EXERCISE_PREFERENCES} selected={exercise} onChange={change(setExercise)} />

      {isAdult ? (
        <>
          <ThemedText type="smallBold" center>{t('profile.body')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" center>{t('profile.bodyWhy')}</ThemedText>
          <TextField
            label={t('profile.height')}
            value={height}
            onChangeText={change(setHeight)}
            keyboardType="numeric"
            error={isInRange(heightValue, HEIGHT_RANGE_CM) ? undefined : t('profile.heightError')}
          />
          <TextField
            label={t('profile.weight')}
            value={weight}
            onChangeText={change(setWeight)}
            keyboardType="numeric"
            error={isInRange(weightValue, WEIGHT_RANGE_KG) ? undefined : t('profile.weightError')}
          />
        </>
      ) : null}

      <Button label={t('profileEdit.save')} onPress={handleSave} disabled={!canSave} />
      {saved ? (
        <ThemedText themeColor="accent" center accessibilityLiveRegion="polite">
          {t('profileEdit.saved')}
        </ThemedText>
      ) : null}
      <Button label={t('common.back')} variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
