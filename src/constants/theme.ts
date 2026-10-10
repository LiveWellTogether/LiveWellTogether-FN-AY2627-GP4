/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    accent: '#2E7D32',
    onAccent: '#FFFFFF',
    danger: '#B3261E',
    border: '#C9CBD1',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    accent: '#66BB6A',
    onAccent: '#0B1F0D',
    danger: '#F2B8B5',
    border: '#3A3D42',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Overrides applied on top of Colors when the user turns on "High contrast". */
export const HighContrastColors = {
  light: {
    text: '#000000',
    textSecondary: '#000000',
    border: '#000000',
    accent: '#1B5E20',
    backgroundElement: '#EDEDED',
  },
  dark: {
    text: '#ffffff',
    textSecondary: '#ffffff',
    border: '#ffffff',
    accent: '#A5D6A7',
    backgroundElement: '#1A1A1A',
  },
} as const;

/**
 * Colour-blind friendly accent and error colours (blue and vermillion, from the Okabe-Ito palette).
 * Applied on top of Colors when the user turns on "Colour-blind friendly colours".
 */
export const ColorBlindColors = {
  light: { accent: '#0072B2', danger: '#B34700' },
  dark: { accent: '#56B4E9', danger: '#E69F66' },
} as const;

/** High contrast and colour-blind mode together need a darker blue. */
export const HIGH_CONTRAST_COLOR_BLIND_ACCENT = { light: '#004C80', dark: '#9AD0F5' } as const;

/** Font size multiplier when the user turns on "Larger text". */
export const LARGE_TEXT_SCALE = 1.3;

/** Simple mode uses the biggest text. */
export const SIMPLE_TEXT_SCALE = 1.5;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
