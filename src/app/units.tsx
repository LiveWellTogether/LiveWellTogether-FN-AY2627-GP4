import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChoiceChips } from "@/components/choice-chips";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { validTimeZone, type UnitPreferences } from "@/lib/units";
import { useWellness } from "@/state/wellness-state";

export default function UnitsScreen() {
  const { t } = useTranslation();
  const { preferences, loading } = useWellness();
  return (
    <Screen
      title={t("wellness.unitsTitle")}
      subtitle={t("wellness.unitsNote")}
      hasTabBar={false}
    >
      {loading ? (
        <ThemedText>{t("auth.wait")}</ThemedText>
      ) : (
        <UnitsForm initial={preferences} />
      )}
    </Screen>
  );
}
function UnitsForm({ initial }: { initial: UnitPreferences }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { savePreferences } = useWellness();
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const options = {
    weightUnit: ["kg", "lb"],
    heightUnit: ["cm", "ft"],
    distanceUnit: ["km", "mi"],
    timeFormat: ["12", "24"],
  } as const;
  async function submit() {
    if (!validTimeZone(draft.timeZone)) return;
    setBusy(true);
    try {
      setResult("wellness." + (await savePreferences(draft)));
    } catch {
      setResult("wellness.saveError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {Object.entries(options).map(([key, values]) => (
        <Card key={key}>
          <ThemedText type="smallBold">{t("wellness." + key)}</ThemedText>
          <ChoiceChips
            disabled={busy}
            choices={values.map((value) => ({
              value,
              labelKey: "wellness.unit." + value,
            }))}
            selected={[draft[key as keyof UnitPreferences]]}
            onChange={(value) => {
              setResult(null);
              setDraft((d) => ({ ...d, [key]: value[0] }));
            }}
          />
        </Card>
      ))}
      <TextField
        label={t("wellness.timeZone")}
        value={draft.timeZone}
        editable={!busy}
        onChangeText={(timeZone) => setDraft((d) => ({ ...d, timeZone }))}
        autoCapitalize="none"
        error={
          !validTimeZone(draft.timeZone) ? t("wellness.zoneError") : undefined
        }
      />
      <Button
        label={busy ? t("auth.wait") : t("common.save")}
        onPress={() => void submit()}
        disabled={busy || !validTimeZone(draft.timeZone)}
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
