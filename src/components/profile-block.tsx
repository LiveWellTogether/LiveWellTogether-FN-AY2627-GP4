import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChoiceChips } from "@/components/choice-chips";
import { DashText } from "@/components/dash-text";
import { TextField } from "@/components/text-field";
import { MeasurementField } from "@/components/measurement-field";
import { useWellness } from "@/state/wellness-state";
import { heightFromCm, weightFromKg } from "@/lib/units";
import { ThemedText } from "@/components/themed-text";
import type { DashboardColors } from "@/constants/dashboard-theme";
import { SEX_OPTIONS } from "@/constants/profile-options";
import { Spacing } from "@/constants/theme";
import {
  ageFromBirthDate,
  bmi,
  bmiCategory,
  formatBirthDate,
  isValidBirthDate,
  MIN_AGE,
  parseBirthDate,
} from "@/lib/body";
import {
  HEIGHT_RANGE_CM,
  isInRange,
  parseOptionalNumber,
  WEIGHT_RANGE_KG,
} from "@/lib/validation";
import type { Profile } from "@/types/profile";

type Field = "height" | "weight" | "birth" | "sex";

type ProfileBlockProps = {
  profile: Profile;
  colors: DashboardColors;
  onUpdate: (patch: Partial<Profile>) => void;
};

/**
 * Shows height, weight, age and sex. Tapping a value opens a small editor; saving updates the profile,
 * and the Dashboard recalculates BMI and kcal straight away because it reads the same profile.
 */
export function ProfileBlock({ profile, colors, onUpdate }: ProfileBlockProps) {
  const { preferences } = useWellness();
  const { t } = useTranslation();
  const [editing, setEditing] = useState<Field | null>(null);

  const age = ageFromBirthDate(profile.birthDate);
  const bmiValue = bmi(profile.weightKg, profile.heightCm);
  const category = bmiCategory(bmiValue);
  const sexLabel = SEX_OPTIONS.find((o) => o.value === profile.sex)?.labelKey;

  const tiles: { field: Field | null; label: string; value: string }[] = [
    {
      field: "height",
      label: t("dashboard.height"),
      value: profile.heightCm
        ? `${heightFromCm(profile.heightCm, preferences.heightUnit).toFixed(preferences.heightUnit === "ft" ? 2 : 1)} ${t("wellness.unit." + preferences.heightUnit)}`
        : "–",
    },
    {
      field: "weight",
      label: t("dashboard.weight"),
      value: profile.weightKg
        ? `${weightFromKg(profile.weightKg, preferences.weightUnit).toFixed(1)} ${t("wellness.unit." + preferences.weightUnit)}`
        : "–",
    },
    {
      field: "birth",
      label: t("dashboard.age"),
      value: age !== undefined ? `${age} ${t("dashboard.years")}` : "–",
    },
    {
      field: "sex",
      label: t("dashboard.sex"),
      value: sexLabel ? t(sexLabel) : "–",
    },
    {
      field: null,
      label: t("dashboard.bmi"),
      value: bmiValue !== undefined ? bmiValue.toFixed(1) : "–",
    },
  ];

  return (
    <View
      style={[
        styles.block,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <DashText size={17} weight="700" color={colors.text}>
        {t("dashboard.profileTitle")}
      </DashText>
      <DashText size={12} color={colors.textSecondary}>
        {t("dashboard.tapToEdit")}
      </DashText>

      <View style={styles.grid}>
        {tiles.map((tile) => {
          const content = (
            <View
              style={[
                styles.tile,
                { borderColor: colors.border, backgroundColor: colors.soft },
                editing !== null &&
                  editing === tile.field && { borderColor: colors.steps },
              ]}
            >
              <DashText size={12} color={colors.textSecondary}>
                {tile.label}
              </DashText>
              <DashText size={19} weight="700" color={colors.text}>
                {tile.value}
              </DashText>
              {tile.field === null && category ? (
                <DashText size={12} weight="600" color={colors.distance}>
                  {t(`dashboard.bmiCategory.${category}`)}
                </DashText>
              ) : null}
            </View>
          );
          const field = tile.field;
          if (!field) {
            return (
              <View key={tile.label} style={styles.tileWrap}>
                {content}
              </View>
            );
          }
          return (
            <Pressable
              key={tile.label}
              accessibilityRole="button"
              accessibilityLabel={`${tile.label}: ${tile.value}. ${t("dashboard.editTitle", { field: tile.label })}`}
              onPress={() => setEditing(editing === field ? null : field)}
              style={styles.tileWrap}
            >
              {content}
            </Pressable>
          );
        })}
      </View>

      {editing ? (
        <Editor
          key={editing}
          field={editing}
          profile={profile}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            onUpdate(patch);
            setEditing(null);
          }}
        />
      ) : null}
    </View>
  );
}

