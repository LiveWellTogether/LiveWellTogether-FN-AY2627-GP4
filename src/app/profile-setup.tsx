import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChoiceChips } from "@/components/choice-chips";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { MeasurementField } from "@/components/measurement-field";
import { ThemedText } from "@/components/themed-text";
import {
  ACTIVITY_PREFS,
  FREQUENCIES,
  MAIN_GOALS,
  SEX_OPTIONS,
  STEP_GOALS,
} from "@/constants/profile-options";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  ageFromBirthDate,
  bmi,
  bmiCategory,
  formatBirthDate,
  isValidBirthDate,
  MIN_AGE,
} from "@/lib/body";
import {
  HEIGHT_RANGE_CM,
  isInRange,
  parseOptionalNumber,
  WEIGHT_RANGE_KG,
} from "@/lib/validation";
import { pushProfile } from "@/lib/profile-sync";
import { useAppState } from "@/state/app-state";
import { DEFAULT_STEP_GOAL } from "@/types/profile";

const STEP_COUNT = 2;
const LAST_STEP = STEP_COUNT - 1;

/** Chips hold their selection as string[]; single-choice questions use a one-item list. */
type Draft = {
  day: string;
  month: string;
  year: string;
  sex: string[];
  height: string;
  weight: string;
  activityPrefs: string[];
  weeklyFrequency: string[];
  mainGoal: string[];
  stepGoal: string[];
};

const EMPTY_DRAFT: Draft = {
  day: "",
  month: "",
  year: "",
  sex: [],
  height: "",
  weight: "",
  activityPrefs: [],
  weeklyFrequency: [],
  mainGoal: [],
  stepGoal: [String(DEFAULT_STEP_GOAL)],
};

function birthParts(draft: Draft) {
  return {
    day: Number(draft.day),
    month: Number(draft.month),
    year: Number(draft.year),
  };
}

function birthDateValid(draft: Draft): boolean {
  const { day, month, year } = birthParts(draft);
  return draft.year.length === 4 && isValidBirthDate(year, month, day);
}

function isStepComplete(step: number, draft: Draft): boolean {
  if (step === 0) {
    const { day, month, year } = birthParts(draft);
    const age = birthDateValid(draft)
      ? ageFromBirthDate(formatBirthDate(year, month, day))
      : undefined;
    const height = parseOptionalNumber(draft.height);
    const weight = parseOptionalNumber(draft.weight);
    return (
      age !== undefined &&
      age >= MIN_AGE &&
      draft.sex.length === 1 &&
      height !== undefined &&
      weight !== undefined &&
      isInRange(height, HEIGHT_RANGE_CM) &&
      isInRange(weight, WEIGHT_RANGE_KG)
    );
  }
  return (
    draft.activityPrefs.length > 0 &&
    draft.weeklyFrequency.length === 1 &&
    draft.mainGoal.length === 1 &&
    draft.stepGoal.length === 1
  );
}

