import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type BadgeProps = {
  label: string;
  tone?: 'accent' | 'neutral';
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const theme = useTheme();
  const isAccent = tone === 'accent';

  return (
    <View
      style={[
        styles.badge,
        isAccent
          ? { backgroundColor: theme.accent }
          : { borderColor: theme.border, borderWidth: 1 },
      ]}>
      <ThemedText type="small" themeColor={isAccent ? 'onAccent' : 'textSecondary'}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.three,
  },
});
