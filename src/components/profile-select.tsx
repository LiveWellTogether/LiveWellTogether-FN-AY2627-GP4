import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { Choice } from "./choice-chips";
import { DashText } from "./dash-text";
import { useTheme } from "@/hooks/use-theme";

/** Compact, controlled single/multiple choice field. Changes remain unsaved form edits. */
export function ProfileSelect({
  label,
  choices,
  selected,
  onChange,
  multiple = false,
  disabled = false,
}: {
  label: string;
  choices: Choice[];
  selected: string[];
  onChange: (values: string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const choiceLabel = (choice: Choice) =>
    choice.labelKey ? t(choice.labelKey) : (choice.label ?? choice.value);
  const summary = choices
    .filter((choice) => selected.includes(choice.value))
    .map(choiceLabel)
    .join(", ");
  return (
    <View style={styles.field}>
      <DashText size={14} weight="600" color={theme.text}>
        {label}
      </DashText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${summary || t("profileSelect.placeholder")}`}
        accessibilityState={{ expanded: open && !disabled, disabled }}
        disabled={disabled}
        onPress={() => setOpen((value) => !value)}
        style={[
          styles.trigger,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: open ? theme.accent : theme.border,
          },
        ]}
      >
        <DashText
          size={15}
          color={summary ? theme.text : theme.textSecondary}
          style={{ flex: 1 }}
        >
          {summary || t("profileSelect.placeholder")}
        </DashText>
        <DashText size={17} color={theme.accent}>
          {open ? "⌃" : "⌄"}
        </DashText>
      </Pressable>
      {open && !disabled ? (
        <View
          style={[
            styles.menu,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <ScrollView
            nestedScrollEnabled
            style={{ maxHeight: 260 }}
            keyboardShouldPersistTaps="handled"
          >
            <View
              accessibilityRole={multiple ? undefined : "radiogroup"}
              accessibilityLabel={label}
            >
              {choices.map((choice) => {
                const checked = selected.includes(choice.value);
                return (
                  <Pressable
                    key={choice.value}
                    accessibilityRole={multiple ? "checkbox" : "radio"}
                    accessibilityLabel={choiceLabel(choice)}
                    accessibilityState={{ checked }}
                    onPress={() => {
                      onChange(
                        multiple
                          ? checked
                            ? selected.filter((value) => value !== choice.value)
                            : [...selected, choice.value]
                          : [choice.value],
                      );
                      if (!multiple) setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        backgroundColor: checked
                          ? theme.backgroundSelected
                          : theme.backgroundElement,
                        opacity: pressed ? 0.65 : 1,
                      },
                    ]}
                  >
                    <DashText size={15} color={theme.text} style={{ flex: 1 }}>
                      {choiceLabel(choice)}
                    </DashText>
                    <DashText size={16} color={theme.accent}>
                      {checked ? "✓" : multiple ? "□" : "○"}
                    </DashText>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          {multiple ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(false)}
              style={[
                styles.option,
                {
                  borderTopWidth: 1,
                  borderTopColor: theme.border,
                  justifyContent: "center",
                },
              ]}
            >
              <DashText size={14} weight="700" color={theme.accent}>
                {t("profileSelect.done")}
              </DashText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  field: { gap: 8 },
  trigger: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menu: { borderWidth: 1, borderRadius: 16, overflow: "hidden" },
  option: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
