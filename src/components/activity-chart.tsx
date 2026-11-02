import { useUiScale } from "@/hooks/use-ui-scale";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useReduceMotion } from "@/hooks/use-reduce-motion";
import { useChartVisibility } from "@/hooks/use-chart-visibility";
import { DashText } from "@/components/dash-text";

export type ChartBar = { label: string; value: number; current?: boolean };
type ActivityChartProps = {
  bars: ChartBar[];
  color: string;
  track: string;
  labelColor: string;
  height?: number;
  compact?: boolean;
  labelEvery?: number;
  accessibilityLabel: string;
};
export function ActivityChart({
  bars,
  color,
  track,
  labelColor,
  height = 96,
  compact = false,
  labelEvery = 1,
  accessibilityLabel,
}: ActivityChartProps) {
  const reduced = useReduceMotion();
  const { layoutTextScale } = useUiScale();
  const [width, setWidth] = useState(0);
  const labelWidth = 40 * layoutTextScale;
  const visibleEvery = Math.max(
    labelEvery,
    width > 0 ? Math.ceil((bars.length * labelWidth) / width) : labelEvery,
  );
  const { ref, visible } = useChartVisibility();
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <View
      ref={ref}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
      >
        <View style={[styles.plot, { height }]}>
          {bars.map((bar, index) => (
            <View
              key={`${bar.label}-${index}`}
              style={[styles.slot, compact && { minWidth: 0 }]}
            >
              <AnimatedBar
                target={Math.max(3, Math.round((bar.value / max) * height))}
                color={bar.value > 0 ? color : track}
                opacity={bar.current ? 1 : 0.85}
                index={index}
                reduced={reduced}
                visible={visible}
              />
            </View>
          ))}
        </View>
        <View style={styles.axis}>
          {bars.map((bar, index) => (
            <View
              key={`${bar.label}-axis-${index}`}
              style={[styles.slot, compact && { minWidth: 0 }]}
            >
              {index % visibleEvery === 0 ? (
                <DashText
                  size={10}
                  color={labelColor}
                  numberOfLines={1}
                  style={[styles.axisText, { width: labelWidth }]}
                >
                  {bar.label}
                </DashText>
              ) : null}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
function AnimatedBar({
  target,
  color,
  opacity,
  index,
  reduced,
  visible,
}: {
  target: number;
  color: string;
  opacity: number;
  index: number;
  reduced: boolean | null;
  visible: boolean;
}) {
  const value = useSharedValue(0);
  useEffect(() => {
    if (reduced === null || !visible) return;
    value.set(
      withDelay(
        reduced ? 0 : Math.min(index, 8) * 25,
        withTiming(target, {
          duration: reduced ? 0 : 700,
          easing: Easing.out(Easing.cubic),
        }),
      ),
    );
    return () => cancelAnimation(value);
  }, [target, index, reduced, visible, value]);
  const animatedStyle = useAnimatedStyle(() => ({ height: value.value }));
  return (
    <Animated.View
      style={[styles.bar, { backgroundColor: color, opacity }, animatedStyle]}
    />
  );
}
const styles = StyleSheet.create({
  plot: { flexDirection: "row", alignItems: "flex-end" },
  slot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 1,
  },
  bar: { width: "100%", maxWidth: 14, borderRadius: 6 },
  axis: {
    flexDirection: "row",
    marginTop: 8,
    minHeight: 24,
    paddingBottom: 4,
    alignItems: "flex-start",
  },
  axisText: { width: 40, textAlign: "center" },
});
