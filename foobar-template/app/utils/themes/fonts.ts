// Interface fonts (UI settings ⇒ Font). Every font covers the Croatian letters (č ć ž š đ: latin-ext).
// The web fonts are declared in nuxt.config.ts ⇒ fonts.families (global: their @font-face rules are always present, but the
// browser downloads a font's files only once something uses it). When adding a font, add it there too.

export type AppFontCategory = 'sans' | 'serif' | 'mono' | 'other';

export interface AppFont {
    name: string;              // stored in uiSettings.fontFamily; also the CSS family name (except 'system')
    category: AppFontCategory;
    fallback: string;          // generic fallback while the font loads or if it fails
}

export const DEFAULT_FONT = 'Poppins';
export const SYSTEM_FONT = 'system';   // the operating system's UI font: nothing to download

export const APP_FONTS: AppFont[] = [
    { name: 'Poppins',               category: 'sans',  fallback: 'sans-serif' },
    { name: SYSTEM_FONT,             category: 'sans',  fallback: 'sans-serif' },
    { name: 'Inter',                 category: 'sans',  fallback: 'sans-serif' },
    { name: 'Roboto',                category: 'sans',  fallback: 'sans-serif' },
    { name: 'Open Sans',             category: 'sans',  fallback: 'sans-serif' },
    { name: 'Nunito',                category: 'sans',  fallback: 'sans-serif' },
    { name: 'Montserrat',            category: 'sans',  fallback: 'sans-serif' },
    { name: 'DM Sans',               category: 'sans',  fallback: 'sans-serif' },
    { name: 'Work Sans',             category: 'sans',  fallback: 'sans-serif' },
    { name: 'Merriweather',          category: 'serif', fallback: 'serif' },
    { name: 'Lora',                  category: 'serif', fallback: 'serif' },
    { name: 'JetBrains Mono',        category: 'mono',  fallback: 'monospace' },
    { name: 'Atkinson Hyperlegible', category: 'other', fallback: 'sans-serif' },
    { name: 'Comic Neue',            category: 'other', fallback: 'sans-serif' },
    { name: 'Pixelify Sans',         category: 'other', fallback: 'sans-serif' },
];

// text size steps (multiplies Tailwind's text-* sizes, not spacing): S · M · L · XL
export const FONT_SCALES = [0.9, 1, 1.125, 1.25] as const;
export const DEFAULT_FONT_SCALE = 1;

export const findAppFont = (name: string | undefined) => APP_FONTS.find((font) => font.name === name);

// the CSS font-family value for a font name (unknown names fall back to the default font)
export const fontFamilyCss = (name: string | undefined) => {
    const font = findAppFont(name) ?? findAppFont(DEFAULT_FONT)!;
    if (font.name === SYSTEM_FONT) return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    return `"${font.name}", ${font.fallback}`;
};

// Text being read (InputsMarkdown): follows the interface font unless the user picked another one
export const READING_APP_FONT = 'app';

// a saved reading font as a known one
export const normalizeReadingFont = (name: string | undefined) => findAppFont(name)?.name ?? READING_APP_FONT;

// the CSS font-family value for a reading font
export const readingFontCss = (name: string | undefined) => {
    const font = normalizeReadingFont(name);
    return font === READING_APP_FONT ? 'var(--app-font)' : fontFamilyCss(font);
};

// writes --app-font (body font-family) and --font-scale (text sizes, main.css @theme) to <html>
export const applyFontVars = (settings: Pick<UISettings, 'fontFamily' | 'fontScale'>) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement.style;
    root.setProperty('--app-font', fontFamilyCss(settings.fontFamily));
    root.setProperty('--font-scale', String(settings.fontScale || DEFAULT_FONT_SCALE));
};
