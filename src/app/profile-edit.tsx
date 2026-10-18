import { View } from "react-native";
import { AvatarEditor } from "@/components/avatar-editor";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TextField } from "@/components/text-field";
import { Button } from "@/components/button";
import { ProfileSelect } from "@/components/profile-select";
import { Screen } from "@/components/screen";
import { MeasurementField } from "@/components/measurement-field";
import { ThemedText } from "@/components/themed-text";
import {
  AGE_GROUPS,
  BUDGETS,
  DIET_NEEDS,
  EXERCISE_PREFERENCES,
  GOALS,
  SEX_OPTIONS,
  SMOKING_OPTIONS,
} from "@/constants/profile-options";
import {
  HEIGHT_RANGE_CM,
  isInRange,
  parseOptionalNumber,
  WEIGHT_RANGE_KG,
} from "@/lib/validation";
import { useAppState } from "@/state/app-state";
import { pushProfile } from "@/lib/profile-sync";
import { isBelowMinimumAge, isYouth } from "@/types/profile";

/** Edit the answers from the 3 setup steps (story US1D). Same questions, one page. */
export default function ProfileEditScreen() {
  const { hydrated } = useAppState();
  const { t } = useTranslation();
  if (!hydrated)
    return (
      <Screen title={t("profileEdit.title")} hasTabBar={false}>
        <ThemedText>{t("profileSelect.loading")}</ThemedText>
      </Screen>
    );
  return <ProfileEditForm />;
}

function ProfileEditForm() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, setProfile } = useAppState();

  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [ageGroup, setAgeGroup] = useState([profile.ageGroup]);
  const [sex, setSex] = useState([profile.sex]);
  const [smoking, setSmoking] = useState([profile.smoking]);
  const [goals, setGoals] = useState(profile.goals);
  const [budget, setBudget] = useState([profile.budget]);
  const [dietNeeds, setDietNeeds] = useState(profile.dietNeeds);
  const [exercise, setExercise] = useState([profile.exercise]);
  const [height, setHeight] = useState(
    profile.heightCm ? String(profile.heightCm) : "",
  );
  const [weight, setWeight] = useState(
    profile.weightKg ? String(profile.weightKg) : "",
  );
  const [saved, setSaved] = useState(false);

  const isAdult = !isYouth(ageGroup[0]);
  const heightValue = parseOptionalNumber(height);
  const weightValue = parseOptionalNumber(weight);
  const bodyValid =
    !isAdult ||
    (isInRange(heightValue, HEIGHT_RANGE_CM) &&
      isInRange(weightValue, WEIGHT_RANGE_KG));
  const canSave = bodyValid && !isBelowMinimumAge(ageGroup[0]);

  function handleSave() {
    if (!canSave) return;
    setProfile({
      ...profile,
      displayName: displayName.trim(),
      ageGroup: ageGroup[0],
      sex: sex[0] ?? "prefer_not",
      smoking: smoking[0],
      goals,
      dietNeeds,
      budget: budget[0],
      exercise: exercise[0],
      heightCm: isAdult ? heightValue : undefined,
      weightKg: isAdult ? weightValue : undefined,
    });
    void pushProfile({
      displayName: displayName.trim(),
      heightCm: isAdult ? heightValue : undefined,
      weightKg: isAdult ? weightValue : undefined,
      sex: sex[0],
    });
    setSaved(true);
  }

  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  return (
    <Screen title={t("profileEdit.title")} hasTabBar={false}>
      <View style={{ alignItems: "center" }}>
        <AvatarEditor />
      </View>
      <TextField
        label={t("accountUi.displayName")}
        value={displayName}
        onChangeText={change(setDisplayName)}
        maxLength={60}
        autoComplete="name"
      />
      <ProfileSelect
        label={t("profile.age")}
        choices={AGE_GROUPS}
        selected={ageGroup}
        onChange={change(setAgeGroup)}
      />
      {isBelowMinimumAge(ageGroup[0]) ? (
        <ThemedText type="smallBold" themeColor="danger" center>
          {t("profile.underAgeNote")}
        </ThemedText>
      ) : null}

      <ProfileSelect
        label={t("profile.sex")}
        choices={SEX_OPTIONS}
        selected={sex}
        onChange={change(setSex)}
      />

      <ProfileSelect
        label={t("profile.smoking")}
        choices={SMOKING_OPTIONS}
        selected={smoking}
        onChange={change(setSmoking)}
      />

      <ProfileSelect
        label={t("profile.goals")}
        multiple
        choices={GOALS}
        selected={goals}
        onChange={change(setGoals)}
      />

      <ProfileSelect
        label={t("profile.budget")}
        choices={BUDGETS}
        selected={budget}
        onChange={change(setBudget)}
      />

      <ProfileSelect
        label={t("profile.diet")}
        multiple
        choices={DIET_NEEDS}
        selected={dietNeeds}
        onChange={change(setDietNeeds)}
      />

      <ProfileSelect
        label={t("profile.exercise")}
        choices={EXERCISE_PREFERENCES}
        selected={exercise}
        onChange={change(setExercise)}
      />

      {isAdult ? (
        <>
          <ThemedText type="smallBold" center>
            {t("profile.body")}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" center>
            {t("profile.bodyWhy")}
          </ThemedText>
          <MeasurementField
            kind="height"
            value={height}
            onChangeText={change(setHeight)}
            error={
              isInRange(heightValue, HEIGHT_RANGE_CM)
                ? undefined
                : t("profile.heightError")
            }
          />
          <MeasurementField
            kind="weight"
            value={weight}
            onChangeText={change(setWeight)}
            error={
              isInRange(weightValue, WEIGHT_RANGE_KG)
                ? undefined
                : t("profile.weightError")
            }
          />
        </>
      ) : null}

      <Button
        label={t("profileEdit.save")}
        onPress={handleSave}
        disabled={!canSave}
      />
      {saved ? (
        <ThemedText themeColor="accent" center accessibilityLiveRegion="polite">
          {t("profileEdit.saved")}
        </ThemedText>
      ) : null}
      <Button
        label={t("common.back")}
        variant="secondary"
        onPress={() => router.back()}
      />
    </Screen>
  );
}
