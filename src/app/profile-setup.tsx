import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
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
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  HEIGHT_RANGE_CM,
  isInRange,
  parseOptionalNumber,
  WEIGHT_RANGE_KG,
} from '@/lib/validation';
import { useAppState } from '@/state/app-state';
import { isOlderAdult, isYouth, needsParent } from '@/types/profile';

const STEP_COUNT = 3;
const LAST_STEP = STEP_COUNT - 1;
const NHS_QUIT_SMOKING_URL = 'https://www.nhs.uk/better-health/quit-smoking/';

/** Chips hold their selection as string[]; single-choice questions use a one-item list. */
type Draft = {
  ageGroup: string[];
  sex: string[];
  smoking: string[];
  goals: string[];
  dietNeeds: string[];
  budget: string[];
  exercise: string[];
  height: string;
  weight: string;
};

const EMPTY_DRAFT: Draft = {
  ageGroup: [],
  sex: [],
  smoking: [],
  goals: [],
  dietNeeds: [],
  budget: [],
  exercise: [],
  height: '',
  weight: '',
};

function bodyMeasurementsValid(draft: Draft): boolean {
  return (
    isInRange(parseOptionalNumber(draft.height), HEIGHT_RANGE_CM) &&
    isInRange(parseOptionalNumber(draft.weight), WEIGHT_RANGE_KG)
  );
}

function isStepComplete(step: number, draft: Draft): boolean {
  if (step === 0) {
    // Sex is optional; age group, smoking and at least one goal are needed.
    return draft.ageGroup.length === 1 && draft.smoking.length === 1 && draft.goals.length > 0;
  }
  if (step === 1) return draft.budget.length === 1; // diet needs are optional
  return draft.exercise.length === 1 && bodyMeasurementsValid(draft);
}

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setProfile } = useAppState();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);

  const ageGroup = draft.ageGroup[0] ?? '';
  const isAdult = ageGroup !== '' && !isYouth(ageGroup);
  const steps = t('profile.steps', { returnObjects: true }) as unknown as string[];

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleNext() {
    if (step < LAST_STEP) {
      setStep(step + 1);
      return;
    }
    setProfile({
      ageGroup,
      sex: draft.sex[0] ?? 'prefer_not',
      smoking: draft.smoking[0],
      goals: draft.goals,
      dietNeeds: draft.dietNeeds,
      budget: draft.budget[0],
      exercise: draft.exercise[0],
      heightCm: isAdult ? parseOptionalNumber(draft.height) : undefined,
      weightKg: isAdult ? parseOptionalNumber(draft.weight) : undefined,
    });
    // TODO(api): call PUT /api/profile with the draft before navigating.
    router.replace('/home');
  }

  const heightValue = parseOptionalNumber(draft.height);
  const weightValue = parseOptionalNumber(draft.weight);

  return (
    <Screen
      title={steps[step]}
      subtitle={t('profile.stepOf', { current: step + 1, total: STEP_COUNT })}
      hasTabBar={false}>
      <ProgressSegments step={step} />

      {step === 0 && (
        <>
          <ThemedText type="smallBold" center>
            {t('profile.age')}
          </ThemedText>
          <ChoiceChips
            choices={AGE_GROUPS}
            selected={draft.ageGroup}
            onChange={(value) => update('ageGroup', value)}
          />
          {needsParent(ageGroup) && (
            <ThemedText type="small" themeColor="textSecondary" center>
              {t('profile.youthNote')}
            </ThemedText>
          )}
          {isOlderAdult(ageGroup) && (
            <ThemedText type="small" themeColor="textSecondary" center>
              {t('profile.olderTip')}
            </ThemedText>
          )}

          <ThemedText type="smallBold" center>
            {t('profile.sex')}
          </ThemedText>
          <ChoiceChips
            choices={SEX_OPTIONS}
            selected={draft.sex}
            onChange={(value) => update('sex', value)}
          />
          <ThemedText type="small" themeColor="textSecondary" center>
            {t('profile.sexWhy')}
          </ThemedText>

          <ThemedText type="smallBold" center>
            {t('profile.smoking')}
          </ThemedText>
          <ChoiceChips
            choices={SMOKING_OPTIONS}
            selected={draft.smoking}
            onChange={(value) => update('smoking', value)}
          />
          {draft.smoking[0] === 'yes' && (
            <TextLink
              label={t('profile.smokingHelp')}
              onPress={() => void Linking.openURL(NHS_QUIT_SMOKING_URL)}
            />
          )}

          <ThemedText type="smallBold" center>
            {t('profile.goals')}
          </ThemedText>
          <ChoiceChips
            multiple
            choices={GOALS}
            selected={draft.goals}
            onChange={(value) => update('goals', value)}
          />
        </>
      )}

      {step === 1 && (
        <>
          <ThemedText type="smallBold" center>
            {t('profile.budget')}
          </ThemedText>
          <ChoiceChips
            choices={BUDGETS}
            selected={draft.budget}
            onChange={(value) => update('budget', value)}
          />
          <ThemedText type="smallBold" center>
            {t('profile.diet')}
          </ThemedText>
          <ChoiceChips
            multiple
            choices={DIET_NEEDS}
            selected={draft.dietNeeds}
            onChange={(value) => update('dietNeeds', value)}
          />
        </>
      )}

      {step === 2 && (
        <>
          <ThemedText type="smallBold" center>
            {t('profile.exercise')}
          </ThemedText>
          <ChoiceChips
            choices={EXERCISE_PREFERENCES}
            selected={draft.exercise}
            onChange={(value) => update('exercise', value)}
          />
          <ThemedText type="small" themeColor="textSecondary" center>
            {t('profile.exerciseNote')}
          </ThemedText>

          {isAdult && (
            <>
              <ThemedText type="smallBold" center>
                {t('profile.body')}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" center>
                {t('profile.bodyWhy')}
              </ThemedText>
              <TextField
                label={t('profile.height')}
                value={draft.height}
                onChangeText={(value) => update('height', value)}
                keyboardType="numeric"
                error={
                  isInRange(heightValue, HEIGHT_RANGE_CM) ? undefined : t('profile.heightError')
                }
              />
              <TextField
                label={t('profile.weight')}
                value={draft.weight}
                onChangeText={(value) => update('weight', value)}
                keyboardType="numeric"
                error={
                  isInRange(weightValue, WEIGHT_RANGE_KG) ? undefined : t('profile.weightError')
                }
              />
            </>
          )}
        </>
      )}

      <Button
        label={step === LAST_STEP ? t('common.finish') : t('common.next')}
        onPress={handleNext}
        disabled={!isStepComplete(step, draft)}
      />
      {step > 0 && (
        <Button label={t('common.back')} variant="secondary" onPress={() => setStep(step - 1)} />
      )}
    </Screen>
  );
}

function ProgressSegments({ step }: { step: number }) {
  return (
    <View style={styles.progress} accessibilityRole="progressbar">
      {Array.from({ length: STEP_COUNT }, (_, index) => (
        <ProgressSegment key={index} active={index <= step} />
      ))}
    </View>
  );
}

function ProgressSegment({ active }: { active: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: active ? theme.accent : theme.border }]} />
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
});
