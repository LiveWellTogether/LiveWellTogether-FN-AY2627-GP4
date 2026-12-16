import type { ReactNode } from 'react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo } from '@/components/app-logo';
import { BRAND_NAME } from '@/constants/brand';

import { DashText } from '@/components/dash-text';
import { QuickSettings } from '@/components/quick-settings';
import { useTheme } from '@/hooks/use-theme';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Soft green authentication backdrop; only the input group has a white panel. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  // Static web exports have no viewport. Keep the compact markup through hydration.
  // useWindowDimensions continues to handle subsequent resizes.
  const hasViewport = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const compact = !hasViewport || height < 700;
  const [keyboard, setKeyboard] = useState(false);
  const [available, setAvailable] = useState(0);
  const [content, setContent] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View pointerEvents="none" style={[styles.topCurve, { backgroundColor: theme.backgroundSelected }]} />
      <View pointerEvents="none" style={[styles.bottomCurve, { backgroundColor: theme.backgroundSelected }]} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} enabled={Platform.OS !== 'web'}>
          <ScrollView bounces={false} scrollEnabled={content > available + 2} showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled" onLayout={(e) => setAvailable(e.nativeEvent.layout.height)}
            onContentSizeChange={(_width, next) => setContent(next)}
            contentContainerStyle={[styles.content, keyboard && styles.keyboardContent]}>
            <View style={styles.layout}>
              {!keyboard ? <View style={[styles.brand, compact && styles.compactBrand]}>
                <AppLogo size={compact ? 28 : 64} />
                <DashText size={compact ? 18 : 23} weight="700" color={theme.accent} style={styles.center}>{BRAND_NAME}</DashText>
              </View> : null}
              <View style={[styles.heading, compact && styles.compactHeading]}>
                <DashText size={compact ? 22 : 29} weight="700" color={theme.text} accessibilityRole="header" style={styles.center}>{title}</DashText>
                {!compact && !keyboard ? <DashText size={14} color={theme.textSecondary} style={styles.center}>{subtitle}</DashText> : null}
              </View>
              <View style={[styles.body, compact && styles.compactBody]}>{children}</View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        {!keyboard ? <QuickSettings /> : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', overflow: 'hidden' },
  topCurve: { position: 'absolute', width: '160%', height: '65%', top: '-20%', borderBottomLeftRadius: 280, borderBottomRightRadius: 280 },
  bottomCurve: { position: 'absolute', width: 340, height: 220, bottom: -165, borderRadius: 170 },
  layout: { width: '100%', maxWidth: 400, gap: 18 },
  brand: { alignItems: 'center', gap: 10 },
  compactBrand: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  safe: { flex: 1, width: '100%', maxWidth: 800 },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingTop: 68, paddingBottom: 12 },
  keyboardContent: { paddingTop: 8, justifyContent: 'flex-start' },
  body: { gap: 14 },
  compactBody: { gap: 6 },
  heading: { gap: 6 },
  compactHeading: { marginTop: -10, marginBottom: -10 },
  center: { textAlign: 'center' },
});

export function AuthFormPanel({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1, borderRadius: 24, padding: 14, gap: 12 }}>{children}</View>;
}
