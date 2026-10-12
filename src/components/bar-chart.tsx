import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Bar = {
  label: string;
  value: number;
  /** Bold label, used for today. */
  emphasis?: boolean;
};

type BarChartProps = {
  data: readonly Bar[];
  max: number;
  /** Read out by screen readers. */
  accessibilityLabel: string;
};

const TRACK_HEIGHT = 96;

/** A small bar chart built from views, so it needs no chart library. Each bar also shows its number. */
export function BarChart({ data, max, accessibilityLabel }: BarChartProps) {
  const theme = useTheme();
  const summary = data.map((bar) => `${bar.label} ${bar.value}`).join(', ');

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${accessibilityLabel}: ${summary}`}
      style={styles.row}>
      {data.map((bar) => {
        const ratio = max > 0 ? Math.min(bar.value / max, 1) : 0;
        return (
          <View key={bar.label} style={styles.column}>
            <ThemedText type="small">{String(bar.value)}</ThemedText>
            <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
              <View
                style={[
                  styles.fill,
                  { height: Math.max(ratio * TRACK_HEIGHT, bar.value > 0 ? 6 : 0), backgroundColor: theme.accent },
                ]}
              />
            </View>
            <ThemedText type={bar.emphasis ? 'smallBold' : 'small'} themeColor={bar.emphasis ? 'text' : 'textSecondary'}>
              {bar.label}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
  },
  track: {
    width: '70%',
    height: TRACK_HEIGHT,
    borderRadius: Spacing.two,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    borderRadius: Spacing.two,
  },
});
