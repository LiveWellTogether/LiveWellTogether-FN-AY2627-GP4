import type { Settings } from '@/types/profile';

/**
 * Colours for the Dashboard only. The layout idea (dark cards, rings, small charts) is in the style of
 * activity dashboards, but the palette is our own: deep blue-black, amber/coral, violet and teal.
 */
export type DashboardColors = {
  background: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  kcal: string;
  steps: string;
  distance: string;
  /** Faint version of a colour, for ring tracks and empty bars. */
  track: (color: string) => string;
};

const base: DashboardColors = {
  background: '#0B1020',
  card: '#171D33',
  border: '#262E4D',
  text: '#F4F6FF',
  textSecondary: '#A3ABC9',
  kcal: '#FF8A3D',
  steps: '#8B7CFF',
  distance: '#2DD4BF',
  track: (color) => `${color}33`,
};

export function dashboardColors(settings: Pick<Settings, 'highContrast' | 'colorBlind'>): DashboardColors {
  let colors = base;
  if (settings.colorBlind) {
    // Okabe-Ito friendly: orange, blue and light grey instead of colours that can look alike.
    colors = { ...colors, kcal: '#E69F00', steps: '#56B4E9', distance: '#F0F0F0' };
  }
  if (settings.highContrast) {
    colors = { ...colors, background: '#000000', card: '#000000', border: '#FFFFFF', text: '#FFFFFF', textSecondary: '#FFFFFF' };
  }
  return colors;
}
