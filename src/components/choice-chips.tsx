import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useUiScale } from "@/hooks/use-ui-scale";

/** Either a translation key (labelKey) or a fixed label such as a language name. */
export type Choice = {
  value: string;
  labelKey?: string;
  label?: string;
};

type ChoiceChipsProps = {
  choices: readonly Choice[];
  selected: readonly string[];
  onChange: (next: string[]) => void;
  /** true = pick many (checkbox behaviour), false = pick one (radio behaviour). */
  multiple?: boolean;
  disabled?: boolean;
};

export function ChoiceChips({
  choices,
  selected,
  onChange,
  multiple = false,
  disabled = false,
}: ChoiceChipsProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { minTap } = useUiScale();

  function handlePress(value: string) {
    if (!multiple) {
      onChange([value]);
      return;
    }
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value],
    );
  }

  return (
    <View style={styles.row}>
      {choices.map((choice) => {
        const isSelected = selected.includes(choice.value);
        const text = choice.labelKey
          ? t(choice.labelKey)
          : (choice.label ?? choice.value);
        return (
          <Pressable
            key={choice.value}
            accessibilityRole={multiple ? "checkbox" : "radio"}
            disabled={disabled}
            accessibilityState={
              multiple ? { checked: isSelected } : { selected: isSelected }
            }
            onPress={() => handlePress(choice.value)}
            style={[
              styles.chip,
              {
                minHeight: minTap,
                backgroundColor: isSelected
                  ? theme.accent
                  : theme.backgroundElement,
                borderColor: isSelected ? theme.accent : theme.border,
              },
            ]}
          >
            {/* The tick is a second cue so selection never depends on colour alone. */}
            <ThemedText
              type="default"
              themeColor={isSelected ? "onAccent" : "text"}
            >
              {isSelected ? `✓ ${text}` : text}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    justifyContent: "center",
  },
  chip: {
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 1,
    justifyContent: "center",
  },
});
