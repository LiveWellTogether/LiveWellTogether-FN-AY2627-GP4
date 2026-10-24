import { Stack } from "expo-router";
import { AppTheme } from "@/components/app-theme";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { loadSavedLanguage } from "@/i18n";
import { AppStateProvider } from "@/state/app-state";
import { WellnessProvider } from "@/state/wellness-state";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { t } = useTranslation();

  useEffect(() => {
    void loadSavedLanguage();
  }, []);

  return (
    <AppStateProvider>
      <WellnessProvider>
        <AppTheme>
          <AnimatedSplashOverlay />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="meal-log"
              options={{ headerShown: true, title: t("headers.mealLog") }}
            />
            <Stack.Screen
              name="recipe/[id]"
              options={{ headerShown: true, title: t("headers.recipe") }}
            />
            <Stack.Screen
              name="help"
              options={{ headerShown: true, title: "" }}
            />
            <Stack.Screen
              name="ai-report"
              options={{ headerShown: true, title: "" }}
            />
            <Stack.Screen
              name="ai-reports/[id]"
              options={{ headerShown: true, title: "" }}
            />
            <Stack.Screen
              name="phone-health"
              options={{ headerShown: true, title: t("dashboard.settings") }}
            />
            <Stack.Screen
              name="healthy-recipe/[id]"
              options={{ headerShown: true, title: t("headers.recipe") }}
            />
            <Stack.Screen
              name="activity/[id]"
              options={{ headerShown: true, title: t("headers.activity") }}
            />
            <Stack.Screen
              name="goals-progress"
              options={{ headerShown: true, title: t("headers.progress") }}
            />
            <Stack.Screen
              name="reminders"
              options={{ headerShown: true, title: t("headers.reminders") }}
            />
            <Stack.Screen
              name="profile-edit"
              options={{ headerShown: true, title: t("headers.editProfile") }}
            />
            <Stack.Screen
              name="forgot-password"
              options={{
                headerShown: true,
                title: t("headers.forgotPassword"),
              }}
            />
          </Stack>
        </AppTheme>
      </WellnessProvider>
    </AppStateProvider>
  );
}
