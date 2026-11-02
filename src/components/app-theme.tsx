import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, type ReactNode } from "react";
import { Appearance, Platform } from "react-native";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";

/** Keep navigation chrome and native controls in the same explicit theme as screens. */
export function AppTheme({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const colors = useTheme();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  useEffect(() => {
    if (Platform.OS === "web") {
      document.documentElement.style.colorScheme = scheme;
      document.body.style.backgroundColor = colors.background;
    } else {
      Appearance.setColorScheme(scheme);
      void SystemUI.setBackgroundColorAsync(colors.background).catch(
        () => undefined,
      );
    }
  }, [scheme, colors.background]);
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.accent,
          background: colors.background,
          card: colors.backgroundElement,
          text: colors.text,
          border: colors.border,
          notification: colors.danger,
        },
      }}
    >
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      {children}
    </ThemeProvider>
  );
}
