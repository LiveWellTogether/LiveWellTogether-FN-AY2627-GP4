import { LARGE_TEXT_SCALE, SIMPLE_TEXT_SCALE } from '@/constants/theme';
import { useAppState } from '@/state/app-state';

/** Text size multiplier and minimum tap size, driven by the accessibility settings. */
export function useUiScale() {
  const { settings } = useAppState();

  return {
    textScale: settings.simpleMode ? SIMPLE_TEXT_SCALE : settings.largeText ? LARGE_TEXT_SCALE : 1,
    minTap: settings.simpleMode ? 64 : 48,
  };
}
