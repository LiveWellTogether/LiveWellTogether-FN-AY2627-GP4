import { useTheme } from "@/hooks/use-theme";
import type { SleepSliderProps } from "./sleep-slider.types";
/** Native browser range input supplies keyboard and ARIA behaviour on web. */
export function SleepSlider({
  value,
  onChange,
  label,
  disabled,
}: SleepSliderProps) {
  const theme = useTheme();
  return (
    <input
      type="range"
      min={0}
      max={24}
      step={0.5}
      value={value}
      aria-label={label}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
      style={{ width: "100%", minHeight: 48, accentColor: theme.accent }}
    />
  );
}
