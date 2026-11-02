import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { QuickSettings } from '@/components/quick-settings';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useUiScale } from '@/hooks/use-ui-scale';

/** Space kept free at the top so the title never sits under the quick settings buttons. */
const QUICK_SETTINGS_SPACE = 56;

type ScreenProps = {
  title: string;
  subtitle?: string;
  /** Set to false for screens that are not inside the bottom tab bar (login, onboarding). */
  hasTabBar?: boolean;
  /** Show the accessibility (top-left) and language (top-right) buttons. For screens before login. */
  showQuickSettings?: boolean;
  /** Show the app logo above the title (entry screens: login and sign up). */
  showLogo?: boolean;
  children?: ReactNode;
};

/**
 * Shared page wrapper: themed background, safe area, scrolling, max width and spacing for the
 * tab bar. Titles are centred. Every screen should use this so the layout stays consistent.
 */
export function Screen({
  title,
  subtitle,
  hasTabBar = true,
  showQuickSettings = false,
  showLogo = false,
  children,
}: ScreenProps) {
  const { textScale } = useUiScale();

  // The floating web tab bar sits at the bottom; reserve enough space for enlarged labels.
  const baseTop = Platform.select({
    web: Spacing.four,
    default: Spacing.three,
  });

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: baseTop + (showQuickSettings ? QUICK_SETTINGS_SPACE : 0),
              paddingBottom: (hasTabBar ? BottomTabInset * textScale : 0) + Spacing.four,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets>
          {showLogo ? (
            <View style={styles.logo}>
              <AppLogo size={88} />
            </View>
          ) : null}
          {/* Page titles are already large, so very large system text grows them less. */}
          <ThemedText type="subtitle" center accessibilityRole="header" maxFontSizeMultiplier={1.2}>
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText themeColor="textSecondary" center>
              {subtitle}
            </ThemedText>
          ) : null}
          {children}
        </ScrollView>
        {showQuickSettings ? <QuickSettings /> : null}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  logo: {
    alignItems: 'center',
  },
});
