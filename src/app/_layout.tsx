import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { loadSavedLanguage } from '@/i18n';
import { AppStateProvider } from '@/state/app-state';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { t } = useTranslation();

  useEffect(() => {
    void loadSavedLanguage();
  }, []);

  return (
    <AppStateProvider>
      {/* Product decision: always the light (white) theme. */}
      <ThemeProvider value={DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="meal-log" options={{ headerShown: true, title: t('headers.mealLog') }} />
          <Stack.Screen name="recipe/[id]" options={{ headerShown: true, title: t('headers.recipe') }} />
          <Stack.Screen name="activity/[id]" options={{ headerShown: true, title: t('headers.activity') }} />
        </Stack>
      </ThemeProvider>
    </AppStateProvider>
  );
}
