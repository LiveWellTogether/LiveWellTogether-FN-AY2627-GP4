import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TextField } from "@/components/text-field";
import {
  heightFromCm,
  heightToCm,
  weightFromKg,
  weightToKg,
} from "@/lib/units";
import { useWellness } from "@/state/wellness-state";

type Props = {
  kind: "height" | "weight";
  value: string;
  onChangeText: (metric: string) => void;
  error?: string;
};
export function MeasurementField(props: Props) {
  const { preferences } = useWellness();
  const unit =
    props.kind === "height" ? preferences.heightUnit : preferences.weightUnit;
  return <Input key={unit} {...props} unit={unit} />;
}
function Input({
  kind,
  value,
  onChangeText,
  error,
  unit,
}: Props & { unit: "kg" | "lb" | "cm" | "ft" }) {
  const { t } = useTranslation();
  const from = (n: number) =>
    kind === "height"
      ? heightFromCm(n, unit === "ft" ? "ft" : "cm")
      : weightFromKg(n, unit === "lb" ? "lb" : "kg");
  const to = (n: number) =>
    kind === "height"
      ? heightToCm(n, unit === "ft" ? "ft" : "cm")
      : weightToKg(n, unit === "lb" ? "lb" : "kg");
  const [text, setText] = useState(
    value === "" ? "" : String(Number(from(Number(value)).toFixed(2))),
  );
  return (
    <TextField
      testID={`setup-${kind}`}
      label={t("dashboard." + kind) + " (" + t("wellness.unit." + unit) + ")"}
      value={text}
      keyboardType="decimal-pad"
      onChangeText={(next) => {
        setText(next);
        onChangeText(next.trim() === "" ? "" : String(to(Number(next))));
      }}
      error={error ? t("wellness.invalid") : undefined}
    />
  );
}
