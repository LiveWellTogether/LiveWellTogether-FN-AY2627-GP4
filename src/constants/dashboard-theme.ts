import type { Settings } from "@/types/profile";

/**
 * Coral accents, warm-white surfaces and distinct activity colours.
 */
export type DashboardColors = {
  background: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  kcal: string;
  steps: string;
  distance: string;
  hero: string;
  onHero: string;
  heroMuted: string;
  mint: string;
  soft: string;
  /** Faint version of a colour, for ring tracks and empty bars. */
  track: (color: string) => string;
};

const base: DashboardColors = {
  background: "#FFFAF6",
  card: "#FFFFFF",
  border: "#EEDFD6",
  text: "#47332F",
  textSecondary: "#79645D",
  kcal: "#A56220",
  steps: "#B64F3A",
  distance: "#477D88",
  hero: "#A64E3C",
  onHero: "#FFFFFF",
  heroMuted: "#FFF0E7",
  mint: "#FFE0AF",
  soft: "#F9EEE6",
  track: (color) => `${color}18`,
};

export function dashboardColors(
  settings: Pick<Settings, "highContrast" | "colorBlind"> &
    Partial<Pick<Settings, "themeMode">>,
): DashboardColors {
  const dark = settings.themeMode === "dark";
  let colors: DashboardColors = dark
    ? {
        background: "#0D1210",
        card: "#19211C",
        border: "#3B4B40",
        text: "#F0F6EF",
        textSecondary: "#B2C1B5",
        kcal: "#FF9D00",
        steps: "#B6FF00",
        distance: "#C49AFF",
        hero: "#1A2C22",
        onHero: "#F0F6EF",
        heroMuted: "#C2D5C4",
        mint: "#00F5D4",
        soft: "#202D24",
        track: (color) => `${color}20`,
      }
    : base;
  if (settings.colorBlind) {
    // Okabe-Ito friendly: orange, blue and light grey instead of colours that can look alike.
    colors = {
      ...colors,
      kcal: dark ? "#FFBC72" : "#A15C00",
      steps: dark ? "#78C9FF" : "#0072B2",
      distance: dark ? "#D1BEFF" : "#635285",
      hero: dark ? "#142C3D" : "#163E58",
      mint: "#A5D8FF",
    };
  }
  if (settings.highContrast) {
    colors = {
      ...colors,
      background: dark ? "#000000" : "#FFFFFF",
      card: dark ? "#111611" : "#FFFFFF",
      border: dark ? "#FFFFFF" : "#19392C",
      text: dark ? "#FFFFFF" : "#000000",
      textSecondary: dark ? "#FFFFFF" : "#000000",
      soft: dark ? "#111611" : "#FFFFFF",
      hero: "#000000",
      heroMuted: "#FFFFFF",
    };
  }
  return colors;
}
