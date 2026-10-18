import Svg, { Circle, Path } from "react-native-svg";

export type WellnessIconName =
  | "heart"
  | "water"
  | "sparkles"
  | "leaf"
  | "steps"
  | "flame"
  | "distance"
  | "refresh"
  | "home"
  | "person"
  | "settings"
  | "chart"
  | "edit"
  | "moon"
  | "bell"
  | "globe"
  | "shield"
  | "document"
  | "exit"
  | "trash"
  | "camera"
  | "calendar"
  | "check"
  | "award"
  | "compass"
  | "book"
  | "people"
  | "play";

/** Small shared line icons, rendered locally on web and native without a font download. */
export function WellnessIcon({
  name,
  color,
  size = 22,
}: {
  name: WellnessIconName;
  color: string;
  size?: number;
}) {
  const paths: Record<WellnessIconName, string> = {
    heart:
      "M12 21 3.5 12.5a5.5 5.5 0 0 1 8-7.5l.5.5.5-.5a5.5 5.5 0 0 1 8 7.5L12 21Z",
    water: "M5 3h14l-2 18H7L5 3ZM6 10c2-2 4 2 6 0s4 2 6 0M9 6h6",
    sparkles:
      "m10 3 2.2 6.8L19 12l-6.8 2.2L10 21l-2.2-6.8L1 12l6.8-2.2L10 3ZM19 2v6M16 5h6M20 17v5M17.5 19.5h5",
    moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
    bell: "M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3h4",
    globe:
      "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z",
    shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6",
    document: "M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6M9 16h6",
    exit: "M10 4H4v16h6M9 12h12m-4-4 4 4-4 4",
    calendar: "M4 5h16v16H4V5Zm3-3v6M17 2v6M4 10h16M8 14h2M14 14h2M8 17h2",
    camera: "M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
    edit: "m4 16-1 5 5-1L21 7l-5-5L4 16Zm10-12 5 5M4 16l4 4",
    chart: "M4 3v17h17M7 15l4-5 4 3 6-8",
    settings:
      "m9 3-.5 3-2 1.2L4 6l-2 3 2.2 2v2L2 15l2 3 2.5-1.2L8.5 18l.5 3h4l.5-3 2-1.2L18 18l2-3-2.2-2v-2L20 9l-2-3-2.5 1.2L13.5 6 13 3Z M14 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    leaf: "M20 4C11 2 3 7 5 14c2 7 12 7 15-10ZM5 21 16 10",
    steps:
      "M8 3c-2 0-3 2-3 5s1 5 3 5 3-2 3-5-1-5-3-5ZM7 16v4c0 2 3 2 3 0v-4ZM17 7c-2 0-3 2-3 5s1 5 3 5 3-2 3-5-1-5-3-5ZM16 20v1h3v-1",
    flame: "M13 3c1 5-3 5-2 9-2-1-3-3-3-3-5 6-3 12 4 12s10-8 1-18Z",
    distance: "M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12Z",
    refresh:
      "M20 10a8 8 0 0 0-14-5L3 8m0-5v5h5M4 14a8 8 0 0 0 14 5l3-3m0 5v-5h-5",
    home: "m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9",
    person: "M4 21v-2a8 8 0 0 1 16 0v2",
    check: "m5 12 5 5 9-10",
    award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-4 0-2 7 6-3 6 3-2-7",
    compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5-4-2.5 5.5L8 16l2.5-5.5L16 8Z",
    book: "M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4V4Zm16 0h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6V4Z",
    people: "M2 20v-1a6 6 0 0 1 12 0v1M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 0a3 3 0 1 0 0-6M17 14a5 5 0 0 1 5 5v1",
    play: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM10 8.5v7l6-3.5-6-3.5Z",
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {name === "person" ? (
        <Circle
          cx={12}
          cy={7}
          r={4}
          stroke={color}
          strokeWidth={1.8}
          fill="none"
        />
      ) : null}
      {name === "distance" ? (
        <Circle
          cx={12}
          cy={9}
          r={2.5}
          stroke={color}
          strokeWidth={1.8}
          fill="none"
        />
      ) : null}
    </Svg>
  );
}
