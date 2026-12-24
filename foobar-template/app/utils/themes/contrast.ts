// Theme accessibility helpers (the Theme Contrast page): a theme's colours as CSS variables for one mode whatever mode the
// app is in, colour parsing and blending, and APCA lightness contrast (Lc) of the component parts on their surfaces.

// #region CSS VARIABLES FOR ONE MODE

// the other mode
export const otherVariant = (mode: ThemeVariant): ThemeVariant => mode === 'light' ? 'dark' : 'light';

// A theme's colours as CSS variables for an element in `mode`, as applyThemeToRoot writes them on the root: the other
// mode's list first (contrast classes such as dark:bg-UI-bg-light/10 read it), the mode's own list on top (both lists
// share the text-* and scrollbar names), each rgb colour also as bare channels (--x-rgb) for rgba(var(--x-rgb), a)
// rules. Put the mode's class (light / dark) on the element too, so its dark: classes follow it.
export function themeModeVars(theme: ColorTheme, mode: ThemeVariant): Record<string, string> {
    const vars: Record<string, string> = {};
    const write = (property: string, value: string) => {
        vars[property] = value;
        const channels = colorChannels(value);
        if (channels) vars[`${property}-rgb`] = channels;
    };
    for (const { property, value } of theme.colors[otherVariant(mode)] ?? []) write(property, value);
    for (const { property, value } of theme.colors[mode] ?? []) write(property, value);
    return vars;
}

// #endregion


// #region COLOURS

export type RGBA = { r: number; g: number; b: number; a: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// A CSS colour as RGBA: rgb(), rgba() (comma or space syntax, % alpha) and #rgb / #rgba / #rrggbb / #rrggbbaa; null otherwise
export function parseColor(value: string): RGBA | null {
    const text = value.trim().toLowerCase();
    const hex = text.match(/^#([0-9a-f]{3,8})$/)?.[1];
    if (hex && [3, 4, 6, 8].includes(hex.length)) {
        const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
        const part = (i: number) => parseInt(full.slice(i * 2, i * 2 + 2), 16);
        return { r: part(0), g: part(1), b: part(2), a: full.length === 8 ? part(3) / 255 : 1 };
    }
    const fn = text.match(/^rgba?\(([^)]+)\)$/)?.[1];
    if (!fn) return null;
    const parts = fn.split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const channel = (p: string) => p.endsWith('%') ? parseFloat(p) * 2.55 : parseFloat(p);
    const alpha = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    const [r, g, b] = parts.slice(0, 3).map(channel);
    if ([r, g, b, alpha].some((n) => Number.isNaN(n))) return null;
    return { r: clamp(r!, 0, 255), g: clamp(g!, 0, 255), b: clamp(b!, 0, 255), a: clamp(alpha, 0, 1) };
}

// the bare channels of an rgb() / rgba() / hex colour ("1, 2, 3"), for rgba(var(--x-rgb), a) rules; null for other values
export const colorChannels = (value: string): string | null => {
    const color = parseColor(value);
    return color ? `${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}` : null;
};

// The colours of a CSS value: one colour, or every colour stop of a gradient
export function colorStops(value: string): RGBA[] {
    const single = parseColor(value);
    if (single) return [single];
    return (value.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}\b/gi) ?? []).map(parseColor).filter((c): c is RGBA => !!c);
}

// fg drawn over an opaque bg (alpha blending); multiply extra opacity into fg (e.g. 0.6 for opacity-60 text)
export const blend = (fg: RGBA, bg: RGBA, opacity = 1): RGBA => {
    const a = fg.a * opacity;
    return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
};

// #endregion


// #region APCA

// APCA (Accessible Perceptual Contrast Algorithm, 0.0.98G-4g constants), the contrast method of WCAG 3 drafts. Unlike
// the WCAG 2 ratio it knows which colour is the text (dark text on light reads differently from light text on dark).
const APCA = {
    trc: 2.4, r: 0.2126729, g: 0.7151522, b: 0.0721750,
    normBg: 0.56, normText: 0.57, revText: 0.62, revBg: 0.65,
    blackThreshold: 0.022, blackClamp: 1.414, scale: 1.14, offset: 0.027, deltaYMin: 0.0005, loClip: 0.1,
} as const;

