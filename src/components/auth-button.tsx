import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DashText } from '@/components/dash-text';
import { useTheme } from '@/hooks/use-theme';
import { useUiScale } from '@/hooks/use-ui-scale';

export function AuthButton({ testID, label, onPress, disabled, google = false }: { testID?: string; label: string; onPress: () => void; disabled?: boolean; google?: boolean }) {
  const theme = useTheme();
  const { minTap } = useUiScale();
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { minHeight: minTap, backgroundColor: google ? theme.backgroundElement : theme.accent, borderColor: google ? theme.border : theme.accent, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }]}>
      {google ? <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
        <Path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12V14h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.3Z" />
        <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.4c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.1H3v2.5A10 10 0 0 0 12 22Z" />
        <Path fill="#FBBC05" d="M6.3 14a6 6 0 0 1 0-4V7.5H3a10 10 0 0 0 0 9l3.3-2.5Z" />
        <Path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.9 1.5l2.9-2.8A9.6 9.6 0 0 0 12 2a10 10 0 0 0-9 5.5L6.3 10C7.1 7.7 9.4 5.9 12 5.9Z" />
      </Svg> : null}
      <DashText size={15} weight="700" color={google ? theme.text : theme.onAccent} style={styles.label}>{label}</DashText>
    </Pressable>
  );
}
export function AuthDivider() {
  const theme = useTheme();
  const { t } = useTranslation();
  return <View style={styles.dividerRow}><View style={[styles.line, { backgroundColor: theme.border }]} /><DashText size={12} color={theme.textSecondary}>{t('auth.orContinue')}</DashText><View style={[styles.line, { backgroundColor: theme.border }]} /></View>;
}
const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 28, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8 },
  label: { textAlign: 'center', flexShrink: 1 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  line: { flex: 1, height: 1 },
});
