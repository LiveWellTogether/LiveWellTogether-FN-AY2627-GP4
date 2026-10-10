import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { Button } from '@/components/button';
import { LanguageMenu } from '@/components/language-menu';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BRAND_NAME } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { hasValidSession } from '@/lib/session';

const FADE_MS = 400;
const STAGGER_MS = 280;
/** How long a signed-in user sees the intro before going straight to Home. */
const SIGNED_IN_DELAY_MS = 2000;
/** Brand name, 4 highlight lines, then the two buttons. */
const STEP_COUNT = 6;

type FadeInProps = { progress: Animated.Value; children: ReactNode };

function FadeIn({ progress, children }: FadeInProps) {
  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
      }}>
      {children}
    </Animated.View>
  );
}

export default function IntroScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const highlights = t('intro.highlights', { returnObjects: true }) as unknown as string[];

  const [progress] = useState(() => Array.from({ length: STEP_COUNT }, () => new Animated.Value(0)));
  // The buttons can only be pressed once they have fully appeared.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let animation: Animated.CompositeAnimation | undefined;

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;

      animation = Animated.stagger(
        reduceMotion ? 0 : STAGGER_MS,
        progress.map((value) =>
          Animated.timing(value, {
            toValue: 1,
            duration: reduceMotion ? 0 : FADE_MS,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ),
      );
      animation.start(() => {
        if (!cancelled) setReady(true);
      });
    });

    // Someone who chose "Keep me signed in" skips the buttons and goes to Home.
    void hasValidSession().then((signedIn) => {
      if (signedIn && !cancelled) {
        timer = setTimeout(() => {
          if (!cancelled) router.replace('/home');
        }, SIGNED_IN_DELAY_MS);
      }
    });

    return () => {
      cancelled = true;
      animation?.stop();
      if (timer) clearTimeout(timer);
    };
  }, [progress, router]);

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.languageSlot}>
          <LanguageMenu />
        </View>

        <View style={styles.content}>
          <FadeIn progress={progress[0]}>
            <View style={styles.logo}>
              <AppLogo size={112} />
            </View>
            <ThemedText type="title" center accessibilityRole="header">
              {BRAND_NAME}
            </ThemedText>
            <ThemedText themeColor="textSecondary" center>
              {t('intro.tagline')}
            </ThemedText>
          </FadeIn>

          {highlights.map((line, index) => (
            <FadeIn key={line} progress={progress[index + 1]}>
              <ThemedText center>{line}</ThemedText>
            </FadeIn>
          ))}

          <View style={styles.actions} pointerEvents={ready ? 'auto' : 'none'}>
            <FadeIn progress={progress[STEP_COUNT - 1]}>
              <View style={styles.buttons}>
                <Button label={t('intro.createAccount')} onPress={() => router.push('/register')} />
                <Button label={t('intro.logIn')} variant="secondary" onPress={() => router.push('/login')} />
              </View>
            </FadeIn>
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  languageSlot: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.three,
    zIndex: 10,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  logo: {
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  actions: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  buttons: {
    width: 320,
    maxWidth: '100%',
    gap: Spacing.two,
  },
});
