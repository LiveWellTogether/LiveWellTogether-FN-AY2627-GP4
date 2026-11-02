import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { Button } from '@/components/button';
import { DashText } from '@/components/dash-text';
import { IntroIllustration } from '@/components/intro-illustration';
import { QuickSettings } from '@/components/quick-settings';
import { TextLink } from '@/components/text-link';
import { BRAND_NAME } from '@/constants/brand';
import { useTheme } from '@/hooks/use-theme';
import { loadTokens } from '@/lib/tokens';

const PAGES = ['activity', 'goals', 'comfort'] as const;

/** Signed-out visitors get an introduction; existing sessions continue straight to Home. */
export default function IntroScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [checked, setChecked] = useState(false);
  const last = page === PAGES.length - 1;
  const { height, fontScale } = useWindowDimensions();
  // Keep the whole card on one screen: smaller artwork on short screens or with large system text.
  const artHeight = Math.round(Math.max(120, Math.min(210, height * 0.24 - (fontScale - 1) * 120)));

  useEffect(() => {
    let active = true;
    void loadTokens().then((tokens) => {
      if (!active) return;
      if (tokens) router.replace('/home');
      else setChecked(true);
    }).catch(() => { if (active) setChecked(true); });
    return () => { active = false; };
  }, [router]);

  return (
    <View style={[styles.root, { backgroundColor: theme.backgroundSelected }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          {checked ? (
            <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
              <View style={styles.brand}>
                <AppLogo size={32} />
                <DashText size={13} weight="700" color={theme.accent}>{BRAND_NAME}</DashText>
              </View>
              <IntroIllustration scene={PAGES[page]} height={artHeight} />
              <View style={styles.copy} accessibilityLiveRegion="polite">
                <DashText size={12} weight="700" color={theme.accent} style={styles.center}>{t('onboarding.step', { current: page + 1, total: PAGES.length })}</DashText>
                <DashText size={29} weight="800" color={theme.text} style={styles.center} accessibilityRole="header" maxFontSizeMultiplier={1.2}>{t(`onboarding.${PAGES[page]}.title`)}</DashText>
                <DashText size={15} color={theme.textSecondary} style={styles.center}>{t(`onboarding.${PAGES[page]}.body`)}</DashText>
              </View>
              <View style={styles.dots} accessibilityRole="radiogroup" accessibilityLabel={t('onboarding.pages')}>
                {PAGES.map((key, index) => (
                  <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: page === index }} accessibilityLabel={t(`onboarding.${key}.title`)} onPress={() => setPage(index)} style={styles.dotTarget}>
                    <View style={[styles.dot, { backgroundColor: page === index ? theme.accent : theme.border, width: page === index ? 24 : 8 }]} />
                  </Pressable>
                ))}
              </View>
              <View style={styles.actions}>
                <Button label={t(last ? 'onboarding.start' : 'onboarding.next')} onPress={() => last ? router.push('/register') : setPage((current) => Math.min(current + 1, PAGES.length - 1))} />
                {page > 0 ? <TextLink compact label={t('onboarding.back')} onPress={() => setPage((current) => Math.max(0, current - 1))} /> : null}
                <TextLink compact label={t('onboarding.login')} onPress={() => router.push('/login')} />
              </View>
            </View>
          ) : <DashText size={16} color={theme.textSecondary}>{t('auth.wait')}</DashText>}
        </ScrollView>
        <QuickSettings />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center' },
  safeArea: { flex: 1, width: '100%', maxWidth: 800 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 64, paddingBottom: 16, paddingHorizontal: 16 },
  card: { width: '100%', maxWidth: 440, padding: 20, borderRadius: 32, borderWidth: 1, gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  copy: { gap: 8 },
  center: { textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center' },
  dotTarget: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  dot: { height: 8, borderRadius: 4 },
  actions: { gap: 0 },
});
