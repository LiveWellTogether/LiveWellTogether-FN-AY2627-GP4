import Svg, { Circle, G } from 'react-native-svg';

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
export function Rings({ rings, size = 160, strokeWidth = 16, gap = 4, accessibilityLabel }: RingsProps) {
  const centre = size / 2;
  return (
    <Svg width={size} height={size} accessibilityLabel={accessibilityLabel} accessibilityRole="image">
      <G rotation={-90} origin={`${centre}, ${centre}`}>
        {rings.map((ring, index) => {
          const radius = centre - strokeWidth / 2 - index * (strokeWidth + gap);
          const circumference = 2 * Math.PI * radius;
          const progress = Math.max(0, Math.min(1, ring.progress));
          return (
            <G key={index}>
              <Circle cx={centre} cy={centre} r={radius} stroke={ring.track} strokeWidth={strokeWidth} fill="none" />
              {progress > 0 ? (
                <Circle
                  cx={centre}
                  cy={centre}
                  r={radius}
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={`${circumference * progress} ${circumference}`}
                  fill="none"
                />
              ) : null}
            </G>
          );
        })}
      </G>
    </Svg>
  );
}
