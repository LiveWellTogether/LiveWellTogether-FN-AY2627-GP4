import { Text, type TextProps } from 'react-native';

import { useUiScale } from '@/hooks/use-ui-scale';

type DashTextProps = TextProps & {
  size: number;
  color: string;
  weight?: '400' | '600' | '700' | '800';
};

/** Text for the dark Dashboard. Follows the text size setting (Larger text and Simple mode). */
export function DashText({ size, color, weight = '400', style, ...rest }: DashTextProps) {
  const { textScale } = useUiScale();
  return (
    <Text
      style={[{ color, fontSize: size * textScale, lineHeight: size * 1.3 * textScale, fontWeight: weight }, style]}
      {...rest}
    />
  );
}
