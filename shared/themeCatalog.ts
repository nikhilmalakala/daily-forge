/**
 * DAILY FORGE — Marketplace theme catalog (shared by backend + mobile).
 *
 * MARKETPLACE RULES
 * - Collections are NOT purchasable. A collection is only a grouping/shelf.
 * - Only INDIVIDUAL themes are unlocked, each with coins (250 / 400 / 600).
 * - All 15 anime collections are EQUAL: same structure, 5 themes each,
 *   same presentation metadata (displayOrder only). No collection is
 *   featured or privileged over another.
 * - DEFAULT_THEME is free (0 coins) and always owned.
 * - All artwork is an original, anime-INSPIRED visual config (motif +
 *   symbol + gradient). No copyrighted art, logos, or character likenesses.
 */

export type ThemeTier = "basic" | "premium" | "legendary";
/** 0 = free default theme; purchasable themes cost 250 | 400 | 600 coins. */
export type ThemePriceCoins = 0 | 250 | 400 | 600;

export interface ThemePalette {
  background: string;
  surface: string;
  card: string;
  primary: string;
  secondary: string;
  accent: string;
  gold: string;
  text: string;
  muted: string;
  xpBar: string;
  coin: string;
  rankBadge: string;
  navBackground: string;
  button: string;
}

export interface ThemeArtwork {
  /** Original anime-inspired visual motif description for procedural art. */
  motif: string;
  /** Simple glyph used as the theme emblem. */
  symbol: string;
  gradientAngle: number;
}

export interface ThemeDefinition {
  id: string;
  collectionId: string;
  name: string;
  description: string;
  priceCoins: ThemePriceCoins;
  tier: ThemeTier;
  palette: ThemePalette;
  gradient: [string, string];
  artwork: ThemeArtwork;
}

export interface AnimeCollection {
  id: string;
  name: string;
  description: string;
  /** Presentation order only (1-15). Every collection is equal: 5 themes,
   *  none featured, collections themselves are never purchasable. */
  displayOrder: number;
  themeIds: string[];
}

export const ANIME_COLLECTIONS: AnimeCollection[] = [
  {
    "id": "solo-leveling",
    "name": "Solo Leveling",
    "description": "Rise from weakest hunter to monarch of shadows, one daily quest at a time.",
    "displayOrder": 1,
    "themeIds": [
      "solo-leveling-shadow-monarch",
      "solo-leveling-awakening",
      "solo-leveling-shadow-army",
      "solo-leveling-igris",
      "solo-leveling-beru"
    ]
  },
  {
    "id": "dragon-ball",
    "name": "Dragon Ball",
    "description": "Explosive energy, impossible training, and limits that exist to be broken.",
    "displayOrder": 2,
    "themeIds": [
      "dragon-ball-saiyan-dawn",
      "dragon-ball-azure-energy-wave",
      "dragon-ball-golden-ascension",
      "dragon-ball-capsule-sky",
      "dragon-ball-arena-of-legends"
    ]
  },
  {
    "id": "one-piece",
    "name": "One Piece",
    "description": "Set sail for freedom, treasure, and the crew that becomes family.",
    "displayOrder": 3,
    "themeIds": [
      "one-piece-grand-voyage",
      "one-piece-sunny-seas",
      "one-piece-treasure-tide",
      "one-piece-emperor-s-wake",
      "one-piece-island-of-dawn"
    ]
  },
  {
    "id": "naruto",
    "name": "Naruto",
    "description": "The way of the ninja: grit, bonds, and never going back on your word.",
    "displayOrder": 4,
    "themeIds": [
      "naruto-hidden-village-dawn",
      "naruto-ember-fox",
      "naruto-crimson-eye",
      "naruto-spiral-orb",
      "naruto-moonlit-shinobi"
    ]
  },
  {
    "id": "jujutsu-kaisen",
    "name": "Jujutsu Kaisen",
    "description": "Cursed energy, domain battles, and sorcerers who fight in the dark.",
    "displayOrder": 5,
    "themeIds": [
      "jujutsu-kaisen-cursed-energy",
      "jujutsu-kaisen-domain-expansion",
      "jujutsu-kaisen-azure-infinity",
      "jujutsu-kaisen-shibuya-night",
      "jujutsu-kaisen-black-flash"
    ]
  },
  {
    "id": "demon-slayer",
    "name": "Demon Slayer",
    "description": "Breathing techniques, Nichirin steel, and a heart that refuses to yield.",
    "displayOrder": 6,
    "themeIds": [
      "demon-slayer-water-breathing",
      "demon-slayer-flame-heart",
      "demon-slayer-sun-breathing",
      "demon-slayer-wisteria-night",
      "demon-slayer-thunderclap"
    ]
  },
  {
    "id": "attack-on-titan",
    "name": "Attack on Titan",
    "description": "Walls, wings of freedom, and humanity's fight to reclaim the world.",
    "displayOrder": 7,
    "themeIds": [
      "attack-on-titan-wings-of-freedom",
      "attack-on-titan-wall-dawn",
      "attack-on-titan-titan-shift",
      "attack-on-titan-scout-regiment",
      "attack-on-titan-rumbling-earth"
    ]
  },
  {
    "id": "bleach",
    "name": "Bleach",
    "description": "Soul reapers, hollow masks, and blades that carry a piece of your soul.",
    "displayOrder": 8,
    "themeIds": [
      "bleach-soul-reaper",
      "bleach-bankai-release",
      "bleach-hollow-mask",
      "bleach-seireitei-dawn",
      "bleach-crescent-moon-fang"
    ]
  },
  {
    "id": "black-clover",
    "name": "Black Clover",
    "description": "Magic knights, grimoires, and a five-leaf clover that defies fate.",
    "displayOrder": 9,
    "themeIds": [
      "black-clover-five-leaf-clover",
      "black-clover-anti-magic",
      "black-clover-magic-knight",
      "black-clover-grimoire-dawn",
      "black-clover-devil-union"
    ]
  },
  {
    "id": "hunter-x-hunter",
    "name": "Hunter x Hunter",
    "description": "Licenses, Nen aura, and a world far bigger than any map.",
    "displayOrder": 10,
    "themeIds": [
      "hunter-x-hunter-hunter-exam",
      "hunter-x-hunter-nen-aura",
      "hunter-x-hunter-chimera-night",
      "hunter-x-hunter-greed-island",
      "hunter-x-hunter-scarlet-eyes"
    ]
  },
  {
    "id": "my-hero-academia",
    "name": "My Hero Academia",
    "description": "Quirks, hero academies, and going beyond \u2014 plus ultra.",
    "displayOrder": 11,
    "themeIds": [
      "my-hero-academia-plus-ultra",
      "my-hero-academia-inherited-power",
      "my-hero-academia-hero-academy",
      "my-hero-academia-explosive-drive",
      "my-hero-academia-frostfire"
    ]
  },
  {
    "id": "chainsaw-man",
    "name": "Chainsaw Man",
    "description": "Devil contracts, public safety hunters, and dreams worth bleeding for.",
    "displayOrder": 12,
    "themeIds": [
      "chainsaw-man-devil-hunter",
      "chainsaw-man-chainsaw-heart",
      "chainsaw-man-public-safety",
      "chainsaw-man-crimson-contract",
      "chainsaw-man-hell-gate"
    ]
  },
  {
    "id": "blue-lock",
    "name": "Blue Lock",
    "description": "Ego, strikers, and a locked facility built to forge the world's best.",
    "displayOrder": 13,
    "themeIds": [
      "blue-lock-egoist-blue",
      "blue-lock-striker-s-instinct",
      "blue-lock-neo-ego-league",
      "blue-lock-golden-goal",
      "blue-lock-locked-in"
    ]
  },
  {
    "id": "tokyo-ghoul",
    "name": "Tokyo Ghoul",
    "description": "Masks, kagune, and a city where monsters hide in plain sight.",
    "displayOrder": 14,
    "themeIds": [
      "tokyo-ghoul-ghoul-mask",
      "tokyo-ghoul-kagune-crimson",
      "tokyo-ghoul-coffee-house-dusk",
      "tokyo-ghoul-one-eyed-king",
      "tokyo-ghoul-twentieth-ward"
    ]
  },
  {
    "id": "the-eminence-in-shadow",
    "name": "The Eminence in Shadow",
    "description": "A shadowbroker's grand performance, staged from behind the scenes.",
    "displayOrder": 15,
    "themeIds": [
      "the-eminence-in-shadow-shadow-garden",
      "the-eminence-in-shadow-atomic-shadow",
      "the-eminence-in-shadow-eminence-noir",
      "the-eminence-in-shadow-seven-shadows",
      "the-eminence-in-shadow-midnight-masquerade"
    ]
  }
];

