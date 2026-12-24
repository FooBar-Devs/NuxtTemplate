// Theme helpers used by the theme store: applying a theme to the document, the light / dark reveal, theme lookups
// and import / export. Plain functions (no store state), auto-imported like every utils/*/*.ts file.

// #region LOOKUPS & COPIES

// deep copy of a theme (or part of one), detached from the store's reactivity
export const cloneTheme = <T>(theme: T): T => JSONIFY(theme) as T;

// the user's themes followed by the built-in ones (the order of the theme list and of cycling)
export const allColorThemes = (customThemes: ColorTheme[]): ColorTheme[] => customThemes.concat(defaultColorThemes);

// the theme after the one named currentName (wraps around; the first one when currentName is not in the list)
export const getNextTheme = (themes: ColorTheme[], currentName: string): ColorTheme | undefined =>
    themes[(themes.findIndex((theme) => theme.name === currentName) + 1) % themes.length];

export const findThemeColor = (colors: RootColor[], property: string): RootColor | undefined =>
    colors.find((color) => color.property === property);

// a theme's colours for one mode by role, for previews (theme cards). Text on the background / on the primary swap
// their property names between the modes. The page gradient is translucent, so it is drawn over white / black.
const SWATCH_ACCENTS = ['primary', 'secondary', 'confirm', 'warning', 'error'] as const;
export const themeSwatch = (theme: ColorTheme, mode: ThemeVariant) => {
    const value = (property: string) => findThemeColor(theme.colors[mode], property)?.value ?? 'transparent';
    const other = mode === 'light' ? 'dark' : 'light';
    return {
        mode,
        background: `${value(`--color-UI-bg-gradient-${mode}`)}, ${mode === 'light' ? 'white' : 'black'}`,
        text: value(`--color-UI-text-${other}`),
        primary: value(`--color-UI-primary-${mode}`),
        onPrimary: value(`--color-UI-text-${mode}`),
        accents: SWATCH_ACCENTS.map((name) => ({ name, value: value(`--color-UI-${name}-${mode}`) })),
    };
};

// a new, empty background image, centred
export const createThemeImage = (): ThemeImage => ({
    url: '',
    style: 'width: auto;\nheight: auto;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);\n',
} as ThemeImage);

// thumbnail URL of a background image: its url, the url() inside its style (url 'transparent'), or a placeholder
export const getThemeImagePreview = (image: ThemeImage): string => {
    if (image.url === 'transparent') {
        const fromStyle = image.style.match(/url\(['"]?(.*?)['"]?\)/)?.[1];
        if (fromStyle) return fromStyle;
    }
    return image.url || 'https://picsum.photos/200';
};

// #endregion


// #region COLOUR NAMES

// a theme colour's name in the current language, from its CSS variable (the stored name is the fallback, e.g. for
// unknown variables in imported themes). Text colours depend on the variant: in light mode text-dark is the text on
// the background and text-light the text on primary; in dark mode the other way round.
export function colorLabel(color: RootColor, variant: ThemeVariant): string {
    const base = color.property.replace(/^--color-UI-/, '');
    const plain = base.replace(/-(light|dark)$/, '');
    if (plain === 'text') {
        const onBackground = (variant === 'light') === base.endsWith('-dark');
        return translate(onBackground ? 'themes.colors.textOnBg' : 'themes.colors.textOnPrimary');
    }
    const names = {
        'bg-gradient': 'background', bg: 'secondBackground', primary: 'primary', secondary: 'secondary', confirm: 'confirm',
        warning: 'warning', error: 'error', thumb: 'scrollbar', thumbhover: 'scrollbarHover',
    } as const;
    const name = names[plain as keyof typeof names];
    return name ? translate(`themes.colors.${name}`) : color.name;
}

// #endregion


// #region APPLYING TO THE DOCUMENT

// writes a variant's colours (incl. scrollbar thumb) and the radius scale to :root and sets the mode. The dark class
// sits on <html> (so `dark:` works on every element, incl. html / body), and color-scheme makes native controls
// (date pickers, selects, autofill, default scrollbars) follow the mode too.
export const applyThemeToRoot = (colors: RootColor[], dark: boolean, radiusScale?: number) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    for (const { property, value } of colors) {
        root.style.setProperty(property, value);
        // rgb / hex colours also as bare channels (--x-rgb: 1, 2, 3), for the rgba(var(--x-rgb), a) rules of markdown.scss
        const channels = colorChannels(value);
        if (channels) root.style.setProperty(`${property}-rgb`, channels);
    }
    if (radiusScale) root.style.setProperty('--color-UI-radius-UI-scale', String(radiusScale));
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
};

// glass surfaces (ContainersBGEffect, ThemeColorPreview) read these CSS variables from :root:
// --card-opacity (a percentage, for the /(--card-opacity) colour modifier) and --card-blur (0px without glass)
export const applyGlassVars = (settings: Pick<UISettings, 'cardOpacity' | 'glassEffect' | 'blurStrength'>) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement.style;
    root.setProperty('--card-opacity', `${Math.round(settings.cardOpacity * 100)}%`);
    root.setProperty('--card-blur', settings.glassEffect ? `${settings.blurStrength}px` : '0px');
};

// a theme change restyles (almost) every element; with transitions on, hundreds of them would animate their colours
// at once (most use transition-all). .theme-switching (root.css) turns transitions off until the change is painted.
export const withoutTransitions = (change: () => unknown) => {
    if (typeof document === 'undefined') { change(); return; }
    const root = document.documentElement;
    root.classList.add('theme-switching');
    change();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
};

// #endregion


// #region LIGHT / DARK REVEAL

// View Transitions are supported and the user has not asked for reduced motion
const SPEED_FACTOR: Record<ThemeAnimationSpeed, number> = { normal: 1, fast: 0.55 }; // duration multiplier

// an element as a reveal origin: its centre, size and corner radius (viewport px), undefined without an element
export const elementOrigin = (el: Element | null | undefined): ThemeRevealOrigin | undefined => {
    if (!el) return undefined;
    const rect = el.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width, height: rect.height, radius };
};

