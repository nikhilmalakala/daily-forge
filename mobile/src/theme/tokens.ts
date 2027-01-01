// StyleSheet theme tokens (chosen over NativeWind: runtime theme-engine
// recoloring is a plain object swap; NativeWind alternative documented in
// babel.config.js + README). Every screen reads colors from AppContext.theme.
export interface ThemeConfig {
  id: string;
  name: string;
  collection: string;
  price: number; // coins; 0 = free/default
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  tagline: string;
  colors: {
    bg: string; surface: string; card: string; border: string;
    primary: string; secondary: string; accent: string; gold: string;
    text: string; muted: string; danger: string; success: string;
    gradient: [string, string, string];
  };
}

/** Daily Forge's own identity — dark fantasy forge: charcoal, violet, blue, gold. */
export const DEFAULT_THEME: ThemeConfig = {
  id: 'daily-forge-default', name: 'Daily Forge', collection: 'Daily Forge', price: 0,
  rarity: 'Common', tagline: 'Forge Your Life. Earn Your Power.',
  colors: {
    bg: '#07070f', surface: '#10101e', card: '#16162a', border: '#2a2a4a',
    primary: '#8b5cf6', secondary: '#3b82f6', accent: '#c084fc', gold: '#f5c451',
    text: '#f4f2ff', muted: '#9a97b8', danger: '#fb7185', success: '#34d399',
    gradient: ['#1b1035', '#3b1d7a', '#0b2a5e'],
  },
};

/** Light-mode architecture: keep the theme's brand colors, flip neutrals. */
export function withMode(t: ThemeConfig, mode: 'dark' | 'light'): ThemeConfig {
  if (mode === 'dark') return t;
  return { ...t, colors: { ...t.colors, bg: '#f4f2fb', surface: '#ffffff', card: '#ffffff', border: '#ddd6f5', text: '#17142b', muted: '#5d5878', gradient: ['#ede9ff', '#dbeafe', '#fef3c7'] } };
}

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const font = { h1: 30, h2: 22, h3: 17, body: 15, small: 13, tiny: 11 };
