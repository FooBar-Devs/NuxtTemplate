<script setup lang="ts">
    // example images (public/images/docs, see CREDITS.md): public-domain Bob Ross photos, CC0 Kenney sprites
    const images = [
        '/images/docs/bob-ross-alaska-painting.jpg',
        '/images/docs/bob-ross-publicity-1982.jpg',
        '/images/docs/bob-ross-painting-class-ad-1982.jpg',
        '/images/docs/kenney-monochrome-rpg.png',
        '/images/docs/kenney-1bit-platformer.png',
        '/images/docs/kenney-rpg-hero.png',
    ];
    const open = ref(false);
    const index = ref(0);

    const documentedProps = [
        { property: 'v-model:open', description: 'Visibility.', type: 'boolean', default: false, required: false },
        { property: 'images', description: 'Images to show; ⇐/⇒ and thumbnails when there are several.', type: 'string[]', default: '[]', required: false },
        { property: 'v-model:index', description: 'Index of the shown image.', type: 'number', default: 0, required: false },
        { property: 'alt', description: 'Text alternative of the images (also the dialog label).', type: 'string', default: "''", required: false },
        { property: 'pixelated', description: 'Forces pixel-art rendering on or off. null = automatic.', type: 'boolean | null', default: 'null', required: false },
        { property: 'pixelThreshold', description: 'Automatic pixel art when both sides are at most this many px.', type: 'number', default: 128, required: false },
        { property: 'minZoom', description: 'Smallest zoom: 1 = the image fitted to the screen, below 1 it can be zoomed out further (it stays centred).', type: 'number', default: 0.1, required: false },
        { property: 'maxZoom', description: 'Largest zoom.', type: 'number', default: 16, required: false },
    ];

    const documentedEvents = [
        { method: 'zoom', description: 'Zoom level changed.', parameters: [{ name: 'value', type: 'number', description: 'Zoom level.', required: true, default: '' }], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'keys', title: 'Keyboard' },
        { id: 'events', title: 'Events' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `<ButtonsButton @click="open = true">Open</ButtonsButton>
<ContainersImageLightbox v-model:open="open" v-model:index="index" :images="images" alt="Gallery"/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersImageLightbox">

            <template #header>
                <b>ContainersImageLightbox</b> is the fullscreen image viewer behind <b>ContainersImagePreview</b>'s
                <b>fullscreen</b> prop, also usable on its own. It has zoom (wheel, pinch, double-click, buttons) with pan,
                rotate and flip, a checkerboard / dark / light background, a pixel grid for zoomed pixel art, an info line
                (name, size, format), copy, download, browser fullscreen, and a gallery with thumbnails.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Control it with <b>v-model:open</b> and pass the <b>images</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Open a gallery, or click a thumbnail to start there.">{{ basicExample }}</DocsCodeExample>
                <div class="flex flex-wrap items-center gap-2">
                    <ButtonsButton slim @click="index = 0; open = true">Open lightbox</ButtonsButton>
                    <button v-for="(image, i) in images" :key="image" type="button" :aria-label="`Open image ${i + 1}`"
                        class="size-16 rounded-md overflow-hidden input-ring cursor-pointer hover:scale-105 transition-150"
                        @click="index = i; open = true">
                        <img :src="image" alt="" class="wh-full object-cover" :class="image.includes('kenney') ? 'pixelated' : ''"/>
                    </button>
                </div>
                <ContainersImageLightbox v-model:open="open" v-model:index="index" :images="images" alt="Gallery"/>
            </DocsArticleSection>

            <DocsArticleSection id="keys" title="Keyboard">
                <template #description>
                    <b>Esc</b> closes, <b>⇐/⇒</b> switch images (pan while zoomed), <b>+ / - / 0</b> zoom, <b>Tab</b> stays inside the
                    dialog, and focus returns to the opener on close. The page does not scroll while it is open.
                </template>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>Emitted events (besides the v-model updates).</template>
                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>All props are optional.</template>
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
