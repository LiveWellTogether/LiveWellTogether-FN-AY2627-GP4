import { View } from "react-native";
import { useChartVisibility } from "@/hooks/use-chart-visibility";
import Svg, { Circle, G } from "react-native-svg";
import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useReduceMotion } from "@/hooks/use-reduce-motion";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function RingArc({
  centre,
  radius,
  strokeWidth,
  ring,
  reduced,
  visible,
}: {
  centre: number;
  radius: number;
  strokeWidth: number;
  ring: RingSpec;
  reduced: boolean | null;
  visible: boolean;
}) {
  const value = useSharedValue(0);
  const circumference = 2 * Math.PI * radius;
  const target = Number.isFinite(ring.progress)
    ? Math.max(0, Math.min(1, ring.progress))
    : 0;
  useEffect(() => {
    if (reduced === null || !visible) return;
    value.set(
      withTiming(target, {
        duration: reduced ? 0 : 800,
        easing: Easing.out(Easing.cubic),
      }),
    );
    return () => cancelAnimation(value);
  }, [target, reduced, value, visible]);
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - value.value),
    opacity: value.value > 0 ? 1 : 0,
  }));
  return (
    <AnimatedCircle
      cx={centre}
      cy={centre}
      r={radius}
      stroke={ring.color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={[circumference, circumference]}
      animatedProps={animatedProps}
      fill="none"
    />
  );
}

export type RingSpec = {
  /** 0 to 1. Values above 1 show a full ring. */
  progress: number;
  color: string;
  track: string;
};

type RingsProps = {
  /** Outer ring first. */
  rings: RingSpec[];
  size?: number;
  strokeWidth?: number;
  gap?: number;
  accessibilityLabel: string;
};

/** Concentric progress rings, drawn with SVG. */
export function Rings({
  rings,
  size = 160,
  strokeWidth = 16,
  gap = 4,
  accessibilityLabel,
}: RingsProps) {
  const { ref, visible } = useChartVisibility();
  const centre = size / 2;
  const reduced = useReduceMotion();
  return (
    <View ref={ref} style={{ width: size, height: size }}>
      <Svg
        width={size}
        height={size}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="image"
      >
        <G transform={`rotate(-90 ${centre} ${centre})`}>
          {rings.map((ring, index) => {
            const radius =
              centre - strokeWidth / 2 - index * (strokeWidth + gap);
            return (
              <G key={index}>
                <Circle
                  cx={centre}
                  cy={centre}
                  r={radius}
                  stroke={ring.track}
                  strokeWidth={strokeWidth}
                  fill="none"
                />
                <RingArc
                  visible={visible}
                  centre={centre}
                  radius={radius}
                  strokeWidth={strokeWidth}
                  ring={ring}
                  reduced={reduced}
                />
              </G>
            );
          })}
        </G>
      </Svg>
    </View>
  );
}
