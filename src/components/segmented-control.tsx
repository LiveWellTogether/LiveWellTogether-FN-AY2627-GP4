import { Pressable, StyleSheet, View } from 'react-native';

import { DashText } from '@/components/dash-text';
import { Spacing } from '@/constants/theme';
import { useUiScale } from '@/hooks/use-ui-scale';

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  colors: { card: string; border: string; text: string; textSecondary: string; selected: string };
};

/** A row of buttons where exactly one is chosen, such as Day / Week / Month. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  colors,
}: SegmentedControlProps<T>) {
  const { minTap } = useUiScale();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, { minHeight: minTap - 8 }, selected && { backgroundColor: colors.selected }]}>
            <DashText size={15} weight={selected ? '700' : '600'} color={selected ? colors.text : colors.textSecondary}>
              {option.label}
            </DashText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.four,
    paddingHorizontal: Spacing.two,
  },
});
