import { StyleSheet, View } from 'react-native';

import { DashText } from '@/components/dash-text';

export type ChartBar = { label: string; value: number; current?: boolean };

type ActivityChartProps = {
  bars: ChartBar[];
  color: string;
  track: string;
  labelColor: string;
  height?: number;
  /** Show an axis label under every nth bar. */
  labelEvery?: number;
  accessibilityLabel: string;
};

/** Small bar chart (hours of today, days of a week, or days of a month). Drawn with plain views. */
export function ActivityChart({
  bars,
  color,
  track,
  labelColor,
  height = 96,
  labelEvery = 1,
  accessibilityLabel,
}: ActivityChartProps) {
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={[styles.plot, { height }]}>
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.slot}>
            <View
              style={[
                styles.bar,
                {
                  height: Math.max(3, Math.round((bar.value / max) * height)),
                  backgroundColor: bar.value > 0 ? color : track,
                  opacity: bar.current ? 1 : 0.85,
                },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.axis}>
        {bars.map((bar, index) => (
          <View key={`${bar.label}-axis-${index}`} style={styles.slot}>
            {index % labelEvery === 0 ? (
              <DashText size={10} color={labelColor} numberOfLines={1} style={styles.axisText}>
                {bar.label}
              </DashText>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 1,
  },
  bar: {
    width: '100%',
    maxWidth: 14,
    borderRadius: 3,
  },
  axis: {
    flexDirection: 'row',
    marginTop: 4,
  },
  axisText: {
    width: 40,
    textAlign: 'center',
  },
});
