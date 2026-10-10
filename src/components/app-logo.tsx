import Svg, { Circle, Path } from 'react-native-svg';

import { BRAND_NAME } from '@/constants/brand';
import { useTheme } from '@/hooks/use-theme';

type AppLogoProps = {
  size?: number;
};

/**
 * LiveWellTogether logo: a heart (together) with a growing sprout inside (living well).
 * Drawn in code so it follows the theme colours, including the colour-blind palette.
 */
export function AppLogo({ size = 96 }: AppLogoProps) {
  const theme = useTheme();

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityRole="image"
      accessibilityLabel={`${BRAND_NAME} logo`}>
      <Circle cx="50" cy="50" r="50" fill={theme.accent} />
      <Path
        d="M50 80 C22 60 14 42 22 30 C29 20 43 21 50 32 C57 21 71 20 78 30 C86 42 78 60 50 80 Z"
        fill={theme.onAccent}
      />
      <Path d="M50 68 L50 48" stroke={theme.accent} strokeWidth={3.5} strokeLinecap="round" />
      <Path d="M50 58 C41 58 37 51 37 45 C45 45 50 49 50 58 Z" fill={theme.accent} />
      <Path d="M50 52 C59 52 63 45 63 39 C55 39 50 43 50 52 Z" fill={theme.accent} />
    </Svg>
  );
}