const canAnimateThemeChange = () =>
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const REVEAL_DURATION = 1100; // ms
const REVEAL_BUBBLE = 44;     // px; radius of the bubble the circle pops out to before it sweeps the page
const REVEAL_RECT_POP = 6;    // px; how far a rounded-rectangle reveal pops out past its element before the sweep

// the shared timing of both shapes (played forwards to dark, backwards to light): a springy pop out of the origin
// (overshoots, then settles), a short squeeze (anticipation), then a fast sweep that eases out at the far corner
const REVEAL_STEPS = [
    { offset: 0,    easing: 'cubic-bezier(0.34, 1.9, 0.64, 1)' }, // pop, overshoot
    { offset: 0.22, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },  // settle
    { offset: 0.34, easing: 'cubic-bezier(0.8, 0, 0.1, 1)' },    // squeeze, sweep
    { offset: 1 },
];
const withSteps = (shapes: string[]): Keyframe[] => REVEAL_STEPS.map((step, i) => ({ ...step, clipPath: shapes[i] }));

// circle from a point (or a round element): 0 ⇒ bubble ⇒ slightly smaller bubble ⇒ past the farthest corner
const circleKeyframes = ({ x, y }: ThemeRevealOrigin): Keyframe[] => {
    const circle = (r: number) => `circle(${r}px at ${x}px ${y}px)`;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    return withSteps([circle(0), circle(REVEAL_BUBBLE), circle(REVEAL_BUBBLE * 0.85), circle(far)]);
};

// rounded rectangle from an element's box (e.g. a tab): starts as a line through the box's middle, pops out a bit past
// the box with its corner radius, squeezes back onto the box, then grows past every viewport edge (corners included)
const rectKeyframes = ({ x, y, width = 0, height = 0, radius = 0 }: ThemeRevealOrigin): Keyframe[] => {
    const left = x - width / 2, top = y - height / 2;
    const right = innerWidth - (left + width), bottom = innerHeight - (top + height);
    const box = (grow: number, r: number) =>
        `inset(${top - grow}px ${right - grow}px ${bottom - grow}px ${left - grow}px round ${Math.max(0, r)}px)`;
    const endRadius = 64;
    const cover = Math.max(left, top, right, bottom) + endRadius; // every inset ends at least endRadius past its edge
    return withSteps([
        box(-Math.min(width, height) / 2, 0),
        box(REVEAL_RECT_POP, radius + REVEAL_RECT_POP),
        box(REVEAL_RECT_POP * 0.3, radius + REVEAL_RECT_POP * 0.3),
        box(cover, endRadius),
    ]);
};

// a box with corners rounder than half its short side is a circle / pill: revealed as a circle
const revealKeyframes = (origin: ThemeRevealOrigin): Keyframe[] => {
    const { width, height, radius = 0 } = origin;
    const isBox = !!width && !!height && radius < Math.min(width, height) / 2 - 0.5;
    return isBox ? rectKeyframes(origin) : circleKeyframes(origin);
};

let revealId = 0; // the latest reveal (a newer one cancels the running one)