function Editor({
  field,
  profile,
  onClose,
  onSave,
}: {
  field: Field;
  profile: Profile;
  onClose: () => void;
  onSave: (patch: Partial<Profile>) => void;
}) {
  const { t } = useTranslation();
  const birth = parseBirthDate(profile.birthDate);
  const [text, setText] = useState(
    field === "height"
      ? String(profile.heightCm ?? "")
      : field === "weight"
        ? String(profile.weightKg ?? "")
        : "",
  );
  const [day, setDay] = useState(birth ? String(birth.day) : "");
  const [month, setMonth] = useState(birth ? String(birth.month) : "");
  const [year, setYear] = useState(birth ? String(birth.year) : "");

  if (field === "sex") {
    return (
      <Card>
        <ThemedText type="smallBold">
          {t("dashboard.editTitle", { field: t("dashboard.sex") })}
        </ThemedText>
        <ChoiceChips
          choices={SEX_OPTIONS}
          selected={[profile.sex]}
          onChange={(value) => onSave({ sex: value[0] })}
        />
        <Button
          label={t("dashboard.cancel")}
          variant="secondary"
          onPress={onClose}
        />
      </Card>
    );
  }

  if (field === "birth") {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    const valid = year.length === 4 && isValidBirthDate(y, m, d);
    const newAge = valid
      ? ageFromBirthDate(formatBirthDate(y, m, d))
      : undefined;
    const ok = newAge !== undefined && newAge >= MIN_AGE;
    return (
      <Card>
        <ThemedText type="smallBold">
          {t("dashboard.editTitle", { field: t("dashboard.birthDate") })}
        </ThemedText>
        <View style={styles.dateRow}>
          <View style={styles.dateCell}>
            <TextField
              label={t("setup.day")}
              value={day}
              onChangeText={(v) => setDay(v.replace(/\D/g, "").slice(0, 2))}
              keyboardType="number-pad"
              maxLength={2}
            />
          </View>
          <View style={styles.dateCell}>
            <TextField
              label={t("setup.month")}
              value={month}
              onChangeText={(v) => setMonth(v.replace(/\D/g, "").slice(0, 2))}
              keyboardType="number-pad"
              maxLength={2}
            />
          </View>
          <View style={styles.dateCellWide}>
            <TextField
              label={t("setup.year")}
              value={year}
              onChangeText={(v) => setYear(v.replace(/\D/g, "").slice(0, 4))}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>
        </View>
        {newAge !== undefined && newAge < MIN_AGE ? (
          <ThemedText type="small" themeColor="danger">
            {t("profile.underAgeNote")}
          </ThemedText>
        ) : null}
        {year.length === 4 && day !== "" && month !== "" && !valid ? (
          <ThemedText type="small" themeColor="danger">
            {t("setup.birthError")}
          </ThemedText>
        ) : null}
        <Button
          label={t("dashboard.save")}
          disabled={!ok}
          onPress={() => onSave({ birthDate: formatBirthDate(y, m, d) })}
        />
        <Button
          label={t("dashboard.cancel")}
          variant="secondary"
          onPress={onClose}
        />
      </Card>
    );
  }

  const range = field === "height" ? HEIGHT_RANGE_CM : WEIGHT_RANGE_KG;
  const number = parseOptionalNumber(text);
  const valid = number !== undefined && isInRange(number, range);
  const label =
    field === "height" ? t("dashboard.height") : t("dashboard.weight");
  return (
    <Card>
      <ThemedText type="smallBold">
        {t("dashboard.editTitle", { field: label })}
      </ThemedText>
      <MeasurementField
        kind={field}
        value={text}
        onChangeText={setText}
        error={
          text !== "" && !valid
            ? field === "height"
              ? t("profile.heightError")
              : t("profile.weightError")
            : undefined
        }
      />
      <Button
        label={t("dashboard.save")}
        disabled={!valid}
        onPress={() =>
          onSave(
            field === "height" ? { heightCm: number } : { weightKg: number },
          )
        }
      />
      <Button
        label={t("dashboard.cancel")}
        variant="secondary"
        onPress={onClose}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  block: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    gap: Spacing.two,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  tileWrap: {
    flexGrow: 1,
    flexBasis: "30%",
  },
  tile: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
    minHeight: 88,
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
});