// screen luminance of an opaque colour, with the soft clamp of near-black
const apcaY = ({ r, g, b }: RGBA) => {
    const y = APCA.r * (r / 255) ** APCA.trc + APCA.g * (g / 255) ** APCA.trc + APCA.b * (b / 255) ** APCA.trc;
    return y > APCA.blackThreshold ? y : y + (APCA.blackThreshold - y) ** APCA.blackClamp;
};

// Lightness contrast Lc of text (or a mark) on a background, both opaque: about 0 to 106 for dark on light, about 0 to
// -108 for light on dark (the sign is the polarity; the size is what counts)
export const apcaContrast = (text: RGBA, background: RGBA) => {
    const yText = apcaY(text);
    const yBg = apcaY(background);
    if (Math.abs(yBg - yText) < APCA.deltaYMin) return 0;
    if (yBg > yText) {
        const sapc = (yBg ** APCA.normBg - yText ** APCA.normText) * APCA.scale;
        return sapc < APCA.loClip ? 0 : (sapc - APCA.offset) * 100;
    }
    const sapc = (yBg ** APCA.revBg - yText ** APCA.revText) * APCA.scale;
    return sapc > -APCA.loClip ? 0 : (sapc + APCA.offset) * 100;
};

// The APCA levels (|Lc|, the "Bronze" simple mode), each the minimum for a use:
// 90 preferred for body text · 75 body text · 60 other content text (labels, buttons, short descriptions)
// 45 large or heavy text, fine icons (the check mark) · 30 spot-readable text (placeholders), solid non-text
// (borders, focus rings) · 15 non-semantic decoration · below 15 invisible for many people
export const APCA_LEVELS = [90, 75, 60, 45, 30, 15] as const;
export type ApcaLevel = typeof APCA_LEVELS[number] | 0;

// the highest level an |Lc| reaches (0: none)
export const apcaLevel = (lc: number): ApcaLevel => APCA_LEVELS.find((level) => Math.abs(lc) >= level) ?? 0;

// #endregion


// #region THEME REPORT

// The surfaces components sit on: the page gradient, a glass card (ContainersCard glass, at the card opacity) and a solid
// card (ContainersCard solid, dropdown lists, popovers)
export const CONTRAST_SURFACES = ['page', 'glass', 'solid'] as const;
export type ContrastSurface = typeof CONTRAST_SURFACES[number];

export const CONTRAST_ACCENTS = ['primary', 'secondary', 'confirm', 'warning', 'error'] as const;
export type ContrastAccent = typeof CONTRAST_ACCENTS[number];

// One check of one component part on one surface: |Lc| of the colours as drawn (opaque) at the worst point of the
// surface (the gradient stop with the least contrast), against the level the part needs
export type ContrastCell = { group: string; label: string; target: number; lc: number; level: ApcaLevel; pass: boolean };
export type ThemeContrastReport = {
    // surface ⇒ check id ⇒ result
    cells: Record<ContrastSurface, Record<string, ContrastCell>>;
    failures: Record<ContrastSurface, number>;
    total: Record<ContrastSurface, number>;
};

// a colour with the opacity a component draws it at
type Paint = { color: RGBA; opacity: number };
// what one check measures: fg drawn over its layers (bottom first), over the surface, and the APCA level it needs (one
// level, or one per surface)
type CheckSpec = { id: string; group: string; label: string; target: number | ((surface: ContrastSurface) => number); fg: Paint; layers?: Paint[]; surfaces?: ContrastSurface[] };

