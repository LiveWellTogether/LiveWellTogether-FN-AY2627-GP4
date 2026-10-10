import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { LanguageMenu } from '@/components/language-menu';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useUiScale } from '@/hooks/use-ui-scale';

/** Space kept free at the top so the title never sits under the language button. */
const LANGUAGE_BUTTON_SPACE = 56;

type ScreenProps = {
  title: string;
  subtitle?: string;
  /** Set to false for screens that are not inside the bottom tab bar (login, onboarding). */
  hasTabBar?: boolean;
  /** Show the globe language menu in the top-right corner. */
  showLanguage?: boolean;
  /** Show the app logo above the title (entry screens: login and sign up). */
  showLogo?: boolean;
  children?: ReactNode;
};

/**
 * Shared page wrapper: white background, safe area, scrolling, max width and spacing for the
 * tab bar. Titles are centred. Every screen should use this so the layout stays consistent.
 */
export function Screen({
  title,
  subtitle,
  hasTabBar = true,
  showLanguage = false,
  showLogo = false,
  children,
}: ScreenProps) {
  const { textScale } = useUiScale();

  // On the web the tab bar floats on top, and it grows with the text size.
  const baseTop = Platform.select({
    web: hasTabBar ? Spacing.six * textScale : Spacing.four,
    default: Spacing.three,
  });

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: baseTop + (showLanguage ? LANGUAGE_BUTTON_SPACE : 0),
              paddingBottom: (hasTabBar ? BottomTabInset : 0) + Spacing.four,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets>
          {showLogo ? (
            <View style={styles.logo}>
              <AppLogo size={88} />
            </View>
          ) : null}
          <ThemedText type="subtitle" center accessibilityRole="header">
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText themeColor="textSecondary" center>
              {subtitle}
            </ThemedText>
          ) : null}
          {children}
        </ScrollView>
        {showLanguage ? (
          <View style={styles.languageSlot}>
            <LanguageMenu />
          </View>
        ) : null}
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
  languageSlot: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.three,
    zIndex: 10,
  },
});
