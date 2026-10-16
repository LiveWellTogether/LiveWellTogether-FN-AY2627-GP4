import { useAppState } from "@/state/app-state";

export function useColorScheme(): "light" | "dark" {
  const { settings } = useAppState();
  return settings.themeMode === "dark" ? "dark" : "light";
}
