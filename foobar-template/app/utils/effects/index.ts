// All effects by id (the id is stored in uiSettings.effect and names the effect in the translations:
// settings.effect.names.<id>), and the effect each built-in theme uses with uiSettings.effect = 'auto'.

export const EFFECTS = {
    pixelDust: pixelDustEffect,
    skyBirds: skyBirdsEffect,
    lagtrain: lagtrainEffect,
    lemons: lemonsEffect,
    matrix: matrixEffect,
    glitch: glitchEffect,
    embers: embersEffect,
    tvStatic: tvStaticEffect,
    bokeh: bokehEffect,
    manga: mangaEffect,
    yukopiSky: yukopiSkyEffect,
    hyperspace: hyperspaceEffect,
    oldFilm: oldFilmEffect,
    rain: rainEffect,
} satisfies Record<string, ThemeEffect>;

export type EffectId = keyof typeof EFFECTS;
export const EFFECT_IDS = Object.keys(EFFECTS) as EffectId[];
export const AUTO_EFFECT = 'auto';

// matched by theme name, so a copy of a built-in theme under a new name has no effect of its own
export const THEME_EFFECTS: Record<string, EffectId> = {
    'foobar': 'pixelDust',
    'siinamota': 'skyBirds',
    'inabakumori': 'lagtrain',
    'tak': 'lemons',
    'Matrix': 'matrix',
    'r-906': 'glitch',
    'iyowa': 'embers',
    'ZTMY': 'tvStatic',
    'gyari': 'manga',
    'Yukopi': 'yukopiSky',
    'Star Wars': 'hyperspace',
    'B&W': 'oldFilm',
    'Rainy': 'rain',
};

export const isEffectId = (value: unknown): value is EffectId => typeof value === 'string' && value in EFFECTS;

// the effect id that runs: the chosen one, or with 'auto' the theme's own (undefined: the theme has none)
export const resolveEffectId = (choice: string, themeName: string): EffectId | undefined =>
    isEffectId(choice) ? choice : THEME_EFFECTS[themeName];
