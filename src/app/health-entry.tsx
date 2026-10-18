import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";
import { SwitchRow } from "@/components/switch-row";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { PendingWellness } from "@/components/pending-wellness";
import { formatTime } from "@/lib/units";
import { validMetric, type Day, type MetricType } from "@/lib/wellness-model";
import { useWellness } from "@/state/wellness-state";

const fields = ["steps", "activeMinutes", "sleepHours"] as const;
export default function HealthEntryScreen() {
  const { t } = useTranslation();
  const { day, loading, error } = useWellness();
  return (
    <Screen
      title={t("wellness.manualTitle")}
      subtitle={t("wellness.manualNote")}
      hasTabBar={false}
    >
      {loading ? (
        <ThemedText>{t("auth.wait")}</ThemedText>
      ) : day ? (
        <ManualForm key={day.date} day={day} />
      ) : (
        <ThemedText>{t("wellness.signIn")}</ThemedText>
      )}
      {error === "network" ? (
        <ThemedText>{t("wellness.offline")}</ThemedText>
      ) : null}
      <PendingWellness />
    </Screen>
  );
}
function ManualForm({ day }: { day: Day }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { save, preferences } = useWellness();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((type) => [
        type,
        String(day.metrics.find((m) => m.type === type)?.value ?? ""),
      ]),
    ),
  );
  const [override, setOverride] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const deviceData = day.metrics.some(
    (m) =>
      fields.includes(m.type as (typeof fields)[number]) &&
      m.source === "device",
  );
  const editable = (type: MetricType) =>
    override || day.metrics.find((m) => m.type === type)?.source !== "device";
  const metrics = fields
    .filter((type) => values[type].trim() !== "" && editable(type))
    .map((type) => ({ type, value: Number(values[type]) }));
  const valid =
    metrics.length > 0 && metrics.every((m) => validMetric(m.type, m.value));
  async function submit() {
    setSubmitted(true);
    if (!valid || busy) {
      if (!metrics.length) setResult("wellness.invalid");
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      setResult(
        "wellness." +
          (await save({
            date: day.date,
            metrics,
            source: "manual",
            overrideDevice: override,
          })),
      );
    } catch {
      setResult("wellness.saveError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <ThemedText center>{day.date}</ThemedText>
      {deviceData ? (
        <Card>
          <ThemedText>{t("wellness.deviceNote")}</ThemedText>
          <SwitchRow
            label={t("wellness.override")}
            value={override}
            onValueChange={setOverride}
          />
        </Card>
      ) : null}
      {fields.map((type) => {
        const metric = day.metrics.find((m) => m.type === type);
        return (
          <Card key={type}>
            <TextField
              label={t("wellness.metric." + type)}
              value={values[type]}
              onChangeText={(value) => {
                setResult(null);
                setValues((v) => ({ ...v, [type]: value }));
              }}
              keyboardType="decimal-pad"
              editable={editable(type) && !busy}
              error={
                submitted &&
                values[type] !== "" &&
                !validMetric(type, Number(values[type]))
                  ? t("wellness.invalid")
                  : undefined
              }
            />
            {metric ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t(
                  metric.source === "device"
                    ? "wellness.fromPhone"
                    : "wellness.manual",
                )}{" "}
                ·{" "}
                {formatTime(
                  new Date(metric.updatedAt),
                  preferences,
                  i18n.language,
                )}
              </ThemedText>
            ) : null}
          </Card>
        );
      })}
      <Button
        label={busy ? t("auth.wait") : t("common.save")}
        onPress={() => void submit()}
        disabled={busy}
      />
      {result ? (
        <ThemedText accessibilityLiveRegion="polite">{t(result)}</ThemedText>
      ) : null}
      <Button
        label={t("common.back")}
        variant="secondary"
        onPress={() => router.back()}
        disabled={busy}
      />
    </>
  );
}
