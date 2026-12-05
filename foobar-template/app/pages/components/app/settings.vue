<script setup lang="ts">
    const themeStore = useThemeStore();

    // #region API TABLES

        const documentedSettings = [
            { property: 'showQuickActionsOnHover', description: 'Prikaži brze akcije tek kad je miš iznad njih.', type: 'boolean', default: false, required: false },
            { property: 'showThemeButton', description: 'Prikaži gumb za sljedeću temu (quick actions).', type: 'boolean', default: true, required: false },
            { property: 'glassEffect', description: 'Uključi efekt stakla: blurred, see-through surfaces (--card-blur).', type: 'boolean', default: true, required: false },
            { property: 'blurStrength', description: 'Jačina efekta stakla, px.', type: 'number', default: '8', required: false },
            { property: 'cardOpacity', description: 'Prozirnost elemenata: background opacity of glass surfaces (--card-opacity).', type: 'number (0-1)', default: '0.25', required: false },
            { property: 'radiusSize', description: 'Zaobljenost elemenata: multiplies every radius (--color-TBD-radius-TBD-scale).', type: 'number', default: '1', required: false },
            { property: 'fontFamily', description: "Font: the interface font, a name from APP_FONTS (utils/themes/fonts.ts) or 'system'. Written to --app-font (body font-family).", type: 'string', default: "'Poppins'", required: false },
            { property: 'fontScale', description: 'Veličina teksta: multiplies every text-* size and the body text (--font-scale); spacing stays the same.', type: '0.9 | 1 | 1.125 | 1.25', default: '1', required: false },
            { property: 'colorThemes', description: 'Custom themes (up to 3), see Themes.', type: 'ColorTheme[]', default: '[]', required: false },
        ];

        const documentedFunctions = [
            { method: 'resetUISettings', description: 'Default theme and settings; closes the panel (Resetiraj na zadane postavke).', parameters: [], returns: 'void' },
            { method: '$reset', description: 'Everything incl. the mode (from the system preference) and background images.', parameters: [], returns: 'void' },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'sections', title: 'Sections' },
        { id: 'try-it', title: 'Try It' },
        { id: 'adding', title: 'Adding a Setting' },
        { id: 'settings', title: 'UI Settings' },
        { id: 'functions', title: 'Functions' },
    ];

    const code = {
        adding: `// 1. types/theme.d.ts: UISettings
compactMode: boolean;

// 2. utils/themes/index.ts: defaultUISettings
compactMode: false as boolean,

// 3. components/app/settings/UISettings.vue
<InputsCheckBox slim v-model="themeStore.uiSettings.compactMode"
    label="Kompaktni prikaz" name="compactMode"/>

// 4. read it anywhere (saved automatically with uiSettings)
const compact = computed(() => themeStore.uiSettings.compactMode);`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Settings">
            <template #header>
                <b>AppSettings</b> is the floating settings window (quick actions ⇒ gear, <b>themeStore.settingsOpen</b>).
                Every change applies at once and is saved in localStorage with the theme store; nothing needs a save button.
            </template>

            <DocsArticleSection id="sections" title="Sections">
                <template #description>From top to bottom.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li><b>Resetiraj na zadane postavke</b> (asks for confirmation; custom themes are deleted too) and <b>Pokreni vodič</b> (the app tour).</li>
                    <li><b>Brze akcije</b>: show on hover, next-theme button.</li>
                    <li><b>Efekti</b>: glass effect, blur strength, element opacity, corner radius.</li>
                    <li><b>Teme</b>: theme selector, new / rename / delete / reset, import and export (see <NuxtLink to="/components/app/themes" class="underline">Themes</NuxtLink>).</li>
                    <li><b>Boje</b>: every colour of the light and dark variant, with reset per colour.</li>
                    <li><b>Slike</b>: background images and the visual image editor (see <NuxtLink to="/components/app/fun" class="underline">Background Images</NuxtLink>).</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="try-it" title="Try It">
                <template #description>Open the panel, or change a setting from here: both edit the same store.</template>
                <div class="flex flex-wrap items-end gap-3">
                    <ButtonsButton slim @click="themeStore.settingsOpen = !themeStore.settingsOpen">
                        <span class="flex-center gap-1"><Icon :name="themeStore.settingsOpen ? 'tabler:settings-off' : 'tabler:settings'" aria-hidden="true"/> {{ themeStore.settingsOpen ? 'Close settings' : 'Open settings' }}</span>
                    </ButtonsButton>
                    <InputsNumber v-model="themeStore.uiSettings.radiusSize" slim name="docsRadius" label="radiusSize" :min="0" :max="3" :increment="0.25" class="w-36"/>
                    <InputsCheckBox v-model="themeStore.uiSettings.glassEffect" slim name="docsGlass" label="glassEffect" inline-align/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="adding" title="Adding a Setting">
                <template #description>
                    Settings live in <b>themeStore.uiSettings</b>: add the field to the type and the defaults, then a
                    control in the panel. It is persisted and reset with the others automatically.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="New UI setting" description="Four small steps." language="typescript">{{ code.adding }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="settings" title="UI Settings">
                <template #description>Fields of <b>UISettings</b> (defaults in utils/themes/index.ts).</template>
                <DocsPropsTable :rows="documentedSettings" title="uiSettings"/>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>Resets in themeStore.</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
