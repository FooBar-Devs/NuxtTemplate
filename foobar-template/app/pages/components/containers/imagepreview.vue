<script setup lang="ts">
    import type { ImageFit } from '~/utils/images/image';

    // example images (public/images/docs, see CREDITS.md): public-domain Bob Ross photos, CC0 Kenney sprites
    const photo = '/images/docs/bob-ross-alaska-painting.jpg';
    const photoLowRes = '/images/docs/bob-ross-alaska-painting-lowres.png';
    const pixelArt = '/images/docs/kenney-rpg-hero.png';
    const spriteSheet = '/images/docs/kenney-monochrome-rpg.png';
    const gallery = [
        photo,
        '/images/docs/bob-ross-publicity-1982.jpg',
        '/images/docs/bob-ross-painting-class-ad-1982.jpg',
        spriteSheet,
        '/images/docs/kenney-1bit-platformer.png',
    ];

    // playground state
    const image = ref(photo);
    const alt = ref('Bob Ross painting in front of an audience');
    const background = ref(false);
    const fit = ref<ImageFit>('contain');
    const size = ref('');
    const position = ref('center');
    const repeat = ref('no-repeat');
    const aspect = ref('');
    const checkerboard = ref(false);
    const pixelThreshold = ref(128);
    const placeholder = ref<'skeleton' | 'blur' | 'none'>('skeleton');
    const zoomable = ref(true);
    const zoomControls = ref(true);
    const lens = ref(false);
    const fullscreen = ref(true);
    const compareOn = ref(false);
    const compareImage = ref(photoLowRes);
    const compareLeft = ref('Image');
    const compareRight = ref('Low-res');
    const fallback = ref('');
    const imageClass = ref('');
    const pixelatedMode = ref<'auto' | 'on' | 'off'>('auto');
    const placeholderImage = ref(pixelArt);
    const minZoom = ref(1);
    const maxZoom = ref(8);
    const lensZoom = ref(3);
    const lensSize = ref(120);
    const useGallery = ref(true);
    const lastEvent = ref('');

    const pixelatedOptions = ['auto', 'on', 'off'];
    const pixelatedValue = computed(() => pixelatedMode.value === 'auto' ? undefined : pixelatedMode.value === 'on');
    const exampleImages = [...gallery, pixelArt, photoLowRes, '/does-not-exist.png'];

    const fitOptions = ['contain', 'cover', 'fill', 'none', 'scale-down'];
    const repeatOptions = ['no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'space', 'round'];
    const placeholderOptions = ['skeleton', 'blur', 'none'];

    const documentedProps = [
        { property: 'image', description: 'Image URL, path or data URL.', type: 'string', default: "''", required: false },
        { property: 'alt', description: "Text alternative. '' marks it decorative; otherwise <img alt> or role=\"img\" + aria-label in background mode.", type: 'string', default: "''", required: false },
        { property: 'fallback', description: 'Image shown when image fails to load.', type: 'string', default: "''", required: false },
        { property: 'imageClass', description: 'Classes for the image layer.', type: 'string', default: "''", required: false },
        { property: 'background', description: 'Renders a CSS background-image instead of <img> (enables size and repeat).', type: 'boolean', default: false, required: false },
        { property: 'fit', description: 'object-fit (or the matching background-size).', type: "'contain' | 'cover' | 'fill' | 'none' | 'scale-down'", default: "'contain'", required: false },
        { property: 'size', description: 'Background mode: any background-size (auto, 50%, 120px auto). Overrides fit.', type: 'string', default: "''", required: false },
        { property: 'position', description: 'object-position / background-position (center, top, bottom right, 30% 70%).', type: 'string', default: "'center'", required: false },
        { property: 'repeat', description: 'Background mode: background-repeat.', type: 'string', default: "'no-repeat'", required: false },
        { property: 'aspect', description: "Aspect ratio of the box: '16/9', '1/1', 'auto' (the image's own ratio, known after load). '' = size from classes.", type: 'string', default: "''", required: false },
        { property: 'checkerboard', description: 'Checkerboard behind the image to show transparency.', type: 'boolean', default: false, required: false },
        { property: 'pixelated', description: 'Forces pixel-art rendering on or off. null = automatic (pixelThreshold).', type: 'boolean | null', default: 'null', required: false },
        { property: 'pixelThreshold', description: 'Automatic pixel art when both sides are at most this many px.', type: 'number', default: 128, required: false },
        { property: 'placeholder', description: 'Shown while loading.', type: "'skeleton' | 'blur' | 'none'", default: "'skeleton'", required: false },
        { property: 'placeholderImage', description: 'Tiny image for the blur placeholder.', type: 'string', default: "''", required: false },
        { property: 'zoomable', description: 'Wheel / pinch / double-click zoom and drag to pan. Keys: + - 0 and arrows while focused.', type: 'boolean', default: false, required: false },
        { property: 'minZoom / maxZoom', description: 'Zoom limits.', type: 'number', default: '1 / 8', required: false },
        { property: 'zoomControls', description: 'Shows - / % / + buttons on hover (with zoomable).', type: 'boolean', default: false, required: false },
        { property: 'lens', description: 'Round magnifier following the cursor.', type: 'boolean', default: false, required: false },
        { property: 'lensZoom / lensSize', description: 'Magnification and diameter (px) of the lens.', type: 'number', default: '3 / 120', required: false },
        { property: 'fullscreen', description: 'Opens ContainersImageLightbox: click (or Enter), or the expand button when zoomable.', type: 'boolean', default: false, required: false },
        { property: 'gallery', description: 'Images to browse in the lightbox (the shown image is selected).', type: 'string[]', default: '[]', required: false },
        { property: 'compare', description: 'Second image: a slider wipes between image (left) and compare (right). With zoomable both images zoom and pan together: drag the handle to wipe, drag the image to wipe at 100% and to pan when zoomed in.', type: 'string', default: "''", required: false },
        { property: 'compareLabels', description: 'Labels for the left and right image.', type: 'string[]', default: '[]', required: false },
    ];

    const documentedEvents = [
        { method: 'load', description: 'The image loaded.', parameters: [{ name: 'value', type: '{ width, height, src }', description: 'Natural size and source.', required: true, default: '' }], returns: 'void' },
        { method: 'error', description: 'The image (and fallback) failed to load.', parameters: [{ name: 'src', type: 'string', description: 'Failed source.', required: true, default: '' }], returns: 'void' },
        { method: 'zoom', description: 'Zoom level changed.', parameters: [{ name: 'value', type: 'number', description: 'Zoom level (1 = fit).', required: true, default: '' }], returns: 'void' },
        { method: 'open / close', description: 'The lightbox opened / closed.', parameters: [], returns: 'void' },
    ];

    const documentedMethods = [
        { method: 'open()', description: 'Opens the lightbox (with fullscreen).', parameters: [], returns: 'void' },
        { method: 'zoomIn() / zoomOut() / resetZoom()', description: 'Zoom by 1.5x, or back to fit.', parameters: [], returns: 'void' },
        { method: 'retry()', description: 'Reloads a failed image.', parameters: [], returns: 'void' },
    ];

    const documentedSlots = [
        { name: 'placeholder', description: 'Custom loading placeholder.' },
        { name: 'error', description: 'Custom error view. Slot props: retry(), src.' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'fit', title: 'Fit & Position' },
        { id: 'zoom', title: 'Zoom & Lens' },
        { id: 'fullscreen', title: 'Fullscreen & Gallery' },
        { id: 'compare', title: 'Comparison' },
        { id: 'states', title: 'Loading & Errors' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'events', title: 'Events' },
        { id: 'methods', title: 'Methods' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `<ContainersImagePreview :image="image" alt="Painting" class="size-32"/>`;

    const fitExample = `<ContainersImagePreview :image="image" fit="cover" position="top" aspect="16/9"/>

<!-- background mode: any size, repeat -->
<ContainersImagePreview :image="pattern" background size="40px auto" repeat="repeat" checkerboard/>`;

    const zoomExample = `<ContainersImagePreview :image="image" zoomable zoom-controls :max-zoom="10"/>
<ContainersImagePreview :image="pixelArt" lens :lens-zoom="4"/>`;

    const fullscreenExample = `<ContainersImagePreview :image="images[0]" :gallery="images" fullscreen/>`;

    const compareExample = `<ContainersImagePreview :image="before" :compare="after" :compare-labels="['Before', 'After']" zoomable zoom-controls/>`;

    const statesExample = `<ContainersImagePreview image="/missing.png" fallback="/placeholder.png"/>

<ContainersImagePreview image="/missing.png">
    <template #error="{ retry }">
        <button @click="retry">Reload</button>
    </template>
</ContainersImagePreview>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersImagePreview">

            <template #header>
                <b>ContainersImagePreview</b> shows an image in a box: any <b>fit</b>, position, size and aspect ratio,
                automatic pixel-art rendering, loading and error states, and optionally <b>zoom</b> with pan, a magnifier
                <b>lens</b>, a before/after <b>compare</b> slider and a <b>fullscreen</b> lightbox with a gallery and tools
                (<b>ContainersImageLightbox</b>). The box gets its size from classes or <b>aspect</b>.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass the source through <b>image</b> and a text alternative through <b>alt</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A 128px preview.">{{ basicExample }}</DocsCodeExample>
                <ContainersImagePreview :image="photo" alt="Bob Ross painting in front of an audience" class="size-32"/>
            </DocsArticleSection>

            <DocsArticleSection id="fit" title="Fit & Position">
                <template #description>
                    <b>fit</b> works in both modes. <b>background</b> mode adds any <b>size</b> and <b>repeat</b>.
                    <b>aspect</b> reserves the box before the image loads; <b>checkerboard</b> shows transparency.
                </template>
                <DocsCodeExample eyebrow="Example" title="Fit, position, size" description="Cover from the top, and a repeated background.">{{ fitExample }}</DocsCodeExample>
                <div class="flex flex-wrap gap-3">
                    <div v-for="option in fitOptions" :key="option" class="flex flex-col items-center gap-1 text-2xs">
                        <ContainersImagePreview :image="photo" :fit="(option as ImageFit)" class="size-20"/>
                        {{ option }}
                    </div>
                    <div class="flex flex-col items-center gap-1 text-2xs">
                        <ContainersImagePreview :image="photo" fit="cover" position="right top" class="size-20"/>
                        cover · right top
                    </div>
                    <div class="flex flex-col items-center gap-1 text-2xs">
                        <ContainersImagePreview :image="pixelArt" background size="24px auto" repeat="repeat" pixelated checkerboard class="size-20"/>
                        bg · repeat
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="zoom" title="Zoom & Lens">
                <template #description>
                    With <b>zoomable</b>: scroll to zoom towards the cursor, drag to pan, pinch on touch, double-click to toggle 2x,
                    and + / - / 0 / arrows while focused. <b>lens</b> shows a magnifier, handy for pixel art.
                </template>
                <DocsCodeExample eyebrow="Example" title="Zoom and lens" description="Zoom with controls, and a 4x lens on pixel art.">{{ zoomExample }}</DocsCodeExample>
                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <ContainersImagePreview :image="photo" alt="Bob Ross painting in front of an audience" zoomable zoom-controls :max-zoom="10" aspect="4/3"/>
                    <ContainersImagePreview :image="spriteSheet" alt="Kenney monochrome RPG sprite sheet" pixelated lens :lens-zoom="4" aspect="4/3"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="fullscreen" title="Fullscreen & Gallery">
                <template #description>
                    <b>fullscreen</b> opens the lightbox: zoom and pan, rotate and flip, a background toggle, a pixel grid at high
                    zoom on pixel art, copy, download, browser fullscreen, and ⇐/⇒ with thumbnails when <b>gallery</b> has
                    several images. Esc closes it and focus stays inside while open.
                </template>
                <DocsCodeExample eyebrow="Example" title="Gallery" description="Click a preview to open the lightbox.">{{ fullscreenExample }}</DocsCodeExample>
                <div class="flex gap-2">
                    <ContainersImagePreview v-for="item in gallery" :key="item" :image="item" :gallery="gallery"
                        alt="Gallery image" fit="cover" :pixelated="item.includes('kenney') ? true : undefined" fullscreen class="size-24"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="compare" title="Comparison">
                <template #description>
                    <b>compare</b> adds a second image; drag the slider (or use the arrow keys on it) to wipe between them. With <b>zoomable</b> both images zoom together (wheel, pinch, double-click), and a drag on the image pans once zoomed in.
                </template>
                <DocsCodeExample eyebrow="Example" title="Before / after" description="The same photo at low resolution and in full resolution.">{{ compareExample }}</DocsCodeExample>
                <ContainersImagePreview :image="photoLowRes" :compare="photo" :compare-labels="['Low-res', 'Original']" aspect="16/9" class="max-w-md"
                    zoomable zoom-controls/>
            </DocsArticleSection>

            <DocsArticleSection id="states" title="Loading & Errors">
                <template #description>
                    A skeleton (or a blurred <b>placeholderImage</b>) shows while loading. A failed image tries <b>fallback</b>,
                    then shows the error view with a retry button (or the <b>#error</b> slot).
                </template>
                <DocsCodeExample eyebrow="Example" title="Fallback and error slot" description="Missing images.">{{ statesExample }}</DocsCodeExample>
                <div class="flex gap-2">
                    <ContainersImagePreview image="/does-not-exist.png" :fallback="pixelArt" class="size-24"/>
                    <ContainersImagePreview image="/does-not-exist.png" class="size-24"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Try every option.
                </template>

                <div class="grid grid-row-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-5 gap-2">
                            <!-- source -->
                            <InputsDropdown slim v-model="image" name="previewExample" label="Example image" :list="exampleImages" :show-items-amount="5"/>
                            <InputsText slim v-model="image" name="previewImage" label="Image" :maxlength="-1"/>
                            <InputsText slim v-model="alt" name="previewAlt" label="Alt" :maxlength="200"/>
                            <InputsText slim v-model="fallback" name="previewFallback" label="Fallback" :maxlength="-1" placeholder="shown on error"/>
                            <InputsText slim v-model="imageClass" name="previewImageClass" label="Image Class" :maxlength="-1" placeholder="grayscale"/>

                            <!-- fit (tabs: options at a glance) -->
                            <InputsHelpersInputWrapper slim label="Fit" class="col-span-2">
                                <template #input><ButtonsTabs v-model="fit" :tabs="fitOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Pixelated" class="col-span-1">
                                <template #input><ButtonsTabs v-model="pixelatedMode" :tabs="pixelatedOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Placeholder" class="col-span-2">
                                <template #input><ButtonsTabs v-model="placeholder" :tabs="placeholderOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Repeat (bg)" class="col-span-5">
                                <template #input><ButtonsTabs v-model="repeat" :tabs="repeatOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsText slim v-model="position" name="previewPosition" label="Position"/>
                            <InputsText slim v-model="size" name="previewSize" label="Size (bg)" placeholder="auto"/>
                            <InputsText slim v-model="aspect" name="previewAspect" label="Aspect" placeholder="16/9, auto"/>
                            <InputsNumber slim v-model="pixelThreshold" name="previewPixelThreshold" label="Pixel Threshold" :min="0"/>

                            <!-- loading -->
                            <InputsText slim v-model="placeholderImage" name="previewPlaceholderImage" label="Placeholder Image" :maxlength="-1"/>

                            <InputsCheckBox slim v-model="background" name="previewBackground" label="Background"/>
                            <InputsCheckBox slim v-model="checkerboard" name="previewCheckerboard" label="Checkerboard"/>

                            <!-- fullscreen -->
                            <InputsCheckBox slim v-model="zoomable" name="previewZoomable" label="Zoomable"/>
                            <InputsCheckBox slim v-model="zoomControls" name="previewZoomControls" label="Zoom Controls"/>
                            <InputsCheckBox slim v-model="lens" name="previewLens" label="Lens"/>

                            <InputsNumber slim v-model="minZoom" name="previewMinZoom" label="Min Zoom" :min="1" :increment="0.5"/>
                            <InputsNumber slim v-model="maxZoom" name="previewMaxZoom" label="Max Zoom" :min="1" :increment="1"/>
                            <InputsCheckBox slim v-model="compareOn" name="previewCompare" label="Compare" inline-align/>
                            <InputsCheckBox slim v-model="fullscreen" name="previewFullscreen" label="Fullscreen" inline-align/>
                            <InputsCheckBox slim v-model="useGallery" name="previewGallery" label="Gallery (5 images)" inline-align/>

                            <!-- zoom & lens -->
                            <InputsNumber slim v-model="lensZoom" name="previewLensZoom" label="Lens Zoom" :min="1" :increment="0.5"/>
                            <InputsNumber slim v-model="lensSize" name="previewLensSize" label="Lens Size" :min="40" :increment="10"/>

                            <!-- compare -->
                            <InputsText slim v-model="compareImage" name="previewCompareImage" label="Compare Image" :maxlength="-1"/>
                            <InputsText slim v-model="compareLeft" name="previewCompareLeft" label="Left Label"/>
                            <InputsText slim v-model="compareRight" name="previewCompareRight" label="Right Label"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4 flex flex-col gap-2">
                        <ContainersImagePreview :image="image" :alt="alt" :fallback="fallback" :image-class="imageClass"
                            :background="background" :fit="fit" :size="size"
                            :position="position" :repeat="repeat" :aspect="aspect" :checkerboard="checkerboard"
                            :pixelated="pixelatedValue" :pixel-threshold="pixelThreshold"
                            :placeholder="placeholder" :placeholder-image="placeholderImage"
                            :zoomable="zoomable" :zoom-controls="zoomControls" :min-zoom="minZoom" :max-zoom="maxZoom"
                            :lens="lens" :lens-zoom="lensZoom" :lens-size="lensSize"
                            :fullscreen="fullscreen" :gallery="useGallery ? gallery : []"
                            :compare="compareOn ? compareImage : ''" :compare-labels="[compareLeft, compareRight]"
                            :class="aspect ? 'w-full' : 'w-full h-72'"
                            @load="(v) => lastEvent = `load ${v.width}×${v.height}`" @error="lastEvent = 'error'"
                            @zoom="(z) => lastEvent = `zoom ${Math.round(z * 100)}%`" @open="lastEvent = 'open'" @close="lastEvent = 'close'"/>
                        <p class="text-xs opacity-60 font-mono">last event: {{ lastEvent || '-' }}</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>Emitted events.</template>
                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="methods" title="Methods">
                <template #description>Exposed methods available through a template ref.</template>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>Custom placeholder and error views.</template>
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>All props are optional.</template>
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