export const ALL_THEMES: ThemeDefinition[] = [
  {
    "id": "solo-leveling-shadow-monarch",
    "collectionId": "solo-leveling",
    "name": "Shadow Monarch",
    "description": "Rule your routine from a throne of violet shadow and obsidian.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#0D0517",
      "surface": "#190D2B",
      "card": "#231537",
      "primary": "#8C4CE6",
      "secondary": "#D850D1",
      "accent": "#5566E7",
      "gold": "#F6C123",
      "text": "#EFEBF4",
      "muted": "#AA99C2",
      "xpBar": "#E236DA",
      "coin": "#F9C31F",
      "rankBadge": "#364AE2",
      "navBackground": "#150925",
      "button": "#7529E0"
    },
    "gradient": [
      "#8C4CE6",
      "#5566E7"
    ],
    "artwork": {
      "motif": "violet shadow flames rising from a cracked obsidian throne",
      "symbol": "\u265b",
      "gradientAngle": 0
    }
  },
  {
    "id": "solo-leveling-awakening",
    "collectionId": "solo-leveling",
    "name": "Awakening",
    "description": "The moment the system chose you \u2014 electric blue panels and sudden power.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#06111C",
      "surface": "#0D1C2B",
      "card": "#152637",
      "primary": "#4299F0",
      "secondary": "#6D47E1",
      "accent": "#4CF0DD",
      "gold": "#F6C123",
      "text": "#EBF0F4",
      "muted": "#99ADC2",
      "xpBar": "#5B2BEE",
      "coin": "#F9C31F",
      "rankBadge": "#2BEED7",
      "navBackground": "#091725",
      "button": "#1D85ED"
    },
    "gradient": [
      "#4299F0",
      "#4CF0DD"
    ],
    "artwork": {
      "motif": "electric blue system windows shattering into light shards",
      "symbol": "\u2726",
      "gradientAngle": 53
    }
  },
  {
    "id": "solo-leveling-shadow-army",
    "collectionId": "solo-leveling",
    "name": "Shadow Army",
    "description": "An army of loyal shadows marches behind every task you finish.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#0E0B1C",
      "surface": "#140F29",
      "card": "#1B1537",
      "primary": "#7A6BC7",
      "secondary": "#BD6BBA",
      "accent": "#72A1CA",
      "gold": "#F6C123",
      "text": "#EDEBF4",
      "muted": "#A099C2",
      "xpBar": "#C059BC",
      "coin": "#F9C31F",
      "rankBadge": "#5990C0",
      "navBackground": "#100D21",
      "button": "#604EBC"
    },
    "gradient": [
      "#7A6BC7",
      "#72A1CA"
    ],
    "artwork": {
      "motif": "rows of silent violet silhouettes under a crescent moon",
      "symbol": "\u263e",
      "gradientAngle": 106
    }
  },
  {
    "id": "solo-leveling-igris",
    "collectionId": "solo-leveling",
    "name": "Igris",
    "description": "Crimson-plumed knightly honor, forged in ember and dark steel.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#250808",
      "surface": "#2B0D0D",
      "card": "#371515",
      "primary": "#EB4747",
      "secondary": "#DDDA4B",
      "accent": "#EC51CA",
      "gold": "#F6C123",
      "text": "#F4EBEB",
      "muted": "#C29999",
      "xpBar": "#E8E530",
      "coin": "#F9C31F",
      "rankBadge": "#E830C0",
      "navBackground": "#250909",
      "button": "#E72323"
    },
    "gradient": [
      "#EB4747",
      "#EC51CA"
    ],
    "artwork": {
      "motif": "crimson knight plume and ember sparks over dark steel",
      "symbol": "\u265e",
      "gradientAngle": 159
    }
  },
  {
    "id": "solo-leveling-beru",
    "collectionId": "solo-leveling",
    "name": "Beru",
    "description": "Emerald chitin and venom glow \u2014 relentless, hungry, unstoppable.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#092A19",
      "surface": "#0D2B1C",
      "card": "#153726",
      "primary": "#52E099",
      "secondary": "#5487D4",
      "accent": "#8CE25A",
      "gold": "#F6C123",
      "text": "#EBF4F0",
      "muted": "#99C2AD",
      "xpBar": "#3C7CDD",
      "coin": "#F9C31F",
      "rankBadge": "#77DD3C",
      "navBackground": "#092517",
      "button": "#2FDA85"
    },
    "gradient": [
      "#52E099",
      "#8CE25A"
    ],
    "artwork": {
      "motif": "emerald chitin plates and acid-green venom glow",
      "symbol": "\u2b22",
      "gradientAngle": 212
    }
  },
  {
    "id": "dragon-ball-saiyan-dawn",
    "collectionId": "dragon-ball",
    "name": "Saiyan Dawn",
    "description": "A burning orange dawn for warriors who train before the world wakes.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#1C1006",
      "surface": "#2B1B0D",
      "card": "#372515",
      "primary": "#F5933D",
      "secondary": "#C2E642",
      "accent": "#F54761",
      "gold": "#F6C123",
      "text": "#F4EFEB",
      "muted": "#C2AC99",
      "xpBar": "#C7F425",
      "coin": "#F9C31F",
      "rankBadge": "#F42544",
      "navBackground": "#251609",
      "button": "#F37D16"
    },
    "gradient": [
      "#F5933D",
      "#F54761"
    ],
    "artwork": {
      "motif": "orange sunrise aura bursting over rocky badlands",
      "symbol": "\u2600",
      "gradientAngle": 37
    }
  },
  {
    "id": "dragon-ball-azure-energy-wave",
    "collectionId": "dragon-ball",
    "name": "Azure Energy Wave",
    "description": "Charge your focus into a spiralling azure wave of pure energy.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#071820",
      "surface": "#0D212B",
      "card": "#152C37",
      "primary": "#3DB8F5",
      "secondary": "#6342E6",
      "accent": "#47F5B5",
      "gold": "#F6C123",
      "text": "#EBF1F4",
      "muted": "#99B4C2",
      "xpBar": "#4E25F4",
      "coin": "#F9C31F",
      "rankBadge": "#25F4A8",
      "navBackground": "#091C25",
      "button": "#16A9F3"
    },
    "gradient": [
      "#3DB8F5",
      "#47F5B5"
    ],
    "artwork": {
      "motif": "spiralling azure energy beam across a starfield",
      "symbol": "\u25ce",
      "gradientAngle": 90
    }
  },
  {
    "id": "dragon-ball-golden-ascension",
    "collectionId": "dragon-ball",
    "name": "Golden Ascension",
    "description": "Golden aura, floating stone, and a power level that keeps climbing.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#251E08",
      "surface": "#2B240D",
      "card": "#372F15",
      "primary": "#FAC938",
      "secondary": "#6CEA3D",
      "accent": "#FA4248",
      "gold": "#F6C123",
      "text": "#F4F2EB",
      "muted": "#C2B899",
      "xpBar": "#59F91F",
      "coin": "#F9C31F",
      "rankBadge": "#F91F27",
      "navBackground": "#251E09",
      "button": "#F9BF10"
    },
    "gradient": [
      "#FAC938",
      "#FA4248"
    ],
    "artwork": {
      "motif": "golden aura flames and levitating stone fragments",
      "symbol": "\u25b2",
      "gradientAngle": 143
    }
  },
  {
    "id": "dragon-ball-capsule-sky",
    "collectionId": "dragon-ball",
    "name": "Capsule Sky",
    "description": "Bright capsule-city skies \u2014 clean, inventive, and full of possibility.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#EAF7F9",
      "surface": "#F4F9FA",
      "card": "#FFFFFF",
      "primary": "#22A8C3",
      "secondary": "#5C34CB",
      "accent": "#25D058",
      "gold": "#DAA60B",
      "text": "#172C30",
      "muted": "#507D86",
      "xpBar": "#4D22C3",
      "coin": "#EFB506",
      "rankBadge": "#20B64D",
      "navBackground": "#F0F8F9",
      "button": "#22A8C3"
    },
    "gradient": [
      "#22A8C3",
      "#25D058"
    ],
    "artwork": {
      "motif": "pastel sky, round capsule domes and drifting clouds",
      "symbol": "\u25cf",
      "gradientAngle": 196
    }
  },
  {
    "id": "dragon-ball-arena-of-legends",
    "collectionId": "dragon-ball",
    "name": "Arena of Legends",
    "description": "Step onto a cosmic arena where only legends remain standing.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#100517",
      "surface": "#1F0D2B",
      "card": "#291537",
      "primary": "#A552E0",
      "secondary": "#D4546E",
      "accent": "#5A8CE2",
      "gold": "#F6C123",
      "text": "#F0EBF4",
      "muted": "#B199C2",
      "xpBar": "#DD3C5C",
      "coin": "#F9C31F",
      "rankBadge": "#3C77DD",
      "navBackground": "#190925",
      "button": "#932FDA"
    },
    "gradient": [
      "#A552E0",
      "#5A8CE2"
    ],
    "artwork": {
      "motif": "cosmic tournament arena ringed by violet nebula light",
      "symbol": "\u2b1f",
      "gradientAngle": 249
    }
  },
  {
    "id": "one-piece-grand-voyage",
    "collectionId": "one-piece",
    "name": "Grand Voyage",
    "description": "Chart a course across a deep-blue sea of constellations and adventure.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#071620",
      "surface": "#0D1F2B",
      "card": "#152937",
      "primary": "#42A7F0",
      "secondary": "#7247E1",
      "accent": "#4CF0C2",
      "gold": "#F6C123",
      "text": "#EBF0F4",
      "muted": "#99B1C2",
      "xpBar": "#622BEE",
      "coin": "#F9C31F",
      "rankBadge": "#2BEEB7",
      "navBackground": "#091925",
      "button": "#1D96ED"
    },
    "gradient": [
      "#42A7F0",
      "#4CF0C2"
    ],
    "artwork": {
      "motif": "deep ocean waves under a map of golden constellations",
      "symbol": "\u2693",
      "gradientAngle": 74
    }
  },
  {
    "id": "one-piece-sunny-seas",
    "collectionId": "one-piece",
    "name": "Sunny Seas",
    "description": "Sunshine, sea spray, and a crew laughing all the way to the horizon.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#F8F2E6",
      "surface": "#FAF9F4",
      "card": "#FFFFFF",
      "primary": "#D49A11",
      "secondary": "#5EDC23",
      "accent": "#E21224",
      "gold": "#DAA60B",
      "text": "#302917",
      "muted": "#867650",
      "xpBar": "#4FD411",
      "coin": "#EFB506",
      "rankBadge": "#C6101F",
      "navBackground": "#F9F7F0",
      "button": "#D49A11"
    },
    "gradient": [
      "#D49A11",
      "#E21224"
    ],
    "artwork": {
      "motif": "sunlit waves, seagulls and a cheerful ship's prow",
      "symbol": "\u2600",
      "gradientAngle": 127
    }
  },
  {
    "id": "one-piece-treasure-tide",
    "collectionId": "one-piece",
    "name": "Treasure Tide",
    "description": "Emerald tides wash over buried gold and forgotten island ruins.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#092A1F",
      "surface": "#0D2B21",
      "card": "#15372C",
      "primary": "#4CE6B2",
      "secondary": "#506FD8",
      "accent": "#72E755",
      "gold": "#F6C123",
      "text": "#EBF4F1",
      "muted": "#99C2B4",
      "xpBar": "#365EE2",
      "coin": "#F9C31F",
      "rankBadge": "#59E236",
      "navBackground": "#09251C",
      "button": "#29E0A3"
    },
    "gradient": [
      "#4CE6B2",
      "#72E755"
    ],
    "artwork": {
      "motif": "emerald tide revealing gold coins and ancient ruins",
      "symbol": "\u25c6",
      "gradientAngle": 180
    }
  },
  {
    "id": "one-piece-emperor-s-wake",
    "collectionId": "one-piece",
    "name": "Emperor's Wake",
    "description": "Crimson storm seas part before an emperor's unstoppable wake.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#17050B",
      "surface": "#2B0D17",
      "card": "#371521",
      "primary": "#E64C7F",
      "secondary": "#D8C850",
      "accent": "#BE55E7",
      "gold": "#F6C123",
      "text": "#F4EBEE",
      "muted": "#C299A7",
      "xpBar": "#E2CE36",
      "coin": "#F9C31F",
      "rankBadge": "#B236E2",
      "navBackground": "#250912",
      "button": "#E02966"
    },
    "gradient": [
      "#E64C7F",
      "#BE55E7"
    ],
    "artwork": {
      "motif": "crimson storm seas split by a towering ship silhouette",
      "symbol": "\u265b",
      "gradientAngle": 233
    }
  },
  {
    "id": "one-piece-island-of-dawn",
    "collectionId": "one-piece",
    "name": "Island of Dawn",
    "description": "A peach-gold sunrise over a lagoon that promises a new beginning.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#F5E4DC",
      "surface": "#FAF6F4",
      "card": "#FFFFFF",
      "primary": "#D44C11",
      "secondary": "#67DC23",
      "accent": "#E212AB",
      "gold": "#DAA60B",
      "text": "#301F17",
      "muted": "#866050",
      "xpBar": "#59D411",
      "coin": "#EFB506",
      "rankBadge": "#C61096",
      "navBackground": "#F9F3F0",
      "button": "#D44C11"
    },
    "gradient": [
      "#D44C11",
      "#E212AB"
    ],
    "artwork": {
      "motif": "peach sunrise over palm silhouettes and calm lagoon",
      "symbol": "\u273f",
      "gradientAngle": 286
    }
  },
  {
    "id": "naruto-hidden-village-dawn",
    "collectionId": "naruto",
    "name": "Hidden Village Dawn",
    "description": "Mist over green rooftops \u2014 the hidden village wakes with you.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#EDF8E6",
      "surface": "#F7FAF4",
      "card": "#FFFFFF",
      "primary": "#67B82E",
      "secondary": "#3EC188",
      "accent": "#C4A631",
      "gold": "#DAA60B",
      "text": "#223017",
      "muted": "#678650",
      "xpBar": "#2EB87C",
      "coin": "#EFB506",
      "rankBadge": "#AB922B",
      "navBackground": "#F4F9F0",
      "button": "#67B82E"
    },
    "gradient": [
      "#67B82E",
      "#C4A631"
    ],
    "artwork": {
      "motif": "misty green rooftops and carved mountain faces at dawn",
      "symbol": "\u2740",
      "gradientAngle": 111
    }
  },
  {
    "id": "naruto-ember-fox",
    "collectionId": "naruto",
    "name": "Ember Fox",
    "description": "Nine tails of living ember swirl around an ancient glowing seal.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#2A1609",
      "surface": "#2B190D",
      "card": "#372315",
      "primary": "#FA8638",
      "secondary": "#94EA3D",
      "accent": "#FA4298",
      "gold": "#F6C123",
      "text": "#F4EFEB",
      "muted": "#C2A999",
      "xpBar": "#8CF91F",
      "coin": "#F9C31F",
      "rankBadge": "#F91F85",
      "navBackground": "#251409",
      "button": "#F96D10"
    },
    "gradient": [
      "#FA8638",
      "#FA4298"
    ],
    "artwork": {
      "motif": "nine ember tails curling around a glowing seal circle",
      "symbol": "\u273a",
      "gradientAngle": 164
    }
  },
  {
    "id": "naruto-crimson-eye",
    "collectionId": "naruto",
    "name": "Crimson Eye",
    "description": "A crimson eye that sees every move before it happens.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#170506",
      "surface": "#2B0D0F",
      "card": "#371518",
      "primary": "#F04251",
      "secondary": "#CDE147",
      "accent": "#EB4CF0",
      "gold": "#F6C123",
      "text": "#F4EBEC",
      "muted": "#C2999C",
      "xpBar": "#D4EE2B",
      "coin": "#F9C31F",
      "rankBadge": "#E72BEE",
      "navBackground": "#25090B",
      "button": "#ED1D2E"
    },
    "gradient": [
      "#F04251",
      "#EB4CF0"
    ],
    "artwork": {
      "motif": "crimson iris with rotating tomoe-like comma marks",
      "symbol": "\u25c9",
      "gradientAngle": 217
    }
  },
  {
    "id": "naruto-spiral-orb",
    "collectionId": "naruto",
    "name": "Spiral Orb",
    "description": "A spinning sphere of wind and willpower, held in one hand.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#06161C",
      "surface": "#0D242B",
      "card": "#152F37",
      "primary": "#3DC7F5",
      "secondary": "#A242E6",
      "accent": "#47F56D",
      "gold": "#F6C123",
      "text": "#EBF2F4",
      "muted": "#99B8C2",
      "xpBar": "#9D25F4",
      "coin": "#F9C31F",
      "rankBadge": "#25F452",
      "navBackground": "#091E25",
      "button": "#16BCF3"
    },
    "gradient": [
      "#3DC7F5",
      "#47F56D"
    ],
    "artwork": {
      "motif": "rotating blue chakra sphere with white wind streaks",
      "symbol": "\u25ce",
      "gradientAngle": 270
    }
  },
  {
    "id": "naruto-moonlit-shinobi",
    "collectionId": "naruto",
    "name": "Moonlit Shinobi",
    "description": "Indigo rooftops and a full moon \u2014 move silent, strike true.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#090C1E",
      "surface": "#0D122B",
      "card": "#151B37",
      "primary": "#6174D1",
      "secondary": "#C662AA",
      "accent": "#69D3B5",
      "gold": "#F6C123",
      "text": "#EBEDF4",
      "muted": "#99A0C2",
      "xpBar": "#CB4DA8",
      "coin": "#F9C31F",
      "rankBadge": "#4DCBA8",
      "navBackground": "#0A0F24",
      "button": "#4158C8"
    },
    "gradient": [
      "#6174D1",
      "#69D3B5"
    ],
    "artwork": {
      "motif": "indigo rooftops, full moon and a lone rooftop silhouette",
      "symbol": "\u263e",
      "gradientAngle": 323
    }
  },
  {
    "id": "jujutsu-kaisen-cursed-energy",
    "collectionId": "jujutsu-kaisen",
    "name": "Cursed Energy",
    "description": "Violet cursed flames coil around paper seals and dark intent.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#1F092A",
      "surface": "#210D2B",
      "card": "#2C1537",
      "primary": "#B447EB",
      "secondary": "#DD4B6D",
      "accent": "#5170EC",
      "gold": "#F6C123",
      "text": "#F1EBF4",
      "muted": "#B499C2",
      "xpBar": "#E8305B",
      "coin": "#F9C31F",
      "rankBadge": "#3055E8",
      "navBackground": "#1C0925",
      "button": "#A523E7"
    },
    "gradient": [
      "#B447EB",
      "#5170EC"
    ],
    "artwork": {
      "motif": "violet cursed flames licking around talisman seals",
      "symbol": "\u2726",
      "gradientAngle": 148
    }
  },
  {
    "id": "jujutsu-kaisen-domain-expansion",
    "collectionId": "jujutsu-kaisen",
    "name": "Domain Expansion",
    "description": "A black dome expands \u2014 inside it, your rules are absolute.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#090517",
      "surface": "#140D2B",
      "card": "#1E1537",
      "primary": "#6E42F0",
      "secondary": "#E14799",
      "accent": "#4CBFF0",
      "gold": "#F6C123",
      "text": "#EDEBF4",
      "muted": "#A399C2",
      "xpBar": "#EE2B93",
      "coin": "#F9C31F",
      "rankBadge": "#2BB3EE",
      "navBackground": "#100925",
      "button": "#511DED"
    },
    "gradient": [
      "#6E42F0",
      "#4CBFF0"
    ],
    "artwork": {
      "motif": "expanding black dome etched with glowing runic rings",
      "symbol": "\u2b22",
      "gradientAngle": 201
    }
  },
  {
    "id": "jujutsu-kaisen-azure-infinity",
    "collectionId": "jujutsu-kaisen",
    "name": "Azure Infinity",
    "description": "Infinite azure space where nothing can ever quite reach you.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#06131C",
      "surface": "#0D1F2B",
      "card": "#152937",
      "primary": "#3DA8F5",
      "secondary": "#BD42E6",
      "accent": "#47F58A",
      "gold": "#F6C123",
      "text": "#EBF0F4",
      "muted": "#99B1C2",
      "xpBar": "#C025F4",
      "coin": "#F9C31F",
      "rankBadge": "#25F474",
      "navBackground": "#091925",
      "button": "#1697F3"
    },
    "gradient": [
      "#3DA8F5",
      "#47F58A"
    ],
    "artwork": {
      "motif": "infinite azure geometric space with converging light lines",
      "symbol": "\u221e",
      "gradientAngle": 254
    }
  },
  {
    "id": "jujutsu-kaisen-shibuya-night",
    "collectionId": "jujutsu-kaisen",
    "name": "Shibuya Night",
    "description": "Neon rain over midnight crossings \u2014 the city never sleeps, neither do you.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#200718",
      "surface": "#2B0D21",
      "card": "#37152C",
      "primary": "#EB47B4",
      "secondary": "#DDBD4B",
      "accent": "#7251EC",
      "gold": "#F6C123",
      "text": "#F4EBF1",
      "muted": "#C299B4",
      "xpBar": "#E8C030",
      "coin": "#F9C31F",
      "rankBadge": "#5830E8",
      "navBackground": "#25091C",
      "button": "#E723A5"
    },
    "gradient": [
      "#EB47B4",
      "#7251EC"
    ],
    "artwork": {
      "motif": "neon pink and cyan city rain over midnight crossings",
      "symbol": "\u25a6",
      "gradientAngle": 307
    }
  },
  {
    "id": "jujutsu-kaisen-black-flash",
    "collectionId": "jujutsu-kaisen",
    "name": "Black Flash",
    "description": "Black lightning distorts space itself on the perfect strike.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#25080D",
      "surface": "#2B0D12",
      "card": "#37151B",
      "primary": "#F0425F",
      "secondary": "#A3E147",
      "accent": "#B44CF0",
      "gold": "#F6C123",
      "text": "#F4EBED",
      "muted": "#C299A0",
      "xpBar": "#A0EE2B",
      "coin": "#F9C31F",
      "rankBadge": "#A62BEE",
      "navBackground": "#25090E",
      "button": "#ED1D3F"
    },
    "gradient": [
      "#F0425F",
      "#B44CF0"
    ],
    "artwork": {
      "motif": "black lightning crackling through crimson distortion waves",
      "symbol": "\u26a1",
      "gradientAngle": 0
    }
  },
  {
    "id": "demon-slayer-water-breathing",
    "collectionId": "demon-slayer",
    "name": "Water Breathing",
    "description": "Flowing water forms curl like a dragon around every strike.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#051117",
      "surface": "#0D212B",
      "card": "#152C37",
      "primary": "#47B4EB",
      "secondary": "#9B4BDD",
      "accent": "#51EC8C",
      "gold": "#F6C123",
      "text": "#EBF1F4",
      "muted": "#99B4C2",
      "xpBar": "#9530E8",
      "coin": "#F9C31F",
      "rankBadge": "#30E877",
      "navBackground": "#091C25",
      "button": "#23A5E7"
    },
    "gradient": [
      "#47B4EB",
      "#51EC8C"
    ],
    "artwork": {
      "motif": "flowing ukiyo-e style water dragon curls and foam",
      "symbol": "\u224b",
      "gradientAngle": 185
    }
  },
  {
    "id": "demon-slayer-flame-heart",
    "collectionId": "demon-slayer",
    "name": "Flame Heart",
    "description": "Set your heart ablaze \u2014 roaring flames and unbreakable spirit.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#1C0C06",
      "surface": "#2B150D",
      "card": "#371E15",
      "primary": "#FA6C38",
      "secondary": "#83EA3D",
      "accent": "#FA42CF",
      "gold": "#F6C123",
      "text": "#F4EEEB",
      "muted": "#C2A499",
      "xpBar": "#76F91F",
      "coin": "#F9C31F",
      "rankBadge": "#F91FC6",
      "navBackground": "#251109",
      "button": "#F94E10"
    },
    "gradient": [
      "#FA6C38",
      "#FA42CF"
    ],
    "artwork": {
      "motif": "roaring orange flame spirals and rising sparks",
      "symbol": "\u2668",
      "gradientAngle": 238
    }
  },
  {
    "id": "demon-slayer-sun-breathing",
    "collectionId": "demon-slayer",
    "name": "Sun Breathing",
    "description": "The original breath: radiant sunlight over vermilion gates.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#F6EEE1",
      "surface": "#FAF8F4",
      "card": "#FFFFFF",
      "primary": "#DA8E0B",
      "secondary": "#1EE12E",
      "accent": "#E90C77",
      "gold": "#DAA60B",
      "text": "#302717",
      "muted": "#867250",
      "xpBar": "#0BDA1D",
      "coin": "#EFB506",
      "rankBadge": "#CB0B68",
      "navBackground": "#F9F6F0",
      "button": "#DA8E0B"
    },
    "gradient": [
      "#DA8E0B",
      "#E90C77"
    ],
    "artwork": {
      "motif": "radiant sun disc over vermilion torii silhouettes",
      "symbol": "\u2600",
      "gradientAngle": 291
    }
  },
  {
    "id": "demon-slayer-wisteria-night",
    "collectionId": "demon-slayer",
    "name": "Wisteria Night",
    "description": "Wisteria blossoms glow violet under a protective moon.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#190924",
      "surface": "#1F0D2B",
      "card": "#291537",
      "primary": "#A35CD6",
      "secondary": "#CB6E5D",
      "accent": "#64ACD8",
      "gold": "#F6C123",
      "text": "#F0EBF4",
      "muted": "#B199C2",
      "xpBar": "#D15C47",
      "coin": "#F9C31F",
      "rankBadge": "#479CD1",
      "navBackground": "#190925",
      "button": "#913BCE"
    },
    "gradient": [
      "#A35CD6",
      "#64ACD8"
    ],
    "artwork": {
      "motif": "hanging wisteria blossoms glowing under moonlight",
      "symbol": "\u2740",
      "gradientAngle": 344
    }
  },
  {
    "id": "demon-slayer-thunderclap",
    "collectionId": "demon-slayer",
    "name": "Thunderclap",
    "description": "One breath, one flash \u2014 golden thunder splits the dark.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#2A2509",
      "surface": "#2B270D",
      "card": "#373315",
      "primary": "#FAE038",
      "secondary": "#3DEA9D",
      "accent": "#FA428F",
      "gold": "#F6C123",
      "text": "#F4F3EB",
      "muted": "#C2BC99",
      "xpBar": "#1FF997",
      "coin": "#F9C31F",
      "rankBadge": "#F91F7A",
      "navBackground": "#252109",
      "button": "#F9DA10"
    },
    "gradient": [
      "#FAE038",
      "#FA428F"
    ],
    "artwork": {
      "motif": "golden lightning bolt splitting a storm-dark sky",
      "symbol": "\u26a1",
      "gradientAngle": 37
    }
  },
  {
    "id": "attack-on-titan-wings-of-freedom",
    "collectionId": "attack-on-titan",
    "name": "Wings of Freedom",
    "description": "White and azure wings carry you beyond the walls at dawn.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#06111C",
      "surface": "#0D1C2B",
      "card": "#152637",
      "primary": "#5799DB",
      "secondary": "#BB59CF",
      "accent": "#5FDD9A",
      "gold": "#F6C123",
      "text": "#EBF0F4",
      "muted": "#99ADC2",
      "xpBar": "#BE42D7",
      "coin": "#F9C31F",
      "rankBadge": "#42D787",
      "navBackground": "#091725",
      "button": "#3585D4"
    },
    "gradient": [
      "#5799DB",
      "#5FDD9A"
    ],
    "artwork": {
      "motif": "paired white and azure wings over a dawn battlefield",
      "symbol": "\u2708",
      "gradientAngle": 222
    }
  },
  {
    "id": "attack-on-titan-wall-dawn",
    "collectionId": "attack-on-titan",
    "name": "Wall Dawn",
    "description": "Amber sunrise over massive stone \u2014 safety, and a cage.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#F6ECE1",
      "surface": "#FAF8F4",
      "card": "#FFFFFF",
      "primary": "#B27734",
      "secondary": "#46BB44",
      "accent": "#BE3786",
      "gold": "#DAA60B",
      "text": "#302517",
      "muted": "#866D50",
      "xpBar": "#36B234",
      "coin": "#EFB506",
      "rankBadge": "#A63075",
      "navBackground": "#F9F5F0",
      "button": "#B27734"
    },
    "gradient": [
      "#B27734",
      "#BE3786"
    ],
    "artwork": {
      "motif": "massive stone wall silhouetted against amber sunrise",
      "symbol": "\u25ac",
      "gradientAngle": 275
    }
  },
  {
    "id": "attack-on-titan-titan-shift",
    "collectionId": "attack-on-titan",
    "name": "Titan Shift",
    "description": "Lightning, steam, and earth cracking open with raw power.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#250E08",
      "surface": "#2B130D",
      "card": "#371C15",
      "primary": "#F06542",
      "secondary": "#6BE147",
      "accent": "#F04CF0",
      "gold": "#F6C123",
      "text": "#F4EDEB",
      "muted": "#C2A199",
      "xpBar": "#58EE2B",
      "coin": "#F9C31F",
      "rankBadge": "#EE2BEE",
      "navBackground": "#250F09",
      "button": "#ED461D"
    },
    "gradient": [
      "#F06542",
      "#F04CF0"
    ],
    "artwork": {
      "motif": "lightning strike and steam erupting from cracked earth",
      "symbol": "\u26a1",
      "gradientAngle": 328
    }
  },
  {
    "id": "attack-on-titan-scout-regiment",
    "collectionId": "attack-on-titan",
    "name": "Scout Regiment",
    "description": "Forest-green cloaks and cable arcs through giant trees.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#0E2512",
      "surface": "#0F2914",
      "card": "#15371B",
      "primary": "#6BC77A",
      "secondary": "#6B77BD",
      "accent": "#CAC072",
      "gold": "#F6C123",
      "text": "#EBF4ED",
      "muted": "#99C2A0",
      "xpBar": "#5968C0",
      "coin": "#F9C31F",
      "rankBadge": "#C0B459",
      "navBackground": "#0D2110",
      "button": "#4EBC60"
    },
    "gradient": [
      "#6BC77A",
      "#CAC072"
    ],
    "artwork": {
      "motif": "forest-green cloak folds and grappling cable arcs",
      "symbol": "\u2b1f",
      "gradientAngle": 21
    }
  },
  {
    "id": "attack-on-titan-rumbling-earth",
    "collectionId": "attack-on-titan",
    "name": "Rumbling Earth",
    "description": "The earth itself rumbles under a blood-red sky.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#170705",
      "surface": "#2B110D",
      "card": "#371A15",
      "primary": "#E06552",
      "secondary": "#5DD454",
      "accent": "#C25AE2",
      "gold": "#F6C123",
      "text": "#F4ECEB",
      "muted": "#C29E99",
      "xpBar": "#47DD3C",
      "coin": "#F9C31F",
      "rankBadge": "#B73CDD",
      "navBackground": "#250D09",
      "button": "#DA462F"
    },
    "gradient": [
      "#E06552",
      "#C25AE2"
    ],
    "artwork": {
      "motif": "colossal footprints and dust storms under a blood-red sky",
      "symbol": "\u2b22",
      "gradientAngle": 74
    }
  },
  {
    "id": "bleach-soul-reaper",
    "collectionId": "bleach",
    "name": "Soul Reaper",
    "description": "Black robes, a crescent blade, and duty beyond death.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#0A101D",
      "surface": "#0E172A",
      "card": "#152137",
      "primary": "#6688CC",
      "secondary": "#C166B7",
      "accent": "#6ECFA3",
      "gold": "#F6C123",
      "text": "#EBEEF4",
      "muted": "#99A7C2",
      "xpBar": "#C653B8",
      "coin": "#F9C31F",
      "rankBadge": "#53C692",
      "navBackground": "#0B1322",
      "button": "#4770C2"
    },
    "gradient": [
      "#6688CC",
      "#6ECFA3"
    ],
    "artwork": {
      "motif": "black robes and a crescent blade against a pale moon",
      "symbol": "\u263e",
      "gradientAngle": 259
    }
  },
  {
    "id": "bleach-bankai-release",
    "collectionId": "bleach",
    "name": "Bankai Release",
    "description": "Chains shatter as violet spiritual pressure erupts skyward.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#120825",
      "surface": "#170D2B",
      "card": "#211537",
      "primary": "#7E47EB",
      "secondary": "#DD4B5A",
      "accent": "#51D7EC",
      "gold": "#F6C123",
      "text": "#EEEBF4",
      "muted": "#A799C2",
      "xpBar": "#E83043",
      "coin": "#F9C31F",
      "rankBadge": "#30D0E8",
      "navBackground": "#120925",
      "button": "#6423E7"
    },
    "gradient": [
      "#7E47EB",
      "#51D7EC"
    ],
    "artwork": {
      "motif": "exploding violet reiatsu pillars and shattered chains",
      "symbol": "\u2726",
      "gradientAngle": 312
    }
  },
  {
    "id": "bleach-hollow-mask",
    "collectionId": "bleach",
    "name": "Hollow Mask",
    "description": "A fractured white mask with crimson markings stares back.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#1D1515",
      "surface": "#201818",
      "card": "#2C2121",
      "primary": "#A88A8A",
      "secondary": "#8FA286",
      "accent": "#A490AD",
      "gold": "#F6C123",
      "text": "#F4EBEB",
      "muted": "#C29999",
      "xpBar": "#869D7B",
      "coin": "#F9C31F",
      "rankBadge": "#947B9D",
      "navBackground": "#1A1414",
      "button": "#977272"
    },
    "gradient": [
      "#A88A8A",
      "#A490AD"
    ],
    "artwork": {
      "motif": "white fractured mask with crimson markings on black",
      "symbol": "\u25d0",
      "gradientAngle": 5
    }
  },
  {
    "id": "bleach-seireitei-dawn",
    "collectionId": "bleach",
    "name": "Seireitei Dawn",
    "description": "White walls and quiet courts in soft morning light.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#D7EFF4",
      "surface": "#F4F9FA",
      "card": "#FFFFFF",
      "primary": "#349DB2",
      "secondary": "#B744BB",
      "accent": "#52BE37",
      "gold": "#DAA60B",
      "text": "#172C30",
      "muted": "#507D86",
      "xpBar": "#AE34B2",
      "coin": "#EFB506",
      "rankBadge": "#48A630",
      "navBackground": "#F0F8F9",
      "button": "#349DB2"
    },
    "gradient": [
      "#349DB2",
      "#52BE37"
    ],
    "artwork": {
      "motif": "white-walled court city under a soft morning sky",
      "symbol": "\u25a6",
      "gradientAngle": 58
    }
  },
  {
    "id": "bleach-crescent-moon-fang",
    "collectionId": "bleach",
    "name": "Crescent Moon Fang",
    "description": "A black crescent arc of energy cuts the night in two.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#06061C",
      "surface": "#0D0D2B",
      "card": "#151537",
      "primary": "#5252E0",
      "secondary": "#D4545F",
      "accent": "#5AE2A5",
      "gold": "#F6C123",
      "text": "#EBEBF4",
      "muted": "#9999C2",
      "xpBar": "#DD3C49",
      "coin": "#F9C31F",
      "rankBadge": "#3CDD94",
      "navBackground": "#090925",
      "button": "#2F2FDA"
    },
    "gradient": [
      "#5252E0",
      "#5AE2A5"
    ],
    "artwork": {
      "motif": "black crescent energy arc cutting across a night sky",
      "symbol": "\u263d",
      "gradientAngle": 111
    }
  },
  {
    "id": "black-clover-five-leaf-clover",
    "collectionId": "black-clover",
    "name": "Five-Leaf Clover",
    "description": "A five-leaf clover \u2014 where a devil's luck resides.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#082512",
      "surface": "#0D2B17",
      "card": "#153721",
      "primary": "#52E081",
      "secondary": "#5461D4",
      "accent": "#D0E25A",
      "gold": "#F6C123",
      "text": "#EBF4EE",
      "muted": "#99C2A7",
      "xpBar": "#3C4CDD",
      "coin": "#F9C31F",
      "rankBadge": "#C7DD3C",
      "navBackground": "#092512",
      "button": "#2FDA68"
    },
    "gradient": [
      "#52E081",
      "#D0E25A"
    ],
    "artwork": {
      "motif": "five-leaf clover emblem glowing over dark parchment",
      "symbol": "\u2618",
      "gradientAngle": 296
    }
  },
  {
    "id": "black-clover-anti-magic",
    "collectionId": "black-clover",
    "name": "Anti-Magic",
    "description": "Black and crimson anti-magic swirls around a rusted blade.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#190A28",
      "surface": "#1C0D2B",
      "card": "#261537",
      "primary": "#995CD6",
      "secondary": "#CB715D",
      "accent": "#64BFD8",
      "gold": "#F6C123",
      "text": "#F0EBF4",
      "muted": "#AD99C2",
      "xpBar": "#D16147",
      "coin": "#F9C31F",
      "rankBadge": "#47B3D1",
      "navBackground": "#170925",
      "button": "#853BCE"
    },
    "gradient": [
      "#995CD6",
      "#64BFD8"
    ],
    "artwork": {
      "motif": "black-red anti-magic wisps swirling around a rusted sword",
      "symbol": "\u2660",
      "gradientAngle": 349
    }
  },
  {
    "id": "black-clover-magic-knight",
    "collectionId": "black-clover",
    "name": "Magic Knight",
    "description": "An azure mantle, a star insignia, and a knight's oath.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#050D17",
      "surface": "#0D192B",
      "card": "#152337",
      "primary": "#4C8CE6",
      "secondary": "#D850A4",
      "accent": "#55E775",
      "gold": "#F6C123",
      "text": "#EBEFF4",
      "muted": "#99AAC2",
      "xpBar": "#E236A0",
      "coin": "#F9C31F",
      "rankBadge": "#36E25B",
      "navBackground": "#091525",
      "button": "#2975E0"
    },
    "gradient": [
      "#4C8CE6",
      "#55E775"
    ],
    "artwork": {
      "motif": "azure knight mantle and star insignia over castle towers",
      "symbol": "\u2605",
      "gradientAngle": 42
    }
  },
  {
    "id": "black-clover-grimoire-dawn",
    "collectionId": "black-clover",
    "name": "Grimoire Dawn",
    "description": "Floating grimoires open their golden pages at dawn.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#F5EBDC",
      "surface": "#FAF8F4",
      "card": "#FFFFFF",
      "primary": "#C38322",
      "secondary": "#34CB82",
      "accent": "#D025B6",
      "gold": "#DAA60B",
      "text": "#302617",
      "muted": "#867050",
      "xpBar": "#22C375",
      "coin": "#EFB506",
      "rankBadge": "#B620A0",
      "navBackground": "#F9F6F0",
      "button": "#C38322"
    },
    "gradient": [
      "#C38322",
      "#D025B6"
    ],
    "artwork": {
      "motif": "floating grimoires and golden pages in morning light",
      "symbol": "\u25a4",
      "gradientAngle": 95
    }
  },
  {
    "id": "black-clover-devil-union",
    "collectionId": "black-clover",
    "name": "Devil Union",
    "description": "Half devil, half human \u2014 power borrowed from the dark.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#20070D",
      "surface": "#2B0D14",
      "card": "#37151E",
      "primary": "#EB4770",
      "secondary": "#6BDD4B",
      "accent": "#7251EC",
      "gold": "#F6C123",
      "text": "#F4EBED",
      "muted": "#C299A3",
      "xpBar": "#58E830",
      "coin": "#F9C31F",
      "rankBadge": "#5830E8",
      "navBackground": "#250910",
      "button": "#E72354"
    },
    "gradient": [
      "#EB4770",
      "#7251EC"
    ],
    "artwork": {
      "motif": "half-black devil wing and crimson horn silhouette",
      "symbol": "\u265b",
      "gradientAngle": 148
    }
  },
  {
    "id": "hunter-x-hunter-hunter-exam",
    "collectionId": "hunter-x-hunter",
    "name": "Hunter Exam",
    "description": "A green badge, a forest trail, and an exam few survive.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#EAF9F2",
      "surface": "#F4FAF7",
      "card": "#FFFFFF",
      "primary": "#28BD73",
      "secondary": "#5339C6",
      "accent": "#A7CA2B",
      "gold": "#DAA60B",
      "text": "#173024",
      "muted": "#50866B",
      "xpBar": "#4428BD",
      "coin": "#EFB506",
      "rankBadge": "#93B125",
      "navBackground": "#F0F9F5",
      "button": "#28BD73"
    },
    "gradient": [
      "#28BD73",
      "#A7CA2B"
    ],
    "artwork": {
      "motif": "green exam badge and winding forest trail markers",
      "symbol": "\u271a",
      "gradientAngle": 333
    }
  },
  {
    "id": "hunter-x-hunter-nen-aura",
    "collectionId": "hunter-x-hunter",
    "name": "Nen Aura",
    "description": "Cyan aura flows like water around a perfectly honed will.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#051617",
      "surface": "#0D292B",
      "card": "#153537",
      "primary": "#42E1F0",
      "secondary": "#CF47E1",
      "accent": "#7AF04C",
      "gold": "#F6C123",
      "text": "#EBF4F4",
      "muted": "#99BEC2",
      "xpBar": "#D72BEE",
      "coin": "#F9C31F",
      "rankBadge": "#62EE2B",
      "navBackground": "#092225",
      "button": "#1DDBED"
    },
    "gradient": [
      "#42E1F0",
      "#7AF04C"
    ],
    "artwork": {
      "motif": "radiant cyan aura flames shaped like flowing water",
      "symbol": "\u224b",
      "gradientAngle": 26
    }
  },
  {
    "id": "hunter-x-hunter-chimera-night",
    "collectionId": "hunter-x-hunter",
    "name": "Chimera Night",
    "description": "Violet wing patterns shimmer over a moonlit palace.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#18061C",
      "surface": "#260D2B",
      "card": "#321537",
      "primary": "#C952E0",
      "secondary": "#D4B454",
      "accent": "#5AAEE2",
      "gold": "#F6C123",
      "text": "#F3EBF4",
      "muted": "#BB99C2",
      "xpBar": "#DDB43C",
      "coin": "#F9C31F",
      "rankBadge": "#3C9FDD",
      "navBackground": "#200925",
      "button": "#BE2FDA"
    },
    "gradient": [
      "#C952E0",
      "#5AAEE2"
    ],
    "artwork": {
      "motif": "violet insect-wing patterns over a moonlit palace",
      "symbol": "\u2b22",
      "gradientAngle": 79
    }
  },
  {
    "id": "hunter-x-hunter-greed-island",
    "collectionId": "hunter-x-hunter",
    "name": "Greed Island",
    "description": "Floating islands and sparkling cards in a game that is real.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#E5F6E1",
      "surface": "#F5FAF4",
      "card": "#FFFFFF",
      "primary": "#39C91D",
      "secondary": "#2E44D1",
      "accent": "#D6561F",
      "gold": "#DAA60B",
      "text": "#1B3017",
      "muted": "#598650",
      "xpBar": "#1D34C9",
      "coin": "#EFB506",
      "rankBadge": "#BB4B1B",
      "navBackground": "#F2F9F0",
      "button": "#39C91D"
    },
    "gradient": [
      "#39C91D",
      "#D6561F"
    ],
    "artwork": {
      "motif": "floating game islands and collectible card sparkles",
      "symbol": "\u25a6",
      "gradientAngle": 132
    }
  },
  {
    "id": "hunter-x-hunter-scarlet-eyes",
    "collectionId": "hunter-x-hunter",
    "name": "Scarlet Eyes",
    "description": "Scarlet eyes burn in the dark \u2014 beautiful and furious.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#250809",
      "surface": "#2B0D0E",
      "card": "#371516",
      "primary": "#F53D43",
      "secondary": "#42E655",
      "accent": "#8447F5",
      "gold": "#F6C123",
      "text": "#F4EBEB",
      "muted": "#C2999A",
      "xpBar": "#25F43D",
      "coin": "#F9C31F",
      "rankBadge": "#6D25F4",
      "navBackground": "#25090A",
      "button": "#F3161E"
    },
    "gradient": [
      "#F53D43",
      "#8447F5"
    ],
    "artwork": {
      "motif": "glowing scarlet irises in surrounding darkness",
      "symbol": "\u25c9",
      "gradientAngle": 185
    }
  },
  {
    "id": "my-hero-academia-plus-ultra",
    "collectionId": "my-hero-academia",
    "name": "Plus Ultra",
    "description": "Bold hero stripes and starbursts \u2014 go beyond, plus ultra.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#D7E3F4",
      "surface": "#F4F7FA",
      "card": "#FFFFFF",
      "primary": "#1162D4",
      "secondary": "#DC2395",
      "accent": "#12E23F",
      "gold": "#DAA60B",
      "text": "#172230",
      "muted": "#506786",
      "xpBar": "#D4118A",
      "coin": "#EFB506",
      "rankBadge": "#10C638",
      "navBackground": "#F0F4F9",
      "button": "#1162D4"
    },
    "gradient": [
      "#1162D4",
      "#12E23F"
    ],
    "artwork": {
      "motif": "bold blue and red hero stripes with starburst rays",
      "symbol": "\u2605",
      "gradientAngle": 10
    }
  },
  {
    "id": "my-hero-academia-inherited-power",
    "collectionId": "my-hero-academia",
    "name": "Inherited Power",
    "description": "Green lightning crackles through a fist carrying generations of power.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#061C0F",
      "surface": "#0D2B19",
      "card": "#153723",
      "primary": "#47EB8B",
      "secondary": "#7C4BDD",
      "accent": "#ECE651",
      "gold": "#F6C123",
      "text": "#EBF4EF",
      "muted": "#99C2AA",
      "xpBar": "#6E30E8",
      "coin": "#F9C31F",
      "rankBadge": "#E8E230",
      "navBackground": "#092515",
      "button": "#23E774"
    },
    "gradient": [
      "#47EB8B",
      "#ECE651"
    ],
    "artwork": {
      "motif": "green lightning veins crackling over a clenched fist",
      "symbol": "\u26a1",
      "gradientAngle": 63
    }
  },
  {
    "id": "my-hero-academia-hero-academy",
    "collectionId": "my-hero-academia",
    "name": "Hero Academy",
    "description": "Glass towers and bright skies where heroes are made.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#E1EFF6",
      "surface": "#F4F8FA",
      "card": "#FFFFFF",
      "primary": "#2E8AB8",
      "secondary": "#C13E91",
      "accent": "#4EC431",
      "gold": "#DAA60B",
      "text": "#172830",
      "muted": "#507486",
      "xpBar": "#B82E85",
      "coin": "#EFB506",
      "rankBadge": "#45AB2B",
      "navBackground": "#F0F6F9",
      "button": "#2E8AB8"
    },
    "gradient": [
      "#2E8AB8",
      "#4EC431"
    ],
    "artwork": {
      "motif": "glass academy towers under a bright heroic sky",
      "symbol": "\u25a6",
      "gradientAngle": 116
    }
  },
  {
    "id": "my-hero-academia-explosive-drive",
    "collectionId": "my-hero-academia",
    "name": "Explosive Drive",
    "description": "Orange bursts and smoke \u2014 victory, no matter what.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#251408",
      "surface": "#2B1A0D",
      "card": "#372415",
      "primary": "#FA8C38",
      "secondary": "#3DEAA2",
      "accent": "#D842FA",
      "gold": "#F6C123",
      "text": "#F4EFEB",
      "muted": "#C2AB99",
      "xpBar": "#1FF99E",
      "coin": "#F9C31F",
      "rankBadge": "#D11FF9",
      "navBackground": "#251509",
      "button": "#F97510"
    },
    "gradient": [
      "#FA8C38",
      "#D842FA"
    ],
    "artwork": {
      "motif": "orange explosion bursts and smoke plumes",
      "symbol": "\u273a",
      "gradientAngle": 169
    }
  },
  {
    "id": "my-hero-academia-frostfire",
    "collectionId": "my-hero-academia",
    "name": "Frostfire",
    "description": "Half flame, half frost \u2014 two powers, one resolve.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#2A090E",
      "surface": "#2B0D12",
      "card": "#37151B",
      "primary": "#E64C66",
      "secondary": "#50D85D",
      "accent": "#6955E7",
      "gold": "#F6C123",
      "text": "#F4EBED",
      "muted": "#C299A0",
      "xpBar": "#36E247",
      "coin": "#F9C31F",
      "rankBadge": "#4D36E2",
      "navBackground": "#25090E",
      "button": "#E02947"
    },
    "gradient": [
      "#E64C66",
      "#6955E7"
    ],
    "artwork": {
      "motif": "split red flame and blue ice crystals facing off",
      "symbol": "\u25d0",
      "gradientAngle": 222
    }
  },
  {
    "id": "chainsaw-man-devil-hunter",
    "collectionId": "chainsaw-man",
    "name": "Devil Hunter",
    "description": "Crimson teeth and smoke \u2014 a hunter who never backs down.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#1C060A",
      "surface": "#2B0D12",
      "card": "#37151B",
      "primary": "#EB4763",
      "secondary": "#6FDD4B",
      "accent": "#8C51EC",
      "gold": "#F6C123",
      "text": "#F4EBED",
      "muted": "#C299A0",
      "xpBar": "#5EE830",
      "coin": "#F9C31F",
      "rankBadge": "#7730E8",
      "navBackground": "#25090E",
      "button": "#E72343"
    },
    "gradient": [
      "#EB4763",
      "#8C51EC"
    ],
    "artwork": {
      "motif": "crimson chainsaw teeth silhouette against smoky grey",
      "symbol": "\u2699",
      "gradientAngle": 47
    }
  },
  {
    "id": "chainsaw-man-chainsaw-heart",
    "collectionId": "chainsaw-man",
    "name": "Chainsaw Heart",
    "description": "An engine heart that roars back to life with one pull.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#200F07",
      "surface": "#2B160D",
      "card": "#371F15",
      "primary": "#F5743D",
      "secondary": "#42E679",
      "accent": "#CD47F5",
      "gold": "#F6C123",
      "text": "#F4EEEB",
      "muted": "#C2A599",
      "xpBar": "#25F46A",
      "coin": "#F9C31F",
      "rankBadge": "#C325F4",
      "navBackground": "#251109",
      "button": "#F35916"
    },
    "gradient": [
      "#F5743D",
      "#CD47F5"
    ],
    "artwork": {
      "motif": "glowing orange engine heart with pull-cord sparks",
      "symbol": "\u2665",
      "gradientAngle": 100
    }
  },
  {
    "id": "chainsaw-man-public-safety",
    "collectionId": "chainsaw-man",
    "name": "Public Safety",
    "description": "Navy uniforms and city grids \u2014 order against the devils.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#0C1321",
      "surface": "#0F1829",
      "card": "#152137",
      "primary": "#6B8AC7",
      "secondary": "#BD6B7A",
      "accent": "#72CA77",
      "gold": "#F6C123",
      "text": "#EBEEF4",
      "muted": "#99A7C2",
      "xpBar": "#C0596C",
      "coin": "#F9C31F",
      "rankBadge": "#59C05E",
      "navBackground": "#0D1421",
      "button": "#4E72BC"
    },
    "gradient": [
      "#6B8AC7",
      "#72CA77"
    ],
    "artwork": {
      "motif": "navy uniform tones, badges and city surveillance grid",
      "symbol": "\u25a6",
      "gradientAngle": 153
    }
  },
  {
    "id": "chainsaw-man-crimson-contract",
    "collectionId": "chainsaw-man",
    "name": "Crimson Contract",
    "description": "A blood-red seal on black parchment: power has a price.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#2A0919",
      "surface": "#2B0D1C",
      "card": "#371526",
      "primary": "#F04299",
      "secondary": "#6BE147",
      "accent": "#4C6DF0",
      "gold": "#F6C123",
      "text": "#F4EBF0",
      "muted": "#C299AD",
      "xpBar": "#58EE2B",
      "coin": "#F9C31F",
      "rankBadge": "#2B52EE",
      "navBackground": "#250917",
      "button": "#ED1D85"
    },
    "gradient": [
      "#F04299",
      "#4C6DF0"
    ],
    "artwork": {
      "motif": "blood-red contract seal dripping over black parchment",
      "symbol": "\u2712",
      "gradientAngle": 206
    }
  },
  {
    "id": "chainsaw-man-hell-gate",
    "collectionId": "chainsaw-man",
    "name": "Hell Gate",
    "description": "Violet hellfire and chains guard a gate best left closed.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#100517",
      "surface": "#1F0D2B",
      "card": "#291537",
      "primary": "#A64CE6",
      "secondary": "#D8D450",
      "accent": "#55E7CA",
      "gold": "#F6C123",
      "text": "#F0EBF4",
      "muted": "#B199C2",
      "xpBar": "#E2DD36",
      "coin": "#F9C31F",
      "rankBadge": "#36E2C0",
      "navBackground": "#190925",
      "button": "#9429E0"
    },
    "gradient": [
      "#A64CE6",
      "#55E7CA"
    ],
    "artwork": {
      "motif": "violet hellfire gate with chains and falling ash",
      "symbol": "\u2b1f",
      "gradientAngle": 259
    }
  },
  {
    "id": "blue-lock-egoist-blue",
    "collectionId": "blue-lock",
    "name": "Egoist Blue",
    "description": "Electric blue hexagons and spotlights \u2014 feed your ego.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#070F20",
      "surface": "#0D162B",
      "card": "#151F37",
      "primary": "#3D74F5",
      "secondary": "#E6426E",
      "accent": "#47F564",
      "gold": "#F6C123",
      "text": "#EBEEF4",
      "muted": "#99A5C2",
      "xpBar": "#F4255C",
      "coin": "#F9C31F",
      "rankBadge": "#25F447",
      "navBackground": "#091125",
      "button": "#1659F3"
    },
    "gradient": [
      "#3D74F5",
      "#47F564"
    ],
    "artwork": {
      "motif": "electric blue hexagonal pitch patterns and spotlight beams",
      "symbol": "\u2b22",
      "gradientAngle": 84
    }
  },
  {
    "id": "blue-lock-striker-s-instinct",
    "collectionId": "blue-lock",
    "name": "Striker's Instinct",
    "description": "A cyan reticle locks on \u2014 one shot, one goal.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#082025",
      "surface": "#0D262B",
      "card": "#153237",
      "primary": "#3DD6F5",
      "secondary": "#E642B2",
      "accent": "#95F547",
      "gold": "#F6C123",
      "text": "#EBF3F4",
      "muted": "#99BBC2",
      "xpBar": "#F425B2",
      "coin": "#F9C31F",
      "rankBadge": "#82F425",
      "navBackground": "#092025",
      "button": "#16CEF3"
    },
    "gradient": [
      "#3DD6F5",
      "#95F547"
    ],
    "artwork": {
      "motif": "cyan target reticle locking onto a glowing goal frame",
      "symbol": "\u25ce",
      "gradientAngle": 137
    }
  },
  {
    "id": "blue-lock-neo-ego-league",
    "collectionId": "blue-lock",
    "name": "Neo Ego League",
    "description": "Violet floodlights over a futuristic pitch of rival egos.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#11092A",
      "surface": "#140D2B",
      "card": "#1E1537",
      "primary": "#7047EB",
      "secondary": "#DD964B",
      "accent": "#51ECA6",
      "gold": "#F6C123",
      "text": "#EDEBF4",
      "muted": "#A399C2",
      "xpBar": "#E88F30",
      "coin": "#F9C31F",
      "rankBadge": "#30E895",
      "navBackground": "#100925",
      "button": "#5423E7"
    },
    "gradient": [
      "#7047EB",
      "#51ECA6"
    ],
    "artwork": {
      "motif": "violet stadium floodlights over a futuristic pitch",
      "symbol": "\u25a6",
      "gradientAngle": 190
    }
  },
  {
    "id": "blue-lock-golden-goal",
    "collectionId": "blue-lock",
    "name": "Golden Goal",
    "description": "A golden trail arcs into the net as the sun sets.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#171305",
      "surface": "#2B240D",
      "card": "#372F15",
      "primary": "#FACD38",
      "secondary": "#3DD0EA",
      "accent": "#F742FA",
      "gold": "#F6C123",
      "text": "#F4F2EB",
      "muted": "#C2B899",
      "xpBar": "#1FD9F9",
      "coin": "#F9C31F",
      "rankBadge": "#F61FF9",
      "navBackground": "#251E09",
      "button": "#F9C310"
    },
    "gradient": [
      "#FACD38",
      "#F742FA"
    ],
    "artwork": {
      "motif": "golden ball trail arcing into a net at sunset",
      "symbol": "\u25cf",
      "gradientAngle": 243
    }
  },
  {
    "id": "blue-lock-locked-in",
    "collectionId": "blue-lock",
    "name": "Locked In",
    "description": "Dark corridors, blue neon, and total focus \u2014 locked in.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#08111A",
      "surface": "#0D1C2B",
      "card": "#152637",
      "primary": "#6199D1",
      "secondary": "#C66262",
      "accent": "#90D369",
      "gold": "#F6C123",
      "text": "#EBF0F4",
      "muted": "#99ADC2",
      "xpBar": "#CB4D4D",
      "coin": "#F9C31F",
      "rankBadge": "#7BCB4D",
      "navBackground": "#0A1724",
      "button": "#4185C8"
    },
    "gradient": [
      "#6199D1",
      "#90D369"
    ],
    "artwork": {
      "motif": "dark training facility corridors with blue neon strips",
      "symbol": "\u25ac",
      "gradientAngle": 296
    }
  },
  {
    "id": "tokyo-ghoul-ghoul-mask",
    "collectionId": "tokyo-ghoul",
    "name": "Ghoul Mask",
    "description": "A white mask with a zipper grin hides in charcoal shadow.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#1B1212",
      "surface": "#221616",
      "card": "#2E1F1F",
      "primary": "#AD8585",
      "secondary": "#82A687",
      "accent": "#9A8BB1",
      "gold": "#F6C123",
      "text": "#F4EBEB",
      "muted": "#C29999",
      "xpBar": "#75A37C",
      "coin": "#F9C31F",
      "rankBadge": "#8775A3",
      "navBackground": "#1C1212",
      "button": "#9D6C6C"
    },
    "gradient": [
      "#AD8585",
      "#9A8BB1"
    ],
    "artwork": {
      "motif": "white eye-patch mask with zipper grin on charcoal",
      "symbol": "\u25d0",
      "gradientAngle": 121
    }
  },
  {
    "id": "tokyo-ghoul-kagune-crimson",
    "collectionId": "tokyo-ghoul",
    "name": "Kagune Crimson",
    "description": "Crimson tendrils unfurl like wings from your back.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#2A090F",
      "surface": "#2B0D13",
      "card": "#37151C",
      "primary": "#F53D62",
      "secondary": "#42E64D",
      "accent": "#5847F5",
      "gold": "#F6C123",
      "text": "#F4EBED",
      "muted": "#C299A1",
      "xpBar": "#25F433",
      "coin": "#F9C31F",
      "rankBadge": "#3A25F4",
      "navBackground": "#25090F",
      "button": "#F31643"
    },
    "gradient": [
      "#F53D62",
      "#5847F5"
    ],
    "artwork": {
      "motif": "crimson kagune tendrils unfurling like wings",
      "symbol": "\u273a",
      "gradientAngle": 174
    }
  },
  {
    "id": "tokyo-ghoul-coffee-house-dusk",
    "collectionId": "tokyo-ghoul",
    "name": "Coffee House Dusk",
    "description": "Warm caf\u00e9 light and coffee steam \u2014 a rare moment of peace.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#F4E5D7",
      "surface": "#FAF7F4",
      "card": "#FFFFFF",
      "primary": "#B26F34",
      "secondary": "#44BBA9",
      "accent": "#9337BE",
      "gold": "#DAA60B",
      "text": "#302317",
      "muted": "#866950",
      "xpBar": "#34B29F",
      "coin": "#EFB506",
      "rankBadge": "#8130A6",
      "navBackground": "#F9F4F0",
      "button": "#B26F34"
    },
    "gradient": [
      "#B26F34",
      "#9337BE"
    ],
    "artwork": {
      "motif": "warm caf\u00e9 windows and coffee steam at dusk",
      "symbol": "\u2668",
      "gradientAngle": 227
    }
  },
  {
    "id": "tokyo-ghoul-one-eyed-king",
    "collectionId": "tokyo-ghoul",
    "name": "One-Eyed King",
    "description": "One violet eye above a crown of dark shards.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#0F061C",
      "surface": "#190D2B",
      "card": "#231537",
      "primary": "#8D52E0",
      "secondary": "#D4C954",
      "accent": "#5AE2A5",
      "gold": "#F6C123",
      "text": "#EFEBF4",
      "muted": "#AA99C2",
      "xpBar": "#DDCF3C",
      "coin": "#F9C31F",
      "rankBadge": "#3CDD94",
      "navBackground": "#150925",
      "button": "#762FDA"
    },
    "gradient": [
      "#8D52E0",
      "#5AE2A5"
    ],
    "artwork": {
      "motif": "single violet eye above a crown of dark shards",
      "symbol": "\u265b",
      "gradientAngle": 280
    }
  },
  {
    "id": "tokyo-ghoul-twentieth-ward",
    "collectionId": "tokyo-ghoul",
    "name": "Twentieth Ward",
    "description": "Rain over blue-grey rooftops in the quiet twentieth ward.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#0A171D",
      "surface": "#0E212A",
      "card": "#152C37",
      "primary": "#66AACC",
      "secondary": "#C1666B",
      "accent": "#A9CF6E",
      "gold": "#F6C123",
      "text": "#EBF1F4",
      "muted": "#99B4C2",
      "xpBar": "#C65359",
      "coin": "#F9C31F",
      "rankBadge": "#9AC653",
      "navBackground": "#0B1B22",
      "button": "#4799C2"
    },
    "gradient": [
      "#66AACC",
      "#A9CF6E"
    ],
    "artwork": {
      "motif": "rainy blue-grey city ward rooftops at midnight",
      "symbol": "\u25a6",
      "gradientAngle": 333
    }
  },
  {
    "id": "the-eminence-in-shadow-shadow-garden",
    "collectionId": "the-eminence-in-shadow",
    "name": "Shadow Garden",
    "description": "Emerald shadows and moonlit roses hide a garden of agents.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#0A281E",
      "surface": "#0D2B21",
      "card": "#15372C",
      "primary": "#5CD6AD",
      "secondary": "#C35DCB",
      "accent": "#D8D464",
      "gold": "#F6C123",
      "text": "#EBF4F1",
      "muted": "#99C2B4",
      "xpBar": "#C847D1",
      "coin": "#F9C31F",
      "rankBadge": "#D1CD47",
      "navBackground": "#09251C",
      "button": "#3BCE9D"
    },
    "gradient": [
      "#5CD6AD",
      "#D8D464"
    ],
    "artwork": {
      "motif": "emerald garden shadows and moonlit rose hedges",
      "symbol": "\u2740",
      "gradientAngle": 158
    }
  },
  {
    "id": "the-eminence-in-shadow-atomic-shadow",
    "collectionId": "the-eminence-in-shadow",
    "name": "Atomic Shadow",
    "description": "A violet ring expands over the night city \u2014 atomic, absolute.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#110517",
      "surface": "#210D2B",
      "card": "#2C1537",
      "primary": "#B642F0",
      "secondary": "#DAE147",
      "accent": "#4CF0DD",
      "gold": "#F6C123",
      "text": "#F1EBF4",
      "muted": "#B499C2",
      "xpBar": "#E4EE2B",
      "coin": "#F9C31F",
      "rankBadge": "#2BEED7",
      "navBackground": "#1C0925",
      "button": "#A71DED"
    },
    "gradient": [
      "#B642F0",
      "#4CF0DD"
    ],
    "artwork": {
      "motif": "violet atomic blast ring expanding over a night city",
      "symbol": "\u25ce",
      "gradientAngle": 211
    }
  },
  {
    "id": "the-eminence-in-shadow-eminence-noir",
    "collectionId": "the-eminence-in-shadow",
    "name": "Eminence Noir",
    "description": "A black cloak against a silver moon, pulling every string.",
    "priceCoins": 400,
    "tier": "premium",
    "palette": {
      "background": "#0A0A18",
      "surface": "#111127",
      "card": "#171736",
      "primary": "#7070C2",
      "secondary": "#B8946F",
      "accent": "#77C582",
      "gold": "#F6C123",
      "text": "#EBEBF4",
      "muted": "#9999C2",
      "xpBar": "#BA8C5E",
      "coin": "#F9C31F",
      "rankBadge": "#5EBA6B",
      "navBackground": "#0E0E20",
      "button": "#5454B6"
    },
    "gradient": [
      "#7070C2",
      "#77C582"
    ],
    "artwork": {
      "motif": "black cloak silhouette against a silver full moon",
      "symbol": "\u263e",
      "gradientAngle": 264
    }
  },
  {
    "id": "the-eminence-in-shadow-seven-shadows",
    "collectionId": "the-eminence-in-shadow",
    "name": "Seven Shadows",
    "description": "Seven hooded silhouettes stand ready in blue mist.",
    "priceCoins": 250,
    "tier": "basic",
    "palette": {
      "background": "#071820",
      "surface": "#0D212B",
      "card": "#152C37",
      "primary": "#52B1E0",
      "secondary": "#D4545B",
      "accent": "#AEE25A",
      "gold": "#F6C123",
      "text": "#EBF1F4",
      "muted": "#99B4C2",
      "xpBar": "#DD3C44",
      "coin": "#F9C31F",
      "rankBadge": "#9FDD3C",
      "navBackground": "#091C25",
      "button": "#2FA1DA"
    },
    "gradient": [
      "#52B1E0",
      "#AEE25A"
    ],
    "artwork": {
      "motif": "seven hooded silhouettes in blue mist",
      "symbol": "\u2b1f",
      "gradientAngle": 317
    }
  },
  {
    "id": "the-eminence-in-shadow-midnight-masquerade",
    "collectionId": "the-eminence-in-shadow",
    "name": "Midnight Masquerade",
    "description": "Magenta masks and chandelier glow \u2014 the performance begins.",
    "priceCoins": 600,
    "tier": "legendary",
    "palette": {
      "background": "#25081E",
      "surface": "#2B0D24",
      "card": "#37152F",
      "primary": "#E64CBF",
      "secondary": "#52D850",
      "accent": "#55C7E7",
      "gold": "#F6C123",
      "text": "#F4EBF2",
      "muted": "#C299B8",
      "xpBar": "#39E236",
      "coin": "#F9C31F",
      "rankBadge": "#36BDE2",
      "navBackground": "#25091E",
      "button": "#E029B2"
    },
    "gradient": [
      "#E64CBF",
      "#55C7E7"
    ],
    "artwork": {
      "motif": "magenta masquerade masks and ballroom chandelier glow",
      "symbol": "\u2660",
      "gradientAngle": 10
    }
  }
];