// The level each kind of part needs (APCA_LEVELS): the components' own text is small content text, big headings and the
// check mark are large text / fine icons, borders and rings are solid non-text. Paragraphs (InputsMarkdown, body text:
// Lc 75), header text, placeholders, lines and the other parts below have project levels per mode and surface.
const TEXT: ApcaLevel = 60;
const LARGE: ApcaLevel = 45;
const ICON: ApcaLevel = 45;
const NON_TEXT: ApcaLevel = 30;
// Project levels, per mode (light, dark): light text on a dark page reads more easily than APCA's levels assume, so dark
// mode asks less of them. Outline buttons have bold text framed by their ring, marks are bold
// capitals on a tint, a field with an error is already marked by its red field, value and border.
// A surface can ask less of some parts again (page, glass, solid: that surface's level per mode, where it has one).
type ProjectLevel = Record<ThemeVariant, number> & Partial<Record<ContrastSurface, Partial<Record<ThemeVariant, number>>>>;
const PROJECT = {
    headerText:       { light: 60, dark: 50, page: { light: 50 } },
    headerTitle:      { light: 60, dark: 70, page: { light: 50 } },
    paragraph:        { light: 75, dark: 75, page: { light: 60 }, glass: { light: 70 } },
    labelDescription: { light: 60, dark: 50, page: { light: 50 } },
    filledButton:  { light: 60, dark: 60, page: { light: 50 }, glass: { light: 50 } },
    accentButton:  { light: 60, dark: 40, page: { light: 50 }, glass: { light: 50 } },
    errorButton:   { light: 60, dark: 30, page: { light: 50 }, glass: { light: 50 } },
    neutralButton: { light: 60, dark: 50, page: { light: 50 }, glass: { light: 50 } },
    outlineButton: { light: 50, dark: 20, page: { light: 30 }, glass: { light: 40, dark: 20 } },
    mark:          { light: 40, dark: 30, page: { light: 20, dark: 20 }, glass: { light: 30, dark: 20 } },
    link:          { light: 60, dark: 20, page: { light: 30 }, glass: { light: 40 } },
    value:         { light: 60, dark: 30 },
    required:      { light: 60, dark: 30, page: { light: 50 }, glass: { light: 50 } },
    errorMessage:  { light: 60, dark: 30, page: { light: 50 }, glass: { light: 50 } },
    errorValue:    { light: 50, dark: 10, page: { light: 30 }, glass: { light: 30 } },
    errorBorder:   { light: 30, dark: 20, glass: { dark: 10 } },
    placeholder:   { light: 30, dark: 10 },
    line:          { light: 15, dark: 5 },
    tabIdle:       { light: 60, dark: 40, page: { light: 40 }, glass: { light: 50 } },
} as const satisfies Record<string, ProjectLevel>;

const ACCENT_LABELS: Record<ContrastAccent, string> = { primary: 'Primary', secondary: 'Secondary', confirm: 'Confirm', warning: 'Warning', error: 'Error' };

