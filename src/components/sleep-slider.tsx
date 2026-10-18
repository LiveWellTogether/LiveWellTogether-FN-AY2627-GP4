import Slider from "@react-native-community/slider";
import type { SleepSliderProps } from "./sleep-slider.types";
export function SleepSlider({
  value,
  onChange,
  label,
  disabled,
}: SleepSliderProps) {
  return (
    <Slider
      minimumValue={0}
      maximumValue={24}
      step={0.5}
      value={value}
      accessibilityValue={{ min: 0, max: 24, now: value }}
      accessibilityLabel={label}
      onValueChange={onChange}
      disabled={disabled}
    />
  );
}