export const DEFAULT_THEME: ThemeDefinition = {
  "id": "default",
  "collectionId": "default",
  "name": "Daily Forge Default",
  "description": "The free starter theme \u2014 deep forge navy with electric blue energy. Always unlocked.",
  "priceCoins": 0,
  "tier": "basic",
  "palette": {
    "background": "#050A17",
    "surface": "#0D162B",
    "card": "#151F37",
    "primary": "#527CE0",
    "secondary": "#7F54D4",
    "accent": "#5ACBE2",
    "gold": "#F6C123",
    "text": "#EBEEF4",
    "muted": "#99A5C2",
    "xpBar": "#713CDD",
    "coin": "#F9C31F",
    "rankBadge": "#3CC2DD",
    "navBackground": "#091125",
    "button": "#2F62DA"
  },
  "gradient": [
    "#527CE0",
    "#5ACBE2"
  ],
  "artwork": {
    "motif": "anvil sparks rising into a navy forge night",
    "symbol": "\u2692",
    "gradientAngle": 135
  }
};

export function getThemeById(id: string): ThemeDefinition | undefined {
  if (id === DEFAULT_THEME.id) return DEFAULT_THEME;
  return ALL_THEMES.find((t) => t.id === id);
}

export function getCollectionById(id: string): AnimeCollection | undefined {
  return ANIME_COLLECTIONS.find((c) => c.id === id);
}

export function getThemesByCollection(collectionId: string): ThemeDefinition[] {
  return ALL_THEMES.filter((t) => t.collectionId === collectionId);
}

/**
 * Compatibility shape for consumers that expect nested collections
 * (slug/themes/colors). Derived from the canonical flat catalog above;
 * every collection remains equal and only individual themes are purchasable.
 */
export interface ThemeCollectionWithThemes extends AnimeCollection {
  slug: string;
  sortOrder: number;
  isPublished: boolean;
  themes: (ThemeDefinition & {
    slug: string;
    collectionSlug: string;
    rarity: ThemeTier;
    colors: ThemePalette;
    sortOrder: number;
    isPublished: boolean;
  })[];
}

export const THEME_COLLECTIONS: ThemeCollectionWithThemes[] = ANIME_COLLECTIONS.map(
  (collection) => ({
    ...collection,
    slug: collection.id,
    sortOrder: collection.displayOrder,
    isPublished: true,
    themes: getThemesByCollection(collection.id).map((theme, index) => ({
      ...theme,
      slug: theme.id,
      collectionSlug: theme.collectionId,
      rarity: theme.tier,
      colors: theme.palette,
      sortOrder: index + 1,
      isPublished: true,
    })),
  }),
);