// runs change (which switches the mode) inside a view transition and reveals the new mode from origin (a point or an
// element's box, see revealKeyframes): to dark, the dark page grows out of it; to light, it shrinks back into it.
// The page switches instantly underneath; only the snapshot is animated (compositor, no restyle per frame).
// Without View Transitions support or with reduced motion, it just switches (without transitions).
export const revealThemeChange = (dark: boolean, origin: ThemeRevealOrigin | undefined, change: () => unknown, speed: ThemeAnimationSpeed = 'normal') => {
    if (!origin || !canAnimateThemeChange()) return withoutTransitions(change);

    const id = ++revealId;
    const root = document.documentElement;
    const { x, y } = origin;
    root.classList.add('theme-switching');
    root.classList.toggle('theme-to-light', !dark); // to light the old (dark) snapshot animates, so it goes on top
    root.style.setProperty('--theme-reveal-x', `${x}px`); // the centre, also used by the CSS end state
    root.style.setProperty('--theme-reveal-y', `${y}px`);

    const transition = document.startViewTransition(async () => { await change(); });
    transition.ready.then(() => {
        root.classList.remove('theme-switching'); // both snapshots are taken
        root.animate(revealKeyframes(origin), {
            duration: REVEAL_DURATION * SPEED_FACTOR[speed],
            direction: dark ? 'normal' : 'reverse',
            pseudoElement: dark ? '::view-transition-new(root)' : '::view-transition-old(root)',
        });
    }).catch(() => root.classList.remove('theme-switching'));
    transition.finished.finally(() => { if (id === revealId) root.classList.remove('theme-to-light'); });
};

// #endregion


// #region LUMA WIPE (THEME CHANGE)

export const THEME_WIPE_DIRECTIONS: ThemeWipeDirection[] = ['up', 'down', 'left', 'right', 'up-left', 'up-right', 'down-left', 'down-right'];

// the gradient side the wipe travels towards (keywords, so diagonals run exactly corner to corner)
const WIPE_GRADIENT: Record<ThemeWipeDirection, string> = {
    'up': 'to top', 'down': 'to bottom', 'left': 'to left', 'right': 'to right',
    'up-left': 'to top left', 'up-right': 'to top right', 'down-left': 'to bottom left', 'down-right': 'to bottom right',
};

let wipeId = 0; // the latest wipe (a newer one cancels the running one)

// runs change (which switches the colour theme) inside a view transition and wipes the new theme over the old one:
// a soft-edged band (luma wipe) travelling in direction, 'random' (default) picks one of the 8. The keyframes are in
// root.css (THEME SWITCH); here only the direction and a class on <html>.
// Without View Transitions support or with reduced motion, it just switches (without transitions).
const WIPE_DURATION = 1000; // ms (read by the keyframes in root.css through --theme-wipe-duration)

export const wipeThemeChange = (change: () => unknown, direction: ThemeWipeDirection | 'random' = 'random', speed: ThemeAnimationSpeed = 'normal') => {
    if (!canAnimateThemeChange()) return withoutTransitions(change);

    const id = ++wipeId;
    const root = document.documentElement;
    const side = direction === 'random'
        ? THEME_WIPE_DIRECTIONS[Math.floor(Math.random() * THEME_WIPE_DIRECTIONS.length)]!
        : direction;
    root.style.setProperty('--theme-wipe-side', WIPE_GRADIENT[side]);
    root.style.setProperty('--theme-wipe-duration', `${WIPE_DURATION * SPEED_FACTOR[speed]}ms`);
    root.classList.add('theme-switching', 'theme-wiping');

    const transition = document.startViewTransition(async () => { await change(); });
    transition.ready
        .then(() => root.classList.remove('theme-switching')) // both snapshots are taken
        .catch(() => root.classList.remove('theme-switching'));
    transition.finished.finally(() => { if (id === wipeId) root.classList.remove('theme-wiping'); });
};

// #endregion


// #region IMPORT / EXPORT

// downloads a theme as theme-<name>.json (a Blob URL: no huge data: URL for themes with embedded images)
export const downloadThemeFile = (theme: ColorTheme) => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `theme-${theme.name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'untitled'}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
};

// a parsed JSON file is a theme if it has a name and light / dark lists of colours ({ property, value }) and images
export const isColorTheme = (data: unknown): data is ColorTheme => {
    const theme = data as Partial<ColorTheme> | null;
    const isList = (list: unknown, check: (item: any) => boolean) => Array.isArray(list) && list.every(check);
    const isColor = (c: any) => typeof c?.property === 'string' && typeof c?.value === 'string';
    const isImage = (i: any) => typeof i?.url === 'string' && typeof i?.style === 'string';
    return !!theme && typeof theme.name === 'string' && theme.name.trim() !== ''
        && isList(theme.colors?.light, isColor) && isList(theme.colors?.dark, isColor)
        && isList(theme.images?.light, isImage) && isList(theme.images?.dark, isImage);
};

// opens the file dialog; resolves with the chosen file, or null when the dialog is cancelled (no time limit)
export const pickJsonFile = () => new Promise<File | null>((resolve) => {
    const { open, onChange, onCancel } = useFileDialog({ accept: '.json,application/json', multiple: false });
    onChange((files) => resolve(files?.[0] ?? null));
    onCancel(() => resolve(null));
    open();
});

// #endregion