/** First sign-in only: step 1 asks about the body, step 2 asks for four short preferences. */
export default function ProfileSetupScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { updateProfile } = useAppState();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);

  const steps = t("setup.steps", {
    returnObjects: true,
  }) as unknown as string[];

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  const { day, month, year } = birthParts(draft);
  const dateFilled =
    draft.day !== "" && draft.month !== "" && draft.year.length === 4;
  const dateOk = birthDateValid(draft);
  const birthDate = dateOk ? formatBirthDate(year, month, day) : undefined;
  const age = ageFromBirthDate(birthDate);
  const tooYoung = age !== undefined && age < MIN_AGE;

  const heightValue = parseOptionalNumber(draft.height);
  const weightValue = parseOptionalNumber(draft.weight);
  const bmiValue = bmi(weightValue, heightValue);
  const category = bmiCategory(bmiValue);

  function handleNext() {
    if (step < LAST_STEP) {
      setStep(step + 1);
      return;
    }
    const profilePatch = {
      birthDate,
      sex: draft.sex[0],
      heightCm: heightValue,
      weightKg: weightValue,
      activityPrefs: draft.activityPrefs,
      weeklyFrequency: draft.weeklyFrequency[0],
      mainGoal: draft.mainGoal[0],
      stepGoal: Number(draft.stepGoal[0]),
      setupDone: true,
    };
    updateProfile(profilePatch);
    void pushProfile(profilePatch);
    router.replace("/home");
  }

  return (
    <Screen
      title={steps[step]}
      subtitle={t("profile.stepOf", { current: step + 1, total: STEP_COUNT })}
      hasTabBar={false}
    >
      <ProgressSegments step={step} />

      {step === 0 && (
        <>
          <ThemedText type="smallBold" center>
            {t("setup.birthTitle")}
          </ThemedText>
          <View style={styles.dateRow}>
            <View style={styles.dateCell}>
              <TextField
                testID="setup-day"
                label={t("setup.day")}
                value={draft.day}
                onChangeText={(value) =>
                  update("day", value.replace(/\D/g, "").slice(0, 2))
                }
                keyboardType="number-pad"
                maxLength={2}
                placeholder="DD"
              />
            </View>
            <View style={styles.dateCell}>
              <TextField
                testID="setup-month"
                label={t("setup.month")}
                value={draft.month}
                onChangeText={(value) =>
                  update("month", value.replace(/\D/g, "").slice(0, 2))
                }
                keyboardType="number-pad"
                maxLength={2}
                placeholder="MM"
              />
            </View>
            <View style={styles.dateCellWide}>
              <TextField
                testID="setup-year"
                label={t("setup.year")}
                value={draft.year}
                onChangeText={(value) =>
                  update("year", value.replace(/\D/g, "").slice(0, 4))
                }
                keyboardType="number-pad"
                maxLength={4}
                placeholder="YYYY"
              />
            </View>
          </View>
          {dateFilled && !dateOk ? (
            <ThemedText type="small" themeColor="danger" center>
              {t("setup.birthError")}
            </ThemedText>
          ) : null}
          {age !== undefined && !tooYoung ? (
            <ThemedText type="smallBold" themeColor="accent" center>
              {t("setup.ageResult", { age })}
            </ThemedText>
          ) : null}
          {tooYoung ? (
            <ThemedText type="smallBold" themeColor="danger" center>
              {t("profile.underAgeNote")}
            </ThemedText>
          ) : null}

          <ThemedText type="smallBold" center>
            {t("setup.sexTitle")}
          </ThemedText>
          <ChoiceChips
            choices={SEX_OPTIONS}
            selected={draft.sex}
            onChange={(value) => update("sex", value)}
          />

          <ThemedText type="smallBold" center>
            {t("setup.bodyTitle")}
          </ThemedText>
          {/* Side by side, so the step fits on one phone screen. */}
          <View style={styles.dateRow}>
            <View style={styles.dateCell}>
              <MeasurementField
                kind="height"
                value={draft.height}
                onChangeText={(value) => update("height", value)}
                error={
                  draft.height !== "" && !isInRange(heightValue, HEIGHT_RANGE_CM)
                    ? t("profile.heightError")
                    : undefined
                }
              />
            </View>
            <View style={styles.dateCell}>
              <MeasurementField
                kind="weight"
                value={draft.weight}
                onChangeText={(value) => update("weight", value)}
                error={
                  draft.weight !== "" && !isInRange(weightValue, WEIGHT_RANGE_KG)
                    ? t("profile.weightError")
                    : undefined
                }
              />
            </View>
          </View>

          <Card>
            {bmiValue !== undefined && category ? (
              <View style={styles.bmiRow}>
                <ThemedText type="smallBold">{t("setup.bmiTitle")}</ThemedText>
                <ThemedText type="subtitle" maxFontSizeMultiplier={1.2}>
                  {bmiValue.toFixed(1)}
                </ThemedText>
                <ThemedText type="smallBold" themeColor="accent">
                  {t(`dashboard.bmiCategory.${category}`)}
                </ThemedText>
              </View>
            ) : (
              <>
                <ThemedText type="smallBold">{t("setup.bmiTitle")}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t("setup.bmiEmpty")}
                </ThemedText>
              </>
            )}
            <ThemedText type="small" themeColor="textSecondary">
              {t("setup.bmiNote")}
            </ThemedText>
          </Card>
        </>
      )}

      {step === 1 && (
        <>
          <ThemedText type="small" themeColor="textSecondary" center>
            {t("setup.prefsIntro")}
          </ThemedText>
          <ThemedText type="smallBold" center>
            {t("setup.activities")}
          </ThemedText>
          <ChoiceChips
            multiple
            choices={ACTIVITY_PREFS}
            selected={draft.activityPrefs}
            onChange={(value) => update("activityPrefs", value)}
          />
          <ThemedText type="smallBold" center>
            {t("setup.frequency")}
          </ThemedText>
          <ChoiceChips
            choices={FREQUENCIES}
            selected={draft.weeklyFrequency}
            onChange={(value) => update("weeklyFrequency", value)}
          />
          <ThemedText type="smallBold" center>
            {t("setup.mainGoal")}
          </ThemedText>
          <ChoiceChips
            choices={MAIN_GOALS}
            selected={draft.mainGoal}
            onChange={(value) => update("mainGoal", value)}
          />
          <ThemedText type="smallBold" center>
            {t("setup.stepGoal")}
          </ThemedText>
          <ChoiceChips
            choices={STEP_GOALS}
            selected={draft.stepGoal}
            onChange={(value) => update("stepGoal", value)}
          />
        </>
      )}

      <Button
        label={step === LAST_STEP ? t("common.finish") : t("common.next")}
        onPress={handleNext}
        disabled={!isStepComplete(step, draft)}
      />
      {step > 0 && (
        <Button
          label={t("common.back")}
          variant="secondary"
          onPress={() => setStep(step - 1)}
        />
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
    <View
      style={[
        styles.segment,
        { backgroundColor: active ? theme.accent : theme.border },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: "row",
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  dateRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  dateCell: {
    flex: 1,
  },
  dateCellWide: {
    flex: 1.4,
  },
  bmiRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: Spacing.two,
  },
});
