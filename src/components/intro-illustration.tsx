import { View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useTheme } from "@/hooks/use-theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

/** Local vector artwork for the introduction; decorative rather than actual health data. */
export function IntroIllustration({
  scene,
  height = 210,
}: {
  scene: "activity" | "goals" | "comfort";
  /** Drawing height; the intro shrinks it on short screens so the page fits without scrolling. */
  height?: number;
}) {
  const theme = useTheme();
  const green = theme.accent;
  const dark = useColorScheme() === "dark";
  const orange = dark ? "#FF9D00" : "#B95124";
  const peach = dark ? "#3E3026" : "#FFE5D2";
  return (
    <View
      style={{ width: "100%", marginVertical: 6 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height={height} viewBox="0 0 320 240" aria-hidden>
        <Circle cx={160} cy={124} r={96} fill={theme.backgroundSelected} />
        <Circle cx={260} cy={66} r={7} fill="#FFB58A" />
        <Circle cx={54} cy={173} r={5} fill={green} />
        <Path
          d="M51 66h12m-6-6v12M262 177h12m-6-6v12"
          stroke={green}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {scene === "activity" ? (
          <G>
            <Rect
              x={94}
              y={28}
              width={132}
              height={188}
              rx={25}
              fill={theme.backgroundElement}
              stroke={theme.border}
              strokeWidth={2}
            />
            <Rect
              x={139}
              y={40}
              width={42}
              height={5}
              rx={3}
              fill={theme.border}
            />
            <Circle
              cx={160}
              cy={107}
              r={37}
              fill="none"
              stroke={theme.backgroundSelected}
              strokeWidth={11}
            />
            <Path
              d="M160 70a37 37 0 1 1-35 49"
              fill="none"
              stroke={green}
              strokeWidth={11}
              strokeLinecap="round"
            />
            <Path
              d="m153 107 6 6 13-15"
              fill="none"
              stroke={green}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {[20, 31, 23, 40, 33, 47].map((height, i) => (
              <Rect
                key={i}
                x={116 + i * 15}
                y={193 - height}
                width={9}
                height={height}
                rx={4}
                fill={i === 5 ? orange : green}
                opacity={0.75}
              />
            ))}
          </G>
        ) : scene === "goals" ? (
          <G>
            <Rect
              x={80}
              y={43}
              width={160}
              height={164}
              rx={22}
              fill={theme.backgroundElement}
              stroke={theme.border}
              strokeWidth={2}
            />
            <Rect x={126} y={30} width={68} height={27} rx={10} fill={green} />
            {[86, 127, 168].map((y, i) => (
              <G key={y}>
                <Circle
                  cx={110}
                  cy={y}
                  r={11}
                  fill={theme.backgroundSelected}
                />
                <Path
                  d={`m104 ${y} 4 4 8-9`}
                  stroke={green}
                  strokeWidth={2.5}
                  fill="none"
                  strokeLinecap="round"
                />
                <Rect
                  x={136}
                  y={y - 7}
                  width={72 - i * 9}
                  height={6}
                  rx={3}
                  fill={green}
                  opacity={0.7}
                />
                <Rect
                  x={136}
                  y={y + 5}
                  width={55}
                  height={5}
                  rx={3}
                  fill={theme.border}
                />
              </G>
            ))}
            <Circle cx={241} cy={179} r={27} fill={peach} />
            <Path
              d="m241 162 4 11 12 1-9 8 3 11-10-6-10 6 3-11-9-8 12-1Z"
              fill={orange}
            />
          </G>
        ) : (
          <G>
            <Rect
              x={74}
              y={57}
              width={172}
              height={131}
              rx={24}
              fill={theme.backgroundElement}
              stroke={theme.border}
              strokeWidth={2}
            />
            <Circle cx={160} cy={83} r={11} fill={green} />
            <Path
              d="M125 111h70m-35-7v32m0 0-24 33m24-33 24 33"
              stroke={green}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <Circle cx={76} cy={65} r={25} fill={peach} />
            <Path
              d="m65 73 10-21 10 21m-16-7h12"
              stroke={orange}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
            />
            <Circle
              cx={245}
              cy={185}
              r={29}
              fill={theme.backgroundSelected}
              stroke={theme.border}
            />
            <Circle
              cx={245}
              cy={185}
              r={16}
              stroke={green}
              strokeWidth={2}
              fill="none"
            />
            <Path
              d="M229 185h32m-16-16c-10 8-10 24 0 32m0-32c10 8 10 24 0 32"
              stroke={green}
              strokeWidth={2}
              fill="none"
            />
          </G>
        )}
      </Svg>
    </View>
  );
}
