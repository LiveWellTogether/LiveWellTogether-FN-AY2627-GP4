import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { DashText } from "@/components/dash-text";
import { useTheme } from "@/hooks/use-theme";
import { useUiScale } from "@/hooks/use-ui-scale";

export function AuthField({
  label,
  error,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const theme = useTheme();
  const { minTap, textScale } = useUiScale();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={styles.wrapper}
      testID={secureTextEntry ? "auth-password-field" : undefined}
    >
      <View
        style={[
          styles.field,
          {
            minHeight: minTap,
            backgroundColor: theme.backgroundSelected,
            borderColor: error
              ? theme.danger
              : focused
                ? theme.accent
                : "transparent",
          },
        ]}
      >
        <Svg width={18} height={18} viewBox="0 0 24 24" aria-hidden>
          {secureTextEntry ? (
            <>
              <Rect
                x={5}
                y={10}
                width={14}
                height={11}
                rx={3}
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.8}
              />
              <Path
                d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.8}
              />
            </>
          ) : (
            <>
              <Rect
                x={3}
                y={5}
                width={18}
                height={14}
                rx={3}
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.8}
              />
              <Path
                d="m3 7 9 6 9-6"
                stroke={theme.accent}
                strokeWidth={1.8}
                fill="none"
              />
            </>
          )}
        </Svg>
        <TextInput
          {...props}
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={secureTextEntry && !visible}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[
            styles.input,
            { minHeight: minTap, color: theme.text, fontSize: 16 * textScale },
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setVisible((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={t(
              visible ? "auth.hidePassword" : "auth.showPassword",
            )}
            accessibilityState={{ expanded: visible }}
            style={[styles.eye, { minWidth: minTap, minHeight: minTap }]}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
              <Path
                d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.8}
              />
              <Circle
                cx={12}
                cy={12}
                r={3}
                fill="none"
                stroke={theme.accent}
                strokeWidth={1.8}
              />
              {visible ? (
                <Path d="m3 3 18 18" stroke={theme.accent} strokeWidth={1.8} />
              ) : null}
            </Svg>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <DashText
          size={12}
          color={theme.danger}
          accessibilityLiveRegion="polite"
        >
          {error}
        </DashText>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrapper: { gap: 4 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    borderWidth: 1,
    borderRadius: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    paddingRight: 12,
    borderWidth: 0,
  },
  eye: { justifyContent: "center", alignItems: "center" },
});
