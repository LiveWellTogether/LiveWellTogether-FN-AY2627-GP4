import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useUiScale } from "@/hooks/use-ui-scale";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const theme = useTheme();
  const { minTap } = useUiScale();
  const isSecondary = variant === "secondary";
  const fillColor = variant === "danger" ? theme.danger : theme.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { minHeight: minTap },
        isSecondary
          ? {
              backgroundColor: "transparent",
              borderColor: theme.accent,
              borderWidth: 2,
            }
          : { backgroundColor: fillColor },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <ThemedText
        type="default"
        center
        themeColor={isSecondary ? "accent" : "onAccent"}
        style={styles.label}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.4,
  },
});
