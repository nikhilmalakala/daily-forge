import type { ThemeCollectionDefinition, ThemeDefinition } from './types';
export type { ThemeCollectionDefinition, ThemeDefinition };
/** Normalize any reasonable catalog export shape into collections. */
export function normalizeThemeCatalog(input: unknown): ThemeCollectionDefinition[] {
  const raw: any = (input as any)?.THEME_COLLECTIONS ?? (input as any)?.themeCollections ?? (input as any)?.COLLECTIONS ?? (input as any)?.collections ?? (input as any)?.default ?? input;
  if (!Array.isArray(raw)) return [];
  // Flat theme list?
  if (raw.length && raw[0] && !Array.isArray(raw[0].themes) && (raw[0].priceCoins !== undefined || raw[0].collectionSlug)) {
    const by = new Map<string, ThemeCollectionDefinition>();
    for (const t of raw as ThemeDefinition[]) {
      const slug = t.collectionSlug ?? 'default';
      if (!by.has(slug)) by.set(slug, { slug, name: slug, themes: [] });
      by.get(slug)!.themes.push(t);
    }
    return [...by.values()];
  }
  return raw.map((c: any) => ({
    slug: c.slug ?? c.id, name: c.name ?? c.title ?? c.slug, description: c.description,
    coverImage: c.coverImage ?? c.cover, isPublished: c.isPublished ?? true, sortOrder: c.sortOrder,
    themes: (c.themes ?? []).map((t: any) => ({
      slug: t.slug ?? t.id, name: t.name ?? t.title ?? t.slug, description: t.description,
      // catalog tiers basic/premium/legendary map onto backend rarities
      rarity: ({ basic: 'common', premium: 'epic', legendary: 'legendary' } as any)[t.rarity ?? t.tier] ?? t.rarity ?? 'common',
      priceCoins: t.priceCoins ?? t.price ?? 0,
      preview: t.preview ?? { palette: t.palette ?? t.colors, gradient: t.gradient, artwork: t.artwork, tier: t.tier },
      colors: t.colors ?? t.palette, assets: t.assets, collectionSlug: t.collectionSlug ?? c.slug ?? c.id,
      isPublished: t.isPublished ?? true, sortOrder: t.sortOrder,
    })),
  })).filter((c) => c.slug);
}