// The contrast of a theme in one mode, measured on the components as they draw themselves (the classes of
// ContainersCard, InputsText with InputsHelpersLabel / Hint / ErrorMessage, ButtonsButton, TextMark, ButtonsTabs,
// InputsCheckBox and the input-* utilities of main.css). Light mode is drawn over white and dark mode over black (as the
// app root), glass at cardOpacity (0 to 1). Disabled controls are left out: no contrast is required for them.
export function themeContrastReport(theme: ColorTheme, mode: ThemeVariant, cardOpacity: number): ThemeContrastReport {
    const other = otherVariant(mode);
    const raw = (variant: ThemeVariant, property: string) => (theme.colors[variant] ?? []).find((c) => c.property === property)?.value ?? '';
    const color = (variant: ThemeVariant, property: string): RGBA =>
        parseColor(raw(variant, property)) ?? colorStops(raw(variant, property))[0] ?? { r: 128, g: 128, b: 128, a: 1 };
    // a token of this mode (bg-UI-x-light in light mode), and the "other mode" name (bg-UI-bg-dark in light mode)
    const token = (name: string) => color(mode, `--color-UI-${name}-${mode}`);
    const otherToken = (name: string) => color(other, `--color-UI-${name}-${other}`);
    // the opacity a class pair uses in each mode (input-text: text-dark · dark:text-light/60)
    const byMode = (light: number, dark: number) => mode === 'light' ? light : dark;
    // a project level in this mode, per surface (the surface's own level where it has one)
    const level = (name: keyof typeof PROJECT) => (surface: ContrastSurface) => {
        const project: ProjectLevel = PROJECT[name];
        return project[surface]?.[mode] ?? project[mode];
    };

    const base: RGBA = mode === 'light' ? { r: 255, g: 255, b: 255, a: 1 } : { r: 0, g: 0, b: 0, a: 1 };
    const bg = token('bg');
    const textOnBg = color(mode, `--color-UI-text-${other}`);
    const textOnFill = color(mode, `--color-UI-text-${mode}`);
    const paint = (c: RGBA, opacity = 1): Paint => ({ color: c, opacity });

    // the page: every gradient stop over the base (a plain colour is one stop)
    const gradient = colorStops(raw(mode, `--color-UI-bg-gradient-${mode}`));
    const page = (gradient.length ? gradient : [bg]).map((stop) => blend(stop, base));
    const surfaces: Record<ContrastSurface, RGBA[]> = {
        page,
        glass: page.map((stop) => blend(bg, stop, cardOpacity)),
        solid: [blend(bg, base)],
    };

    // filled buttons: confirm / warning / error at 75 % · outline text: confirm / warning / error at 75 %
    const fillOpacity = (id: ContrastAccent) => id === 'primary' || id === 'secondary' ? 1 : 0.75;
    const inputBg = paint(bg, byMode(0.5, 0.25));
    const inputText = paint(textOnBg, byMode(1, 0.6));
    const errorBg = paint(token('error'), byMode(0.25, 0.1));

    // InputsMarkdown's own styles: links are this mode's primary (dark: at 85 %); with blend (the default) headings have
    // no underline
    const specs: CheckSpec[] = [
        // header text: ContainersCard's header on the cards, the same classes as plain text on the page
        { id: 'cardEyebrow', group: 'Header text', label: 'Eyebrow', target: level('headerText'), fg: paint(textOnBg, 0.75) },
        { id: 'cardTitle', group: 'Header text', label: 'Title', target: level('headerTitle'), fg: paint(textOnBg) },
        { id: 'cardText', group: 'Header text', label: 'Description', target: level('headerText'), fg: paint(textOnBg, 0.8) },
        // InputsMarkdown
        { id: 'mdBody', group: 'Markdown', label: 'Paragraph', target: level('paragraph'), fg: paint(textOnBg) },
        { id: 'mdHeading', group: 'Markdown', label: 'Heading', target: LARGE, fg: paint(textOnBg) },
        { id: 'mdLink', group: 'Markdown', label: 'Link', target: level('link'), fg: paint(token('primary'), byMode(1, 0.85)) },
        // TextLine (neutral; the slim line is only a hint of a divider and is not measured)
        { id: 'line', group: 'Line', label: 'Line', target: level('line'), fg: paint(textOnBg, 0.25) },
        // InputsText
        { id: 'label', group: 'Text field', label: 'Label', target: TEXT, fg: paint(textOnBg) },
        { id: 'labelDescription', group: 'Text field', label: 'Description', target: level('labelDescription'), fg: paint(textOnBg, 0.75) },
        { id: 'value', group: 'Text field', label: 'Value', target: level('value'), fg: inputText, layers: [inputBg] },
        { id: 'border', group: 'Text field', label: 'Border', target: NON_TEXT, fg: inputText },
        { id: 'focus', group: 'Text field', label: 'Focus ring', target: NON_TEXT, fg: paint(token('primary')) },
        { id: 'hint', group: 'Text field', label: 'Hint', target: TEXT, fg: paint(textOnBg) },
        { id: 'placeholder', group: 'Text field', label: 'Placeholder', target: level('placeholder'), fg: paint(textOnBg, inputText.opacity * 0.5), layers: [inputBg] },
        { id: 'required', group: 'Text field', label: 'Required star', target: level('required'), fg: paint(token('error')) },
        { id: 'errorValue', group: 'Text field', label: 'Value with an error', target: level('errorValue'), fg: paint(token('error'), byMode(1, 0.6)), layers: [errorBg] },
        { id: 'errorBorder', group: 'Text field', label: 'Border with an error', target: level('errorBorder'), fg: paint(token('error'), byMode(1, 0.75)) },
        { id: 'errorMessage', group: 'Text field', label: 'Error message', target: level('errorMessage'), fg: paint(token('error')) },
        // ButtonsButton
        ...CONTRAST_ACCENTS.map((id) => ({ id: `fill-${id}`, group: 'Filled button', label: ACCENT_LABELS[id], target: level(id === 'primary' ? 'filledButton' : id === 'error' ? 'errorButton' : 'accentButton'), fg: paint(textOnFill), layers: [paint(token(id), fillOpacity(id))] })),
        { id: 'fill-neutral', group: 'Filled button', label: 'Neutral', target: level('neutralButton'), fg: paint(textOnBg, 0.8), layers: [paint(textOnBg, 0.1)] },
        ...CONTRAST_ACCENTS.map((id) => ({ id: `outline-${id}`, group: 'Outline button', label: ACCENT_LABELS[id], target: level('outlineButton'), fg: paint(token(id), fillOpacity(id)) })),
        { id: 'outline-neutral', group: 'Outline button', label: 'Neutral', target: level('outlineButton'), fg: paint(textOnBg, 0.75) },
        // TextMark
        ...CONTRAST_ACCENTS.map((id) => ({ id: `mark-${id}`, group: 'Mark', label: ACCENT_LABELS[id], target: level('mark'), fg: paint(token(id)), layers: [paint(token(id), 0.2)] })),
        // ButtonsTabs (segmented)
        { id: 'tabSelected', group: 'Tabs', label: 'Selected', target: TEXT, fg: paint(textOnFill), layers: [paint(token('primary'))] },
        { id: 'tabIdle', group: 'Tabs', label: 'Not selected', target: level('tabIdle'), fg: paint(textOnBg, 0.7), layers: [paint(otherToken('bg'), 0.05)] },
        // InputsCheckBox
        { id: 'checkLabel', group: 'Checkbox', label: 'Label', target: TEXT, fg: paint(textOnBg) },
        { id: 'checkBox', group: 'Checkbox', label: 'Box', target: NON_TEXT, fg: paint(token('primary')) },
        { id: 'checkMark', group: 'Checkbox', label: 'Check mark', target: ICON, fg: paint(textOnFill), layers: [paint(token('primary'))] },
    ];

    // the worst of a check over the backdrops of a surface
    const measure = (spec: CheckSpec, surface: ContrastSurface): ContrastCell => {
        const target = typeof spec.target === 'number' ? spec.target : spec.target(surface);
        let worst = Infinity;
        for (const backdrop of surfaces[surface]) {
            const under = (spec.layers ?? []).reduce((acc, layer) => blend(layer.color, acc, layer.opacity), backdrop);
            worst = Math.min(worst, Math.abs(apcaContrast(blend(spec.fg.color, under, spec.fg.opacity), under)));
        }
        return { group: spec.group, label: spec.label, target, lc: worst, level: apcaLevel(worst), pass: worst >= target };
    };

    const report: ThemeContrastReport = { cells: { page: {}, glass: {}, solid: {} }, failures: { page: 0, glass: 0, solid: 0 }, total: { page: 0, glass: 0, solid: 0 } };
    for (const surface of CONTRAST_SURFACES) {
        for (const spec of specs) {
            if (spec.surfaces && !spec.surfaces.includes(surface)) continue;
            const cell = measure(spec, surface);
            report.cells[surface][spec.id] = cell;
            report.total[surface]++;
            if (!cell.pass) report.failures[surface]++;
        }
    }
    return report;
}

// #endregion
