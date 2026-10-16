import { useEffect } from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useReduceMotion } from "@/hooks/use-reduce-motion";
import { useChartVisibility } from "@/hooks/use-chart-visibility";

const MovingPath = Animated.createAnimatedComponent(Path);

/** Decorative weightlifter, anchored to the real BMI marker. */
export function BmiLifter({
  color,
  accent,
}: {
  color: string;
  accent: string;
}) {
  const reduced = useReduceMotion();
  const { ref, visible } = useChartVisibility();
  const lift = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(lift);
    if (reduced === false && visible)
      lift.set(
        withRepeat(
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.cubic) }),
          -1,
          true,
        ),
      );
    else lift.set(0);
    return () => cancelAnimation(lift);
  }, [lift, reduced, visible]);
  const arms = useAnimatedProps(() => {
    const y = 22 - lift.value * 14;
    return { d: `M20 25 13 26 10 ${y} M24 25 31 26 34 ${y}` };
  });
  const weights = useAnimatedProps(() => {
    const y = 22 - lift.value * 14;
    return {
      d: `M4 ${y}h12 M6 ${y - 4}v8 M9 ${y - 5}v10 M28 ${y}h12 M31 ${y - 5}v10 M34 ${y - 4}v8`,
    };
  });
  return (
    <View
      ref={ref}
      accessible={false}
      pointerEvents="none"
      style={{ width: 44, height: 52 }}
    >
      <Svg width={44} height={52} viewBox="0 0 44 52" aria-hidden>
        <Circle cx={22} cy={17} r={5} fill={accent} />
        <Path
          d="M22 25v13m0 0-7 11m7-11 7 11"
          stroke={color}
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
        />
        <MovingPath
          animatedProps={arms}
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <MovingPath
          animatedProps={weights}
          stroke={accent}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
