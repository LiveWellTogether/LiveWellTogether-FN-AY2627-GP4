import {
  ColorBlindColors,
  Colors,
  HIGH_CONTRAST_COLOR_BLIND_ACCENT,
  HighContrastColors,
  type ThemeColor,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppState } from '@/state/app-state';

export function useTheme(): Record<ThemeColor, string> {
  const scheme = useColorScheme();
  const { settings } = useAppState();

  let colors: Record<ThemeColor, string> = { ...Colors[scheme] };
  if (settings.colorBlind) colors = { ...colors, ...ColorBlindColors[scheme] };
  if (settings.highContrast) {
    colors = { ...colors, ...HighContrastColors[scheme] };
    if (settings.colorBlind) colors.accent = HIGH_CONTRAST_COLOR_BLIND_ACCENT[scheme];
  }
  return colors;
}
