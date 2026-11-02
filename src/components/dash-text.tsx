import { Text, type TextProps } from "react-native";

import { useUiScale } from "@/hooks/use-ui-scale";

type DashTextProps = TextProps & {
  size: number;
  color: string;
  /** Only for decorative glyphs, never reading text. */
  decorative?: boolean;
  weight?: "400" | "600" | "700" | "800";
};

/** Dashboard typography follows the text size setting (Larger text and Simple mode). */
export function DashText({
  size,
  color,
  weight = "400",
  decorative = false,
  style,
  ...rest
}: DashTextProps) {
  const { textScale } = useUiScale();
  const readableSize = decorative ? size : Math.max(size, 14);
  const appliedScale = decorative ? 1 : textScale;
  return (
    <Text
      style={[
        {
          color,
          fontSize: readableSize * appliedScale,
          lineHeight: readableSize * 1.3 * appliedScale,
          fontWeight: weight,
        },
        style,
      ]}
      {...rest}
    />
  );
}
