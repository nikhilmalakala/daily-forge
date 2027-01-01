// Theme catalog imported from ../shared/themeCatalog (single source of
// truth shared with backend): 15 anime collections x 5 themes = 75 themes,
// each bought INDIVIDUALLY with coins (250/400/600), all collections equal.
// metro.config.js adds ../shared to watchFolders so Metro can bundle it.
// This adapter maps shared ThemeDefinition -> mobile ThemeConfig.
import { ALL_THEMES as SHARED_THEMES, ANIME_COLLECTIONS, DEFAULT_THEME as SHARED_DEFAULT, ThemeDefinition } from '../../../shared/themeCatalog';
import { ThemeConfig } from '../theme/tokens';

const collectionName = (id: string) => ANIME_COLLECTIONS.find((c) => c.id === id)?.name ?? 'Daily Forge';
const rarity = (t: ThemeDefinition): ThemeConfig['rarity'] =>
  t.tier === 'legendary' ? 'Legendary' : t.tier === 'premium' ? 'Epic' : t.priceCoins === 0 ? 'Common' : 'Rare';

function adapt(t: ThemeDefinition): ThemeConfig {
  const p = t.palette;
  return {
    id: t.id, name: t.name, collection: collectionName(t.collectionId),
    price: t.priceCoins, rarity: rarity(t), tagline: t.description,
    colors: {
      bg: p.background, surface: p.surface, card: p.card, border: p.primary + '55',
      primary: p.primary, secondary: p.secondary, accent: p.accent, gold: p.gold,
      text: p.text, muted: p.muted, danger: '#fb7185', success: '#34d399',
      gradient: [p.background, t.gradient[0], t.gradient[1]],
    },
  };
}

export const COLLECTION_NAMES = ANIME_COLLECTIONS.map((c) => c.name);
export const ALL_THEMES: ThemeConfig[] = [adapt(SHARED_DEFAULT), ...SHARED_THEMES.map(adapt)];
export const themeById = (id: string) => ALL_THEMES.find((t) => t.id === id) ?? ALL_THEMES[0];
export const themesInCollection = (name: string) => ALL_THEMES.filter((t) => t.collection === name);
