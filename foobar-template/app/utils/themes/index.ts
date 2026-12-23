// how shown Markdown reads by default (InputsMarkdown: text size, spacing, font)
export const defaultReadingPreferences: ReadingPreferences = {
    fontSize: 12,
    lineHeight: 1.6,
    letterSpacing: 0,
    fontFamily: READING_APP_FONT,
};

// Saved reading preferences within the supported ranges (missing or old values: the defaults)
export function normalizeReadingPreferences(value?: Partial<ReadingPreferences> | null): ReadingPreferences {
    const bounded = (value: unknown, fallback: number, min: number, max: number) =>
        typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
    return {
        fontSize: bounded(value?.fontSize, defaultReadingPreferences.fontSize, 8, 40),
        lineHeight: bounded(value?.lineHeight, defaultReadingPreferences.lineHeight, 1, 3),
        letterSpacing: bounded(value?.letterSpacing, defaultReadingPreferences.letterSpacing, -1, 4),
        fontFamily: normalizeReadingFont(value?.fontFamily),
    };
}

export const defaultUISettings : UISettings = {
    readingPreferences: { ...defaultReadingPreferences },

    // TEME
    selectedTheme: 'fooobar' as string,
    colorThemes: [] as ColorTheme[],

    // AKCIJE
    showQuickActionsOnHover: false as boolean,
    showThemeButton: true as boolean,

    // EFEKTI
    glassEffect: true as boolean,
    blurStrength: 8 as number,
    cardOpacity: 0.25 as number,
    radiusSize: 1 as number,

    // FONT
    fontFamily: DEFAULT_FONT as string,
    fontScale: DEFAULT_FONT_SCALE as number,

    // EFEKT
    effect: 'auto' as string,
};

export const defaultColors: RootColors = JSONIFY(foobarTheme.colors);

export const defaultImages: ThemeImages = JSONIFY(foobarTheme.images);

export const defaultColorTheme = JSONIFY(foobarTheme) as ColorTheme;

export const defaultColorThemes = [
    defaultColorTheme,
    siinamotaTheme,
    inabakumoriTheme,
    takTheme,
    matrixTheme,
    r906Theme,
    iyowaTheme,
    ztmyTheme,
    gyariTheme,
    yukopiTheme,
    starWarsTheme,
    bwTheme,
    rainyTheme,
]