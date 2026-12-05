<script setup lang="ts">
    const themeStore = useThemeStore();

    // #region DEMO STATE

        const themes = computed(() => allColorThemes(themeStore.uiSettings.colorThemes));
        const direction = ref<ThemeWipeDirection | 'random'>('random');
        const directions = ['random', ...THEME_WIPE_DIRECTIONS];

        const variant = computed<ThemeVariant>(() => themeStore.isDarkMode ? 'dark' : 'light');
        const currentColors = computed(() => themeStore.selectedTheme.colors[variant.value]);

        // theme cards: the colours of one variant by role (text on background / on primary swap their names between modes)
        const ACCENTS = ['primary', 'secondary', 'confirm', 'warning', 'error'] as const;
        const swatchOf = (theme: ColorTheme, mode: ThemeVariant) => {
            const value = (property: string) => theme.colors[mode].find((color) => color.property === property)?.value ?? 'transparent';
            const other = mode === 'light' ? 'dark' : 'light';
            return {
                mode,
                // the page gradient is translucent: drawn over white / black like bg-light-radial / bg-dark-radial
                background: `${value(`--color-TBD-bg-gradient-${mode}`)}, ${mode === 'light' ? 'white' : 'black'}`,
                text: value(`--color-TBD-text-${other}`),
                primary: value(`--color-TBD-primary-${mode}`),
                onPrimary: value(`--color-TBD-text-${mode}`),
                accents: ACCENTS.map((name) => ({ name, value: value(`--color-TBD-${name}-${mode}`) })),
            };
        };
        const themeCards = computed(() => themes.value.map((theme) => ({
            theme,
            selected: theme.name === themeStore.selectedTheme.name,
            variants: [swatchOf(theme, 'light'), swatchOf(theme, 'dark')],
        })));

    // #endregion

    // #region API TABLES

        const documentedStore = [
            { method: 'selectTheme', description: 'Switches to a theme with a luma wipe.', parameters: [
                { name: 'theme', type: 'ColorTheme', description: 'Theme to select.', required: true, default: '' },
                { name: 'direction', type: "ThemeWipeDirection | 'random'", description: 'Where the wipe travels.', required: false, default: "'random'" },
                { name: 'speed', type: "'normal' | 'fast'", description: 'fast: quick switches inside the settings.', required: false, default: "'normal'" },
            ], returns: 'void' },
            { method: 'cycleThemes', description: 'Next theme in the list (quick actions).', parameters: [
                { name: 'direction', type: "ThemeWipeDirection | 'random'", description: 'Wipe direction.', required: false, default: "'random'" },
                { name: 'speed', type: "'normal' | 'fast'", description: 'Animation speed.', required: false, default: "'normal'" },
            ], returns: 'void' },
            { method: 'toggleTheme / setDarkMode', description: 'Light / dark switch; with an origin it is revealed by a circle (or a rounded rectangle) from there.', parameters: [
                { name: 'origin', type: 'ThemeRevealOrigin', description: 'elementOrigin(button) or { x, y }.', required: false, default: 'undefined' },
                { name: 'speed', type: "'normal' | 'fast'", description: 'Animation speed.', required: false, default: "'normal'" },
            ], returns: 'void' },
            { method: 'resetTheme', description: 'Drops unsaved edits: back to the saved state of the selected theme.', parameters: [], returns: 'void' },
            { method: 'addNewTheme', description: 'Saves the current colours and images as a new custom theme (max 3) and selects it.', parameters: [
                { name: 'name', type: 'string', description: 'Unique name.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'updateTheme', description: 'Saves the selected custom theme under a (new) name.', parameters: [
                { name: 'newThemeName', type: 'string', description: 'Name.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'deleteTheme', description: 'Deletes the selected custom theme and selects the default one.', parameters: [], returns: 'void' },
            { method: 'resetColor', description: 'One colour back to its saved value.', parameters: [
                { name: 'variant', type: "'light' | 'dark'", description: 'Variant.', required: true, default: '' },
                { name: 'property', type: 'string', description: "CSS variable, e.g. '--color-TBD-primary-light'.", required: true, default: '' },
            ], returns: 'void' },
            { method: 'exportTheme / importTheme', description: 'Downloads the selected theme as JSON / asks for a JSON file, validates it and adds it (warns on a bad format or a taken name).', parameters: [], returns: 'void / Promise<void>' },
        ];

        const documentedTypes = [
            { property: 'ColorTheme', description: 'A theme: name, colours per variant, background images per variant.', type: '{ name, colors: { light, dark }, images: { light, dark } }', default: '', required: false },
            { property: 'RootColor', description: 'One colour: shown name, CSS variable, value (any CSS colour; the first, Pozadina, may be a gradient).', type: '{ name, property, value }', default: '', required: false },
            { property: 'ThemeImage', description: 'A background image: URL, inline CSS (position, size, …), hidden / locked in the editor.', type: '{ url, style, hidden?, locked? }', default: '', required: false },
            { property: 'ThemeRevealOrigin', description: 'Where the light / dark reveal starts: a point or an element box.', type: '{ x, y, width?, height?, radius? }', default: '', required: false },
        ];

        const documentedState = [
            { property: 'selectedTheme', description: 'The active theme, incl. unsaved edits. Its colours are applied automatically on every change.', type: 'ColorTheme', default: 'foobar', required: false },
            { property: 'defaultTheme', description: 'Saved state of the selected theme (for resets).', type: 'ColorTheme', default: 'foobar', required: false },
            { property: 'isDarkMode', description: 'Dark variant active (persisted; first visit follows the system).', type: 'boolean', default: false, required: false },
            { property: 'uiSettings.colorThemes', description: 'Custom themes, listed before the built-in ones.', type: 'ColorTheme[]', default: '[]', required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'switching', title: 'Switching Themes' },
        { id: 'dark-mode', title: 'Light & Dark' },
        { id: 'colors', title: 'Colours' },
        { id: 'custom', title: 'Custom Themes' },
        { id: 'new-builtin', title: 'Adding a Built-in Theme' },
        { id: 'store', title: 'Store Functions' },
        { id: 'types', title: 'Types' },
        { id: 'state', title: 'State' },
    ];

    const code = {
        switching: `const themeStore = useThemeStore();
themeStore.selectTheme(theme);                    // random wipe
themeStore.selectTheme(theme, 'down-right');      // fixed direction
themeStore.cycleThemes();                         // next theme`,
        dark: `// the reveal grows from the clicked element
themeStore.toggleTheme(elementOrigin(event.currentTarget as Element));
themeStore.setDarkMode(true);                     // no origin: plain switch`,
        colors: `<!-- every colour is a CSS variable with a light and a dark value -->
<div class="bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light">
    <ButtonsButton color="primary">…</ButtonsButton>
</div>
/* plain CSS */
color: var(--color-TBD-primary-light);
background: color-mix(in srgb, var(--color-TBD-bg-dark) 50%, transparent);`,
        builtin: `// 1. utils/themes/ocean.ts (start from an exported theme JSON)
export const oceanTheme: ColorTheme = { name: 'Ocean', colors: { light: [...], dark: [...] }, images: { light: [], dark: [] } };

// 2. utils/themes/index.ts
export const defaultColorThemes = [defaultColorTheme, ..., oceanTheme];`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Themes">
            <template #header>
                A <b>theme</b> is a set of colours (CSS variables) and background images, each with a light and a dark
                variant. <b>useThemeStore</b> holds the active one and applies it to the page; the logic (animations,
                import / export, validation) lives in <b>utils/themes/theme.ts</b>. Users switch, edit, save and share
                themes in the settings.
            </template>

            <DocsArticleSection id="switching" title="Switching Themes">
                <template #description>
                    <b>selectTheme</b> switches with a luma wipe: a soft band reveals the new theme, in one of eight
                    directions (random by default). With reduced motion it switches instantly.
                </template>
                <DocsCodeExample eyebrow="Example" title="selectTheme" description="Pick a direction, then a theme." language="typescript">{{ code.switching }}</DocsCodeExample>
                <div class="flex flex-col gap-3">
                    <ButtonsTabs v-model="direction" :tabs="directions" variant="underline" slim label="Wipe direction"/>
                    <!-- theme cards: light | dark half with each variant's background, text, primary and accent colours -->
                    <div class="grid grid-cols-4 gap-3">
                        <button v-for="card in themeCards" :key="card.theme.name" type="button"
                            :aria-pressed="card.selected" :aria-label="card.theme.name"
                            class="group relative isolate flex flex-col rounded-lg overflow-hidden text-left cursor-pointer transition-300 outline-none
                                shadow-dark dark:shadow-light hover:-translate-y-0.5
                                focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-TBD-primary-light dark:focus-visible:ring-TBD-primary-dark"
                            :class="card.selected
                                ? 'ring-2 ring-TBD-primary-light dark:ring-TBD-primary-dark'
                                : 'ring-1 ring-TBD-bg-dark/10 dark:ring-TBD-bg-light/10 hover:ring-TBD-text-dark/40 dark:hover:ring-TBD-text-light/40'"
                            @click="themeStore.selectTheme(card.theme, direction)">

                            <div class="grid grid-cols-2 h-20" aria-hidden="true">
                                <div v-for="v in card.variants" :key="v.mode" class="flex flex-col justify-between p-2" :style="{ background: v.background }">
                                    <div class="flex items-center justify-between gap-1">
                                        <span class="text-sm font-bold leading-none" :style="{ color: v.text }">Aa</span>
                                        <span class="px-1.5 rounded-sm text-2xs font-bold leading-4" :style="{ background: v.primary, color: v.onPrimary }">Aa</span>
                                    </div>
                                    <div class="flex gap-1">
                                        <span v-for="a in v.accents" :key="a.name" class="size-2.5 rounded-full ring-1 ring-black/10"
                                            :style="{ background: a.value }"/>
                                    </div>
                                </div>
                            </div>

                            <div class="relative flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold capitalize">
                                <ContainersBGEffect/>
                                <span class="truncate">{{ card.theme.name }}</span>
                                <Icon v-if="card.selected" name="tabler:check" class="ml-auto shrink-0 text-TBD-primary-light dark:text-TBD-primary-dark"/>
                            </div>
                        </button>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="dark-mode" title="Light & Dark">
                <template #description>
                    <b>toggleTheme</b> switches the variant. Given an origin (an element or a point) the new mode grows out
                    of it as a circle, or as a rounded rectangle for a square-ish element. The <b>dark</b> class and
                    <b>color-scheme</b> go on &lt;html&gt;, so native controls follow too.
                </template>
                <DocsCodeExample eyebrow="Example" title="toggleTheme" description="The reveal starts at the button." language="typescript">{{ code.dark }}</DocsCodeExample>
                <div class="flex gap-2">
                    <ButtonsButton slim @click="(event: MouseEvent) => themeStore.toggleTheme(elementOrigin(event.currentTarget as Element))">
                        <span class="flex-center gap-1"><Icon :name="themeStore.isDarkMode ? 'tabler:sun' : 'tabler:moon'" aria-hidden="true"/> Toggle from here</span>
                    </ButtonsButton>
                    <ButtonsButton slim outline @click="themeStore.setDarkMode(!themeStore.isDarkMode)">Toggle without origin</ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="colors" title="Colours">
                <template #description>
                    Components use the theme through Tailwind classes (<b>bg-TBD-primary-light</b>,
                    <b>dark:bg-TBD-primary-dark</b>) or the variables directly; transparency comes from color-mix().
                    The first colour, <b>Pozadina</b>, is the page background and may be a gradient.
                </template>
                <DocsCodeExample eyebrow="Example" title="Using theme colours" description="Classes and plain CSS." language="html">{{ code.colors }}</DocsCodeExample>
                <DocsPanel icon="tabler:palette" eyebrow="selectedTheme" :title="`${themeStore.selectedTheme.name} (${variant})`" body-class="grid grid-cols-2 sm:grid-cols-3 gap-2 p-4">
                    <div v-for="color in currentColors" :key="color.property" class="flex items-center gap-2 text-xs min-w-0">
                        <span class="size-6 shrink-0 rounded border border-TBD-bg-dark/20 dark:border-TBD-bg-light/20" :style="{ background: color.value }"/>
                        <span class="flex flex-col min-w-0">
                            <span class="font-semibold truncate">{{ colorLabel(color, variant) }}</span>
                            <span class="font-mono opacity-60 truncate">{{ color.property }}</span>
                        </span>
                    </div>
                </DocsPanel>
            </DocsArticleSection>

            <DocsArticleSection id="custom" title="Custom Themes">
                <template #description>
                    In the settings, users edit colours and images of any theme (edits are applied live, <b>Resetiraj
                    temu</b> drops them), then save them as a new theme (up to <b>3</b>), rename or delete their own
                    themes (with confirmation), and share them as JSON files (export / import). Custom themes are stored in
                    <b>uiSettings.colorThemes</b>.
                </template>
                <div class="flex gap-2">
                    <ButtonsButton slim outline @click="themeStore.exportTheme()">
                        <span class="flex-center gap-1"><Icon name="tabler:download" aria-hidden="true"/> Export current</span>
                    </ButtonsButton>
                    <ButtonsButton slim outline @click="themeStore.importTheme()">
                        <span class="flex-center gap-1"><Icon name="tabler:upload" aria-hidden="true"/> Import…</span>
                    </ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="new-builtin" title="Adding a Built-in Theme">
                <template #description>
                    Design it in the settings, export it, and add the JSON as a file in <b>utils/themes</b>. Keep every
                    colour of the default theme (same properties, same order).
                </template>
                <DocsCodeExample eyebrow="Pattern" title="Built-in theme" description="One file per theme." language="typescript">{{ code.builtin }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="store" title="Store Functions">
                <template #description>Theme actions of useThemeStore.</template>
                <DocsMethodsTable :rows="documentedStore" title="themeStore"/>
            </DocsArticleSection>

            <DocsArticleSection id="types" title="Types">
                <template #description>Global types (types/theme.d.ts).</template>
                <DocsPropsTable :rows="documentedTypes" title="Types"/>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>Theme state in useThemeStore (persisted).</template>
                <DocsPropsTable :rows="documentedState" title="themeStore"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
