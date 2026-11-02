import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { ProfileSelect } from "@/components/profile-select";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { weightFromKg, weightToKg } from "@/lib/units";
import { validMetric, type Day, type MetricType } from "@/lib/wellness-model";
import { useWellness } from "@/state/wellness-state";

const fields = [
  "waterMl",
  "breakfast",
  "lunch",
  "dinner",
  "mood",
  "energy",
  "sleepHours",
  "weightKg",
] as const;
export function QuickCheckIn({
  day: initialDay,
  onClose,
}: {
  day: Day;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { save, preferences: currentPreferences } = useWellness();
  // Keep the date and units stable while the user is editing, including at midnight.
  const [day] = useState(initialDay);
  const [preferences] = useState(currentPreferences);
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((type) => {
        const value = day.metrics.find((m) => m.type === type)?.value;
        return [
          type,
          value === undefined
            ? ""
            : String(
                type === "weightKg"
                  ? Number(
                      weightFromKg(value, preferences.weightUnit).toFixed(2),
                    )
                  : value,
              ),
        ];
      }),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const locked = (type: MetricType) =>
    day.metrics.find((m) => m.type === type)?.source === "device";
  const valueFor = (type: MetricType) =>
    type === "weightKg"
      ? weightToKg(Number(draft[type]), preferences.weightUnit)
      : Number(draft[type]);
  function set(type: string, value: string) {
    setMessage(null);
    setDraft((d) => ({ ...d, [type]: value }));
  }
  async function submit() {
    setSubmitted(true);
    const clearWeight =
      draft.weightKg.trim() === "" &&
      !locked("weightKg") &&
      day.metrics.some((metric) => metric.type === "weightKg");
    const metrics = fields
      .filter((type) => draft[type].trim() !== "" && !locked(type))
      .map((type) => ({ type, value: valueFor(type) }));
    if (
      (!metrics.length && !clearWeight) ||
      !metrics.every((m) => validMetric(m.type, m.value))
    ) {
      setMessage("wellness.invalid");
      return;
    }
    setBusy(true);
    try {
      setMessage(
        "wellness." +
          (await save({
            date: day.date,
            source: "manual",
            metrics,
            ...(clearWeight ? { clearWeight: true } : {}),
          })),
      );
    } catch {
      setMessage("wellness.saveError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <BottomSheet title={t("wellness.quickTitle")} onClose={onClose} busy={busy}>
      <ThemedText type="small">
        {day.date} · {t("wellness.quickNote")}
      </ThemedText>
      <ThemedText type="smallBold">
        {t("wellness.waterAmount", { ml: draft.waterMl || "0" })}
      </ThemedText>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button
            label="−250 ml"
            variant="secondary"
            disabled={busy || locked("waterMl")}
            onPress={() =>
              set(
                "waterMl",
                String(Math.max(0, Number(draft.waterMl || 0) - 250)),
              )
            }
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="+250 ml"
            disabled={busy || locked("waterMl")}
            onPress={() =>
              set(
                "waterMl",
                String(Math.min(10000, Number(draft.waterMl || 0) + 250)),
              )
            }
          />
        </View>
      </View>
      {(["breakfast", "lunch", "dinner"] as const).map((type) => (
        <View key={type} style={{ gap: 8 }}>
          <ProfileSelect
            label={t("wellness.metric." + type)}
            disabled={busy || locked(type)}
            selected={draft[type] === "" ? [] : [draft[type]]}
            choices={["0", "1", "2", "3"].map((value) => ({
              value,
              labelKey: "wellness.meal." + value,
            }))}
            onChange={(v) => set(type, v[0] ?? "")}
          />
        </View>
      ))}
      {(["mood", "energy"] as const).map((type) => (
        <View key={type} style={{ gap: 8 }}>
          <ProfileSelect
            label={t("wellness.metric." + type)}
            disabled={busy || locked(type)}
            selected={draft[type] === "" ? [] : [draft[type]]}
            choices={["1", "2", "3", "4", "5"].map((value) => ({
              value,
              label: value,
              labelKey: "wellness." + type + "Rating." + value,
            }))}
            onChange={(v) => set(type, v[0] ?? "")}
          />
        </View>
      ))}
      <ProfileSelect
        label={t("wellness.metric.sleepHours")}
        selected={draft.sleepHours === "" ? [] : [draft.sleepHours]}
        choices={Array.from(
          new Set([
            ...Array.from({ length: 49 }, (_, index) => String(index / 2)),
            ...(draft.sleepHours === "" ? [] : [draft.sleepHours]),
          ]),
        )
          .sort((a, b) => Number(a) - Number(b))
          .map((value) => ({
            value,
            label: `${value} ${t("calendarUi.hours")}`,
          }))}
        onChange={(values) => set("sleepHours", values[0] ?? "")}
        disabled={busy || locked("sleepHours")}
      />
      {(["weightKg"] as const).map((type) => (
        <View key={type}>
          <TextField
            label={
              t("wellness.metric." + type) + " (" + preferences.weightUnit + ")"
            }
            value={draft[type]}
            onChangeText={(v) => set(type, v)}
            keyboardType="decimal-pad"
            editable={!busy && !locked(type)}
            error={
              submitted &&
              draft[type] !== "" &&
              !validMetric(type, valueFor(type))
                ? t("wellness.invalid")
                : undefined
            }
          />
          {locked(type) ? (
            <ThemedText type="small">{t("wellness.fromPhone")}</ThemedText>
          ) : null}
        </View>
      ))}
      <Button
        label={busy ? t("auth.wait") : t("common.save")}
        onPress={() => void submit()}
        disabled={busy}
      />
      {message ? (
        <ThemedText accessibilityLiveRegion="polite">{t(message)}</ThemedText>
      ) : null}
    </BottomSheet>
  );
}
