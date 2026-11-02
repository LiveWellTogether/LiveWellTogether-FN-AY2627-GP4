import type { RefCallback } from "react";
import type { View } from "react-native";

export function useChartVisibility(): {
  ref: RefCallback<View> | undefined;
  visible: boolean;
} {
  return { ref: undefined, visible: true };
}
