<!-- @version 2.6.4 (GuideThemeContrast, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { TabItem } from '~/components/buttons/Tabs.vue';
    import type { MarkColor } from '~/components/text/Mark.vue';
    import type { ComponentPublicInstance } from 'vue';
    import { ContainersCard } from '#components';

    const themeStore = useThemeStore();

    // #region CONSTANTS

        const MODES: ThemeVariant[] = ['light', 'dark'];

        const ACCENT_LABELS: Record<ContrastAccent, string> = { primary: 'Primary', secondary: 'Secondary', confirm: 'Confirm', warning: 'Warning', error: 'Error' };
        const BUTTON_COLORS = [...CONTRAST_ACCENTS, 'neutral'] as const;
        // what each APCA level is the minimum for (APCA_LEVELS, utils/themes/contrast.ts)
        const LEVEL_USES: Record<ApcaLevel, string> = {
            90: 'preferred for body text', 75: 'body text', 60: 'content text', 45: 'large text, fine icons',
            30: 'placeholders, borders, rings', 15: 'decoration only', 0: 'invisible for many people',
        };

        const SURFACE_NAMES: Record<ContrastSurface, string> = { page: 'page', glass: 'glass card', solid: 'solid card' };

        // where the components sit: on the page, or inside a glass / solid ContainersCard
        const SURFACE_TABS: TabItem[] = [
            { value: 'page', label: 'Page', icon: 'tabler:background' },
            { value: 'glass', label: 'Glass card', icon: 'tabler:layout-cards' },
            { value: 'solid', label: 'Solid card', icon: 'tabler:square' },
        ];

        // the checks shown under each component (ids of themeContrastReport, utils/themes/contrast.ts)
        const HEADER_CHECKS = ['cardEyebrow', 'cardTitle', 'cardText'];
        const MARKDOWN_CHECKS = ['mdBody', 'mdHeading', 'mdLink'];
        const LINE_CHECKS = ['line'];
        const TEXT_CHECKS = ['label', 'labelDescription', 'value', 'border', 'focus', 'hint'];
        const PLACEHOLDER_CHECKS = ['label', 'labelDescription', 'placeholder'];
        const ERROR_CHECKS = ['required', 'errorValue', 'errorBorder', 'errorMessage'];
        const TAB_CHECKS = ['tabSelected', 'tabIdle'];
        const CHECKBOX_CHECKS = ['checkLabel', 'checkBox', 'checkMark'];
        // every check in the order the preview shows them (the score button steps through the failing ones in this order)
        const CHECK_ORDER = [...new Set([
            ...HEADER_CHECKS,
            ...BUTTON_COLORS.map((color) => `fill-${color}`),
            ...BUTTON_COLORS.map((color) => `outline-${color}`),
            ...CONTRAST_ACCENTS.map((color) => `mark-${color}`),
            ...TEXT_CHECKS, ...PLACEHOLDER_CHECKS, ...ERROR_CHECKS, ...CHECKBOX_CHECKS,
            ...TAB_CHECKS, ...LINE_CHECKS, ...MARKDOWN_CHECKS,
        ])];

        // colour vision simulation: SVG feColorMatrix values (approximations of full dichromacy and of no colour vision)
        const VISION_FILTERS = {
            protanopia:    '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
            deuteranopia:  '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
            tritanopia:    '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
            achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
        } as const;
        type Vision = 'normal' | keyof typeof VISION_FILTERS;
        const VISION_TABS: TabItem[] = [
            { value: 'normal', label: 'Normal', icon: 'tabler:eye' },
            { value: 'protanopia', label: 'Protanopia', tip: 'No red cones' },
            { value: 'deuteranopia', label: 'Deuteranopia', tip: 'No green cones' },
            { value: 'tritanopia', label: 'Tritanopia', tip: 'No blue cones' },
            { value: 'achromatopsia', label: 'Grayscale', tip: 'No colour vision' },
        ];

    // #endregion

    // #region STATE

        const themes = computed(() => allColorThemes(themeStore.uiSettings.colorThemes));
        const themeName = ref<string>(themeStore.selectedTheme.name);
        const cardOpacity = ref<number>(Math.round(themeStore.uiSettings.cardOpacity * 100));
        const vision = ref<Vision>('normal');
        const surface = ref<ContrastSurface>('page');
        // the checked theme with the colours adjusted on this page (the preview and the ratios use it)
        const draft = ref<ColorTheme>(cloneTheme(themeStore.selectedTheme));
        const sampleText = ref('Readable text');
        const sampleChecked = ref(true);
        const sampleTab = ref('one');
        const sampleMarkdown = '# Heading\n\nA paragraph of body text, as long texts are shown: instructions, descriptions, notes. It has [a link](#components) in it.';
        // the colour panel of each mode: its pickers open next to it, never over its colours
        const colorPanels = reactive<Record<ThemeVariant, HTMLElement | null>>({ light: null, dark: null });
        // the preview of each mode (the score button scrolls to a mark in it)
        const previews = reactive<Record<ThemeVariant, HTMLElement | null>>({ light: null, dark: null });
        // the failing check the score button went to in each mode; set, the marks below target are outlined
        const highlight = reactive<Record<ThemeVariant, string | null>>({ light: null, dark: null });

    // #endregion

    // #region COMPUTED

        const themeIndex = computed(() => Math.max(0, themes.value.findIndex((t) => t.name === themeName.value)));
        const theme = computed(() => themes.value[themeIndex.value] ?? themeStore.selectedTheme);
        const themeNames = computed(() => themes.value.map((t) => t.name));
        const isSelected = computed(() => theme.value.name === themeStore.selectedTheme.name);
        // the colours to start from: the app's theme with its unsaved edits when it is the one checked, else the saved one
        const source = computed(() => isSelected.value ? themeStore.selectedTheme : theme.value);
        // the colours were adjusted on this page
        const changed = computed(() => STRINGIFY(draft.value.colors) !== STRINGIFY(source.value.colors));

        // the report of each mode (utils/themes/contrast.ts)
        const reports = computed(() => Object.fromEntries(MODES.map((mode) =>
            [mode, themeContrastReport(draft.value, mode, cardOpacity.value / 100)])) as Record<ThemeVariant, ThemeContrastReport>);

        // the surface the components sit in: the page itself, or a ContainersCard of that variant with its header
        const surfaceWrapper = computed(() => surface.value === 'page'
            ? { is: 'div', props: {} }
            : { is: ContainersCard, props: { variant: surface.value, eyebrow: 'Eyebrow', title: 'Card title', text: 'The description of the card.' } });

        // the checks below target in each mode, on the shown surface, in the preview's order
        const failing = computed(() => Object.fromEntries(MODES.map((mode) => {
            const cells = reports.value[mode].cells[surface.value];
            return [mode, CHECK_ORDER.filter((id) => cells[id] && !cells[id].pass)];
        })) as Record<ThemeVariant, string[]>);

        const visionFilter = computed(() => vision.value === 'normal' ? undefined : `url(#theme-contrast-${vision.value})`);

    // #endregion

    // #region FUNCTIONS

        // CSS variables and background of a mode's column (its class, light / dark, switches its dark: classes)
        const columnStyle = (mode: ThemeVariant): Record<string, string> => {
            const gradient = findThemeColor(draft.value.colors[mode], `--color-UI-bg-gradient-${mode}`)?.value ?? '';
            const image = !gradient ? 'none' : gradient.includes('gradient(') ? gradient : `linear-gradient(${gradient}, ${gradient})`;
            return {
                ...themeModeVars(draft.value, mode),
                '--card-opacity': `${cardOpacity.value}%`,
                backgroundColor: mode === 'light' ? 'white' : 'black',
                backgroundImage: image,
            };
        };

        // the theme before / after the current one, wrapping around
        const stepTheme = (step: number) => {
            const count = themes.value.length;
            themeName.value = themes.value[(themeIndex.value + step + count) % count]!.name;
        };

        // |Lc| rounded down, as APCA compares it with its levels
        const formatLc = (lc: number) => `Lc ${Math.floor(lc)}`;

        // The mark under a component part: its |Lc|, red below the level it needs (the tooltip names that level).
        // short: without the part's name (the component is its own label: a button, a mark)
        const badge = (mode: ThemeVariant, id: string, short = false): { text: string; color: MarkColor; tip: string; attrs: Record<string, unknown> } | null => {
            const cell = reports.value[mode].cells[surface.value][id];
            if (!cell) return null;
            return {
                text: `${short ? '' : `${cell.label} `}${formatLc(cell.lc)}`,
                color: cell.pass ? 'confirm' : 'error',
                attrs: { 'data-check': id, class: badgeHighlight(mode, id, cell.pass) },
                tip: `${cell.group}, ${cell.label.toLowerCase()}: needs Lc ${cell.target} (${levelUse(cell.target)}${cell.target === 75 ? ', Lc 90 preferred' : ''}), reaches ${LEVEL_USES[cell.level]}`,
            };
        };

        // what a target level is for: an APCA level, or one of this project's levels between them
        const levelUse = (target: number) => LEVEL_USES[target as ApcaLevel] ?? levels.find((row) => row.level === target)?.use ?? 'project level';

        // the outline of a mark while the failing checks are highlighted: every failing one, the current one stronger
        const badgeHighlight = (mode: ThemeVariant, id: string, pass: boolean) => {
            if (!highlight[mode] || pass) return '';
            return highlight[mode] === id
                ? 'ring-2 ring-UI-error-light dark:ring-UI-error-dark scale-110 transition-transform duration-300'
                : 'ring-1 ring-UI-error-light/60 dark:ring-UI-error-dark/60';
        };

        // goes to the next check below target in a mode (after the current one, wrapping around) and scrolls to its mark
        const nextFailure = async (mode: ThemeVariant) => {
            const list = failing.value[mode];
            if (!list.length) return highlight[mode] = null;
            const from = highlight[mode] ? CHECK_ORDER.indexOf(highlight[mode]!) : -1;
            const next = list.find((id) => CHECK_ORDER.indexOf(id) > from) ?? list[0]!;
            highlight[mode] = next;
            await nextTick();
            previews[mode]?.querySelector(`[data-check="${next}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        };

        // the position of the current failing check in the score button (2 / 5), empty while nothing is highlighted
        const failurePosition = (mode: ThemeVariant) => {
            const index = highlight[mode] ? failing.value[mode].indexOf(highlight[mode]!) : -1;
            return index < 0 ? '' : `${index + 1} / ${failing.value[mode].length} · `;
        };

        // keeps a mode's preview element (a template ref in the v-for)
        const setPreview = (mode: ThemeVariant, el: unknown) => previews[mode] = (el as HTMLElement | null) ?? null;

        // the marks of several checks, for a v-for
        const badges = (mode: ThemeVariant, ids: string[]) => ids.map((id) => ({ id, ...badge(mode, id)! })).filter((b) => b.text);

        // the colour as it is in the theme (before the adjustments on this page)
        const sourceColor = (mode: ThemeVariant, property: string) => findThemeColor(source.value.colors[mode], property)?.value;

        // one colour back to the theme's value
        const resetColor = (mode: ThemeVariant, property: string) => {
            const color = findThemeColor(draft.value.colors[mode], property);
            const value = sourceColor(mode, property);
            if (color && value !== undefined) color.value = value;
        };

        // every colour back to the theme's values
        const resetColors = () => draft.value = cloneTheme(source.value);

        // The colours as the "colors" entry of a theme file (utils/themes/*.ts: JSON, 2 spaces, inside the theme object),
        // with its trailing comma: paste it over that entry
        const colorsForFile = () => {
            const json = JSON.stringify(draft.value.colors, null, 2).split('\n').map((line, i) => i === 0 ? line : `  ${line}`).join('\n');
            return `  "colors": ${json},`;
        };
        const { copy, copied, isSupported: canCopy } = useClipboard({ copiedDuring: 1500 });

        // the adjusted colours become unsaved edits of the app's theme (saved or dropped in the settings, as edits made there)
        const applyColors = () => {
            if (!isSelected.value) return;
            themeStore.selectedTheme.colors = cloneTheme(draft.value.colors);
        };

        // keeps a mode's colour panel element (a template ref in the v-for)
        const setColorPanel = (mode: ThemeVariant, card: unknown) => {
            colorPanels[mode] = ((card as ComponentPublicInstance | null)?.$el as HTMLElement | undefined) ?? null;
        };

        // an error shown from the start, so its colours can be checked
        const initialErrors = (mode: ThemeVariant) => ({ [`themeContrastError_${mode}`]: 'This field has an error' });

    // #endregion

    // #region WATCHERS

        // another theme: start again from its colours
        watch(() => theme.value.name, () => draft.value = cloneTheme(source.value));

        // another theme or surface: other failures, so the highlight starts again
        watch([() => theme.value.name, surface], () => MODES.forEach((mode) => highlight[mode] = null));

        // no failures left in a mode: nothing to highlight
        watch(failing, (list) => MODES.forEach((mode) => { if (!list[mode].length) highlight[mode] = null; }));

    // #endregion

    // #region TABLES

        // the parts measured against each level, from the report: a group whose parts all need the same level is named
        // once (Mark), otherwise with its parts (Text field: placeholder)
        const measuredAt = computed(() => {
            // target ⇒ part ⇒ where it is measured against it (mode ⇒ surfaces)
            const found = new Map<number, Map<string, Map<ThemeVariant, Set<ContrastSurface>>>>();
            for (const mode of MODES) {
                for (const surface of CONTRAST_SURFACES) {
                    const byGroup = new Map<string, ContrastCell[]>();
                    for (const cell of Object.values(reports.value[mode].cells[surface])) byGroup.set(cell.group, [...(byGroup.get(cell.group) ?? []), cell]);
                    for (const [group, groupCells] of byGroup) {
                        const targets = new Set(groupCells.map((cell) => cell.target));
                        for (const target of targets) {
                            const labels = [...new Set(groupCells.filter((cell) => cell.target === target).map((cell) => cell.label.toLowerCase()))];
                            const part = targets.size === 1 ? group : `${group}: ${labels.join(', ')}`;
                            const parts = found.get(target) ?? new Map<string, Map<ThemeVariant, Set<ContrastSurface>>>();
                            const modes = parts.get(part) ?? new Map<ThemeVariant, Set<ContrastSurface>>();
                            modes.set(mode, (modes.get(mode) ?? new Set<ContrastSurface>()).add(surface));
                            parts.set(part, modes);
                            found.set(target, parts);
                        }
                    }
                }
            }
            // where, in words: nothing when everywhere, else the mode and (when not all of them) the surfaces
            const where = (modes: Map<ThemeVariant, Set<ContrastSurface>>) => {
                const everywhere = (mode: ThemeVariant) => modes.get(mode)?.size === CONTRAST_SURFACES.length;
                if (everywhere('light') && everywhere('dark')) return '';
                const parts = MODES.filter((mode) => modes.has(mode))
                    .map((mode) => everywhere(mode) ? mode : `${mode}: ${[...modes.get(mode)!].map((surface) => SURFACE_NAMES[surface]).join(', ')}`);
                return ` (${parts.join('; ')})`;
            };
            const result: Record<number, string[]> = {};
            for (const [target, parts] of found) result[target] = [...parts].map(([part, modes]) => `${part}${where(modes)}`);
            return result;
        });

        // the APCA levels, and the project's own levels between them (project: true)
        const levels: { level: number; description: string; project?: boolean; use?: string }[] = [
            { level: 90, description: 'Preferred for body text: long paragraphs read without effort.' },
            { level: 75, description: 'The minimum for body text columns.' },
            { level: 70, project: true, use: 'project level', description: 'Project level in dark mode for a header title (on the page and in cards), the one line that has to stand out, and for Markdown paragraphs on a glass card in light mode.' },
            { level: 60, description: 'The minimum for other content text: labels, values, buttons and short descriptions.' },
            { level: 50, project: true, use: 'project level', description: 'Project level for bold or framed accent text in light mode (outline buttons, the value of a field with an error) and in dark mode for the eyebrow and description of a header, label descriptions and the neutral button.' },
            { level: 45, description: 'The minimum for large or heavy text (headlines) and icons with fine details.' },
            { level: 40, project: true, use: 'project level', description: 'Project level for marks (light mode), and in dark mode for tabs that are not selected and filled buttons other than primary and neutral.' },
            { level: 30, description: 'The minimum for text that only has to be spotted (placeholders) and for solid non-text: borders and focus rings. In dark mode also the project level for the filled error button.' },
            { level: 20, project: true, use: 'project level, dark mode', description: 'Project level in dark mode for accent text that is framed or marked otherwise: outline buttons, links, the border of a field with an error.' },
            { level: 15, description: 'The minimum for anything visible that carries no meaning (dividers, decoration).' },
            { level: 10, project: true, use: 'project level, dark mode', description: 'Project level in dark mode for text that is only a hint: the value of a field with an error (the red field, border and message already say what it is) and a placeholder.' },
            { level: 5, project: true, use: 'project level, dark mode', description: 'Project level in dark mode for dividers: on a dark page a faint line is still seen.' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'theme', title: 'Theme' },
            { id: 'components', title: 'Components' },
            { id: 'levels', title: 'Levels' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <!-- COLOUR VISION FILTERS -->
        <svg class="absolute size-0" aria-hidden="true" focusable="false">
            <defs>
                <filter v-for="(matrix, id) in VISION_FILTERS" :id="`theme-contrast-${id}`" :key="id" color-interpolation-filters="linearRGB">
                    <feColorMatrix type="matrix" :values="matrix"/>
                </filter>
            </defs>
        </svg>

        <DocsArticle title="Theme Contrast">
            <template #header>
                Check one theme at a time for readability: its <b>light</b> and <b>dark</b> mode side by side, whatever mode
                the app is in. The real components are drawn with the theme's colours, and each of their parts is measured
                as the component draws it with <b>APCA</b> (the perceptual contrast of the WCAG 3 drafts, Lc). See <NuxtLink to="/components/app/themes" class="underline">Themes</NuxtLink>
                for how themes work.
            </template>

            <!-- THEME -->
            <DocsArticleSection id="theme" title="Theme">
                <template #description>
                    Pick the theme to check. The glass cards use this page's card opacity (your setting by default), and the
                    simulation shows the components as people with a colour vision deficiency see them. Contrast is always measured
                    on the original colours.
                </template>

                <div class="flex flex-wrap items-end gap-3">
                    <div class="flex items-end gap-1">
                        <ButtonsButton icon slim outline aria-label="Previous theme" v-tip="'Previous theme'" @click="stepTheme(-1)">
                            <Icon name="tabler:chevron-left" class="text-base" aria-hidden="true"/>
                        </ButtonsButton>
                        <InputsDropdown v-model="themeName" :list="themeNames" name="themeContrastTheme" label="Theme" slim
                            :dropdown-height="28" :show-items-amount="6" class="w-56"/>
                        <ButtonsButton icon slim outline aria-label="Next theme" v-tip="'Next theme'" @click="stepTheme(1)">
                            <Icon name="tabler:chevron-right" class="text-base" aria-hidden="true"/>
                        </ButtonsButton>
                    </div>
                    <InputsNumber v-model="cardOpacity" name="themeContrastOpacity" label="Card opacity %" slim side-arrows
                        :min="0" :max="100" :increment="5" class="w-36"/>
                    <ButtonsButton slim outline :disabled="isSelected"
                        v-tip="isSelected ? 'This theme is already in use' : ''" @click="themeStore.selectTheme(theme)">
                        <Icon name="tabler:palette" class="text-base" aria-hidden="true"/>
                        Use this theme
                    </ButtonsButton>
                </div>

                <ButtonsTabs v-model="vision" :tabs="VISION_TABS" variant="underline" slim label="Colour vision"/>
            </DocsArticleSection>

            <!-- COMPONENTS -->
            <DocsArticleSection id="components" title="Components">
                <template #description>
                    The components themselves, in both modes, on the surface you pick, with each mode's colours above them:
                    adjust a colour and the components and their contrast follow at once (the colours stay in view while you
                    scroll). Under each component its parts are measured with the colours and opacities it uses, at the point
                    of the gradient where they read worst; hover a mark for the level it needs (see Levels). Disabled controls
                    are left out. The adjusted colours stay on this page until you apply them to the app's theme, where they
                    are unsaved edits you save or drop in the settings.
                </template>

                <div class="flex flex-wrap items-center justify-between gap-2">
                    <ButtonsTabs v-model="surface" :tabs="SURFACE_TABS" slim label="Surface"/>
                    <div class="flex flex-wrap items-center gap-2">
                        <ButtonsButton slim outline color="warning" :disabled="!changed"
                            v-tip="changed ? '' : 'Nothing is adjusted'" @click="resetColors">
                            <Icon name="tabler:refresh" class="text-base" aria-hidden="true"/>
                            Reset all
                        </ButtonsButton>
                        <ButtonsButton v-if="canCopy" slim outline v-tip="'The &quot;colors&quot; entry of a theme file (utils/themes): paste it over that entry'"
                            @click="copy(colorsForFile())">
                            <Icon :name="copied ? 'tabler:check' : 'tabler:copy'" class="text-base" aria-hidden="true"/>
                            {{ copied ? 'Copied' : 'Copy colours' }}
                        </ButtonsButton>
                        <ButtonsButton slim :disabled="!changed || !isSelected"
                            v-tip="!isSelected ? 'Use this theme first' : changed ? '' : 'Nothing is adjusted'" @click="applyColors">
                            <Icon name="tabler:check" class="text-base" aria-hidden="true"/>
                            Apply to the app's theme
                        </ButtonsButton>
                    </div>
                </div>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <div v-for="mode in MODES" :key="mode" class="flex flex-col gap-3">

                        <!-- COLOURS: stay in view over the components while scrolling -->
                        <ContainersCard :ref="(card) => setColorPanel(mode, card)" variant="solid" padding="md" class="sticky top-24 z-3">
                            <div class="flex flex-col gap-2">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-ultrawide">
                                        <Icon :name="mode === 'light' ? 'tabler:sun' : 'tabler:moon'" class="text-base" aria-hidden="true"/>
                                        {{ mode }}
                                    </span>
                                    <!-- SCORE: with failures a button that steps through them -->
                                    <div v-if="failing[mode].length" class="flex items-center gap-1">
                                        <ButtonsButton slim outline color="error" class="whitespace-nowrap"
                                            v-tip="highlight[mode] ? 'Go to the next one below target' : 'Highlight the parts below target'"
                                            @click="nextFailure(mode)">
                                            <Icon name="tabler:alert-triangle" class="text-base" aria-hidden="true"/>
                                            {{ failurePosition(mode) }}{{ reports[mode].failures[surface] }} / {{ reports[mode].total[surface] }} below target
                                        </ButtonsButton>
                                        <ButtonsButton v-if="highlight[mode]" icon slim color="neutral" aria-label="Stop highlighting"
                                            v-tip="'Stop highlighting'" @click="highlight[mode] = null">
                                            <Icon name="tabler:x" class="text-base" aria-hidden="true"/>
                                        </ButtonsButton>
                                    </div>
                                    <TextMark v-else color="confirm" :uppercase="false" icon="tabler:check">
                                        0 / {{ reports[mode].total[surface] }} below target
                                    </TextMark>
                                </div>
                                <div class="grid grid-cols-1 @xs:grid-cols-2 gap-x-3 gap-y-1 @container">
                                    <div v-for="color in draft.colors[mode]" :key="color.property" class="flex items-center gap-1 min-w-0">
                                        <ButtonsButton icon slim color="neutral" :aria-label="`Reset ${colorLabel(color, mode)}`"
                                            :disabled="color.value === sourceColor(mode, color.property)"
                                            v-tip="color.value === sourceColor(mode, color.property) ? 'As in the theme' : 'Back to the theme\'s colour'"
                                            @click="resetColor(mode, color.property)">
                                            <Icon name="tabler:refresh" class="text-base" aria-hidden="true"/>
                                        </ButtonsButton>
                                        <InputsColor v-model="color.value" :name="`themeContrastColor_${mode}_${color.property}`" :label="colorLabel(color, mode)"
                                            :mode="color.property.includes('gradient') ? 'gradient' : 'solid'" :show-alpha="color.property.includes('gradient')"
                                            :show-picker-mode="false" :anchor="colorPanels[mode]"
                                            :placement="mode === 'light' ? 'left' : 'right'" draggable/>
                                    </div>
                                </div>
                            </div>
                        </ContainersCard>

                        <!-- PREVIEW -->
                        <div :ref="(el) => setPreview(mode, el)" :style="{ ...columnStyle(mode), filter: visionFilter }" :class="mode"
                            class="@container relative isolate flex flex-col gap-3 p-4 rounded-2xl overflow-hidden
                                text-UI-text-dark dark:text-UI-text-light shadow-dark dark:shadow-light">

                            <!-- SURFACE: the page, or a card with its own header -->
                            <component :is="surfaceWrapper.is" v-bind="surfaceWrapper.props">
                                <div class="flex flex-col gap-4" :class="{ 'pt-2': surface !== 'page' }">
                                    <!-- HEADER TEXT: the card's header, or the same text on the page (ContainersCard's header classes) -->
                                    <div class="flex flex-col gap-1">
                                        <div v-if="surface === 'page'" class="flex flex-col">
                                            <span class="text-2xs uppercase tracking-ultrawide font-bold opacity-75">Eyebrow</span>
                                            <span class="text-base font-bold">Page title</span>
                                            <span class="text-xs leading-5 opacity-80">Text right on the page, as a section's description.</span>
                                        </div>
                                        <div class="flex flex-wrap gap-1">
                                            <TextMark v-for="b in badges(mode, HEADER_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                        </div>
                                    </div>

                                    <!-- BUTTONS -->
                                    <div class="flex flex-wrap gap-2">
                                        <div v-for="color in BUTTON_COLORS" :key="color" class="flex flex-col items-start gap-1">
                                            <ButtonsButton :color="color" slim>{{ color === 'neutral' ? 'Neutral' : ACCENT_LABELS[color] }}</ButtonsButton>
                                            <TextMark :color="badge(mode, `fill-${color}`, true)!.color" :uppercase="false" v-bind="badge(mode, `fill-${color}`)!.attrs" v-tip="badge(mode, `fill-${color}`)!.tip">
                                                {{ badge(mode, `fill-${color}`, true)!.text }}
                                            </TextMark>
                                        </div>
                                    </div>
                                    <div class="flex flex-wrap gap-2">
                                        <div v-for="color in BUTTON_COLORS" :key="color" class="flex flex-col items-start gap-1">
                                            <ButtonsButton :color="color" slim outline>{{ color === 'neutral' ? 'Neutral' : ACCENT_LABELS[color] }}</ButtonsButton>
                                            <TextMark :color="badge(mode, `outline-${color}`, true)!.color" :uppercase="false" v-bind="badge(mode, `outline-${color}`)!.attrs" v-tip="badge(mode, `outline-${color}`)!.tip">
                                                {{ badge(mode, `outline-${color}`, true)!.text }}
                                            </TextMark>
                                        </div>
                                    </div>

                                    <!-- MARKS -->
                                    <div class="flex flex-wrap gap-2">
                                        <div v-for="color in CONTRAST_ACCENTS" :key="color" class="flex flex-col items-start gap-1">
                                            <TextMark :color="color">{{ ACCENT_LABELS[color] }}</TextMark>
                                            <TextMark :color="badge(mode, `mark-${color}`, true)!.color" :uppercase="false" v-bind="badge(mode, `mark-${color}`)!.attrs" v-tip="badge(mode, `mark-${color}`)!.tip">
                                                {{ badge(mode, `mark-${color}`, true)!.text }}
                                            </TextMark>
                                        </div>
                                    </div>

                                    <!-- INPUTS -->
                                    <Form :initial-errors="initialErrors(mode)" class="flex flex-col gap-4">
                                        <div class="flex flex-col gap-1">
                                            <InputsText v-model="sampleText" :name="`themeContrastText_${mode}`" label="Text field"
                                                description="Label description" hint="Hint text" slim/>
                                            <div class="flex flex-wrap gap-1">
                                                <TextMark v-for="b in badges(mode, TEXT_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                            </div>
                                        </div>
                                        <div class="flex flex-col gap-1">
                                            <InputsText :name="`themeContrastEmpty_${mode}`" label="Empty field" description="Label description"
                                                placeholder="Placeholder text" model-value="" slim/>
                                            <div class="flex flex-wrap gap-1">
                                                <TextMark v-for="b in badges(mode, PLACEHOLDER_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                            </div>
                                        </div>
                                        <div class="flex flex-col gap-1">
                                            <InputsText :name="`themeContrastError_${mode}`" label="With an error" required model-value="Wrong value" slim/>
                                            <div class="flex flex-wrap gap-1">
                                                <TextMark v-for="b in badges(mode, ERROR_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                            </div>
                                        </div>
                                        <div class="flex flex-col gap-1">
                                            <InputsCheckBox v-model="sampleChecked" :name="`themeContrastCheck_${mode}`" label="Checkbox" slim/>
                                            <div class="flex flex-wrap gap-1">
                                                <TextMark v-for="b in badges(mode, CHECKBOX_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                            </div>
                                        </div>
                                    </Form>

                                    <!-- TABS -->
                                    <div class="flex flex-col gap-1">
                                        <ButtonsTabs v-model="sampleTab" :tabs="['one', 'two', 'three']" slim label="Tabs"/>
                                        <div class="flex flex-wrap gap-1">
                                            <TextMark v-for="b in badges(mode, TAB_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                        </div>
                                    </div>

                                    <!-- LINES -->
                                    <div class="flex flex-col gap-2">
                                        <TextLine/>
                                        <TextLine slim/>
                                        <div class="flex flex-wrap gap-1">
                                            <TextMark v-for="b in badges(mode, LINE_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                        </div>
                                    </div>

                                    <!-- MARKDOWN -->
                                    <div class="flex flex-col gap-1">
                                        <InputsMarkdown :content="sampleMarkdown"/>
                                        <div class="flex flex-wrap gap-1">
                                            <TextMark v-for="b in badges(mode, MARKDOWN_CHECKS)" :key="b.id" :color="b.color" :uppercase="false" v-bind="b.attrs" v-tip="b.tip">{{ b.text }}</TextMark>
                                        </div>
                                    </div>
                                </div>
                            </component>
                        </div>
                    </div>
                </div>
            </DocsArticleSection>

            <!-- LEVELS -->
            <DocsArticleSection id="levels" title="Levels">
                <template #description>
                    APCA gives the lightness contrast <b>Lc</b> of a text (or mark) on its background: about 0 (invisible) to
                    106 for dark on light, and to 108 for light on dark (shown without the sign). It weighs both colours and
                    which one is the text, so it rates dark themes more truly than the WCAG 2 ratio. Translucent colours are
                    blended onto what is under them before they are measured. The levels, each the minimum for a use:
                </template>
                <ul class="flex flex-col gap-2 text-sm">
                    <li v-for="row in levels" :key="row.level" class="grid grid-cols-[5rem_1fr] items-start gap-3">
                        <TextMark :color="measuredAt[row.level] ? 'primary' : 'secondary'" :uppercase="false" :outline="row.project"
                            v-tip="row.project ? 'A level of this project, not of APCA' : ''">Lc {{ row.level }}</TextMark>
                        <span class="flex flex-col">
                            <span>{{ row.description }}</span>
                            <span v-if="measuredAt[row.level]" class="text-xs opacity-80">Measured here: {{ measuredAt[row.level]!.join(' · ') }}</span>
                        </span>
                    </li>
                </ul>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
