<script setup lang="ts">
    const themeStore = useThemeStore();

    const variant = computed<ThemeVariant>(() => themeStore.isDarkMode ? 'dark' : 'light');
    const images = computed(() => themeStore.selectedTheme.images[variant.value]);

    // #region API TABLES

        const documentedImage = [
            { property: 'url', description: "Image URL or data URL. 'transparent' = an invisible placeholder; empty = a placeholder picture.", type: 'string', default: "''", required: true },
            { property: 'style', description: 'Inline CSS of the fixed <img>: position, size, rotation, opacity, filters… (written by the visual editor).', type: 'string', default: "''", required: true },
            { property: 'hidden', description: 'Kept in the theme but not shown (eye toggle in the editor).', type: 'boolean', default: false, required: false },
            { property: 'locked', description: 'Can not be selected or moved on the editor canvas.', type: 'boolean', default: false, required: false },
        ];

        const documentedFunctions = [
            { method: 'themeStore.fun', description: 'Background images on / off (quick actions, persisted).', parameters: [], returns: 'boolean' },
            { method: 'addImage', description: 'Adds an empty image to a variant of the selected theme.', parameters: [
                { name: 'variant', type: "'light' | 'dark'", description: 'Variant.', required: true, default: '' },
            ], returns: 'number' },
            { method: 'deleteImage', description: 'Removes an image.', parameters: [
                { name: 'variant', type: "'light' | 'dark'", description: 'Variant.', required: true, default: '' },
                { name: 'index', type: 'number', description: 'Image index.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'themeStore.effects', description: 'Animated effect on / off (quick actions, persisted), independent of the images.', parameters: [], returns: 'boolean' },
            { method: 'resolveEffectId', description: "The effect that runs: uiSettings.effect, or with 'auto' the theme's own (EFFECTS / THEME_EFFECTS in utils/effects/index.ts).", parameters: [
                { name: 'choice', type: 'string', description: "'auto' or an effect id.", required: true, default: '' },
                { name: 'themeName', type: 'string', description: 'Selected theme name.', required: true, default: '' },
            ], returns: 'EffectId | undefined' },
            { method: 'startEffect / stopEffect', description: 'Runs an effect on a canvas (AppBackground does it while the theme is selected and the background animations are on) and stops it; the last frame stays so the canvas can fade out. It pauses while the page has no focus. With reduced motion it draws one still frame.', parameters: [
                { name: 'canvas', type: 'HTMLCanvasElement', description: 'Canvas to draw on (startEffect).', required: true, default: '' },
                { name: 'effect', type: 'ThemeEffect', description: 'Effect to run (startEffect).', required: true, default: '' },
                { name: 'dark', type: 'boolean', description: 'Dark mode: every effect draws differently per mode (startEffect).', required: true, default: '' },
            ], returns: 'void' },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'toggle', title: 'Turning Them On / Off' },
        { id: 'images', title: 'Theme Images' },
        { id: 'editor', title: 'Visual Editor' },
        { id: 'guidance', title: 'Guidance' },
        { id: 'image-type', title: 'ThemeImage' },
        { id: 'functions', title: 'Functions' },
    ];

    const code = {
        image: `// part of a theme (images.light / images.dark)
{
    url: 'https://example.com/plant.png',
    style: 'left: 2%; bottom: 0; width: 18vw; opacity: .8; transform: rotate(-4deg);',
}`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Background Images">
            <template #header>
                <b>AppBackground</b> draws the theme's decorative images behind the page: fixed, click-through pictures placed
                around the content, a separate set for light and dark mode. Every built-in theme also has its own animated
                effect on a canvas behind the page (Matrix rain, night train, rain, hyperspace…), drawn differently in light and dark mode; the settings can pick one effect for every theme instead. Images and the effect each have their own quick action button.
            </template>

            <DocsArticleSection id="toggle" title="Turning Them On / Off">
                <template #description>
                    <b>themeStore.fun</b> fades all images in or out (quick actions ⇒ photo button). It is persisted, and the
                    images also fade when switching light / dark.
                </template>
                <ButtonsButton slim class="w-fit" @click="themeStore.fun = !themeStore.fun">
                    <span class="flex-center gap-1"><Icon :name="themeStore.fun ? 'tabler:photo-off' : 'tabler:photo'" aria-hidden="true"/> {{ themeStore.fun ? 'Hide images' : 'Show images' }}</span>
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="images" title="Theme Images">
                <template #description>
                    Images belong to the theme (<b>images.light</b>, <b>images.dark</b>), so they are saved, exported and
                    imported with it. Each one is an image URL and an inline style.
                </template>
                <DocsCodeExample eyebrow="Example" title="ThemeImage" description="One image of a theme." language="typescript">{{ code.image }}</DocsCodeExample>
                <DocsPanel icon="tabler:photo" eyebrow="selectedTheme" :title="`${themeStore.selectedTheme.name}: ${images.length} ${variant} image(s)`" body-class="flex flex-wrap gap-2 p-4">
                    <img v-for="(image, index) in images" :key="index" :src="themeStore.getImagePreview(image)" alt=""
                        class="h-16 w-16 object-contain rounded border border-UI-bg-dark/15 dark:border-UI-bg-light/15" :class="image.hidden && 'opacity-30'"/>
                    <p v-if="!images.length" class="text-xs opacity-60">This theme has no {{ variant }} images.</p>
                </DocsPanel>
            </DocsArticleSection>

            <DocsArticleSection id="editor" title="Visual Editor">
                <template #description>
                    <b>Postavke ⇒ Slike ⇒ Uredi vizualno</b> opens a full-screen editor with the live page as the stage:
                    drag, resize and rotate images, change opacity and filters, hide or lock them, edit the theme colours
                    alongside, zoom, undo / redo, and switch between the light and dark variant.
                </template>
            </DocsArticleSection>

            <DocsArticleSection id="guidance" title="Guidance">
                <template #description>Keep the decoration out of the way.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Images never take clicks (pointer-events: none) and are not read out (empty alt).</li>
                    <li>Place them at the edges, away from text; content must stay readable with them on.</li>
                    <li>Prefer small files (or data URLs) and transparent PNG / WebP; every image loads with the page.</li>
                    <li>Nothing may depend on them: users can turn them off.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="image-type" title="ThemeImage">
                <template #description>Fields of one image (types/theme.d.ts).</template>
                <DocsPropsTable :rows="documentedImage" title="ThemeImage"/>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>Store and helper functions.</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
