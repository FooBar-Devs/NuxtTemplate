<!-- @version 1.2.0 (ContainersImageLightbox, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const props = defineProps({
        // visibility (v-model:open)
        open:           { type: Boolean, default: false, required: false },

        // images and the shown one (v-model:index)
        images:         { type: Array as PropType<string[]>, default: () => [], required: false },
        index:          { type: Number,  default: 0,     required: false },
        alt:            { type: String,  default: '',    required: false }, // text alternative of the images

        // rendering
        pixelated:      { type: Boolean, default: null,  required: false }, // force pixel-art rendering on/off (null = automatic)
        pixelThreshold: { type: Number,  default: 128,   required: false }, // automatic pixel art: both sides <= this
        minZoom:        { type: Number,  default: 0.1,   required: false }, // < 1 = zoom out below the fitted size (1 = 100 %)
        maxZoom:        { type: Number,  default: 16,    required: false }, // maximum zoom in
    });

    const emit = defineEmits<{
        (e: 'update:open', value: boolean): void;
        (e: 'update:index', value: number): void;
        (e: 'zoom', value: number): void;
    }>();

    const overlayRef = ref<HTMLElement | null>(null);
    const stageRef = ref<HTMLElement | null>(null);
    const closeRef = ref<{ $el?: HTMLElement } | null>(null); // ButtonsButton instance

    // ------------------------------------------------------------------ current image

    const current = ref(props.index);
    watch(() => props.index, (value) => current.value = value);

    const count = computed(() => props.images.length);
    const src = computed(() => props.images[current.value] ?? '');

    const natural = ref({ width: 0, height: 0 });
    const failed = ref(false);

    function onLoad(event: Event) {
        const img = event.target as HTMLImageElement;
        natural.value = { width: img.naturalWidth, height: img.naturalHeight };
        failed.value = false;
    }

    const isPixelArt = computed(() => props.pixelated ?? (
        natural.value.width > 0 && natural.value.width <= props.pixelThreshold && natural.value.height <= props.pixelThreshold
    ));

    // "sharp pixels": crisp (nearest-neighbour) rendering for any image, e.g. to inspect a big image's pixels when zoomed
    const sharp = ref<boolean | null>(null); // null = follow pixel-art detection
    const isSharp = computed(() => sharp.value ?? isPixelArt.value);

    function go(step: number) {
        if (count.value < 2) return;
        current.value = (current.value + step + count.value) % count.value;
        emit('update:index', current.value);
    }

    // ------------------------------------------------------------------ zoom, rotate, flip

    const { zoom, style: zoomStyle, zoomIn, zoomOut, reset, wasDragged, handlers, onKeydown: zoomKeydown } = useImageZoom(stageRef, {
        enabled: () => props.open,
        min: () => props.minZoom,
        max: () => props.maxZoom,
    });
    watch(zoom, (value) => emit('zoom', value));

    const rotation = ref(0); // cumulative degrees (not wrapped), so 270 -> 360 keeps turning the same way
    const sideways = computed(() => ((rotation.value % 180) + 180) % 180 !== 0);
    const flipX = ref(false);
    const flipY = ref(false);

    // new image: start fresh
    watch(src, () => {
        reset();
        rotation.value = 0;
        flipX.value = flipY.value = false;
        natural.value = { width: 0, height: 0 };
        failed.value = false;
        sharp.value = null;
        showGrid.value = null;
    });

    // the zoomed layer holds the image (inset 1px inside the stage): every image/grid measurement uses its size,
    // not the stage's, or the grid is 2px too wide and drifts a little more with every pixel
    const layerRef = useTemplateRef<HTMLElement>('layer');
    const { width: layerWidth, height: layerHeight } = useElementSize(layerRef);

    // rotated by 90/270 the image is scaled down so it still fits the stage
    const imageStyle = computed(() => {
        let fit = 1;
        if (sideways.value && natural.value.width) {
            const rect = displayedRect(layerWidth.value, layerHeight.value, natural.value.width, natural.value.height);
            fit = Math.min(1, layerWidth.value / rect.height, layerHeight.value / rect.width);
        }
        return { transform: `rotate(${rotation.value}deg) scale(${(flipX.value ? -1 : 1) * fit}, ${(flipY.value ? -1 : 1) * fit})` };
    });

    // ------------------------------------------------------------------ background & pixel grid

    // stage follows the app theme (light / dark); optional checkerboard to show transparency
    const checkerboard = ref(true);

    // checkbox models for the two toggles (null = automatic until changed)
    const sharpModel = computed({ get: () => isSharp.value, set: (value: boolean) => sharp.value = value });
    const gridModel = computed({ get: () => isGridOn.value, set: (value: boolean) => showGrid.value = value });

    // pixel grid: available for any image (null = on for pixel art), drawn once a pixel is at least 6px on screen
    const showGrid = ref<boolean | null>(null);
    // too large for a useful grid (> 512px on a side): the toggle is disabled and indeterminate
    const gridTooLarge = computed(() => Math.max(natural.value.width, natural.value.height) > 512);
    const isGridOn = computed(() => !gridTooLarge.value && (showGrid.value ?? isPixelArt.value));

    // drawn inside the zoomed layer (moves with zoom/pan, no lag during the zoom animation) as an SVG in image-pixel
    // units laid exactly over the image: one line per pixel edge, 1 screen px thick at any zoom (stroke width set
    // from cell size and zoom: non-scaling-stroke ignores the CSS zoom transform in Firefox) and snapped to device pixels like the pixelated image (crispEdges). CSS repeating gradients were dropping
    // lines whenever a cell was a fractional number of px (e.g. 32.25px: only every 4th line was drawn in Firefox).
    const gridBox = computed(() => {
        if (!isGridOn.value || sideways.value || !natural.value.width) return null;
        // small images (<= 256px) show the grid right away, larger ones only while zoomed in
        const small = Math.max(natural.value.width, natural.value.height) <= 256;
        if (!small && zoom.value <= 1) return null;
        const rect = displayedRect(layerWidth.value, layerHeight.value, natural.value.width, natural.value.height);
        const cell = rect.width / natural.value.width;   // one image pixel, in unzoomed layer px
        if (cell * zoom.value < 4) return null;          // too dense to be useful
        return {
            style: { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px` },
            stroke: 1 / (cell * zoom.value),             // 1 screen px, in image px
        };
    });

    // every pixel edge, outline included (at most 513 + 513 lines: larger images have no grid)
    const gridPath = computed(() => {
        const { width, height } = natural.value;
        if (!width || gridTooLarge.value) return '';
        let path = '';
        for (let x = 0; x <= width; x++) path += `M${x} 0V${height}`;
        for (let y = 0; y <= height; y++) path += `M0 ${y}H${width}`;
        return path;
    });

    // ------------------------------------------------------------------ info, copy, download, fullscreen

    const name = computed(() => imageNameFromSrc(src.value));
    const format = computed(() => imageFormatFromSrc(src.value));

    const copyState = ref<'idle' | 'done' | 'fail'>('idle');
    async function copy() {
        try { await copyImageToClipboard(src.value); copyState.value = 'done'; }
        catch { copyState.value = 'fail'; }
        setTimeout(() => copyState.value = 'idle', 1500);
    }

    const { isFullscreen, toggle: toggleFullscreen, exit: exitFullscreen, isSupported: fullscreenSupported } = useFullscreen(overlayRef);

    // ------------------------------------------------------------------ open / close, focus trap, keys

    let returnFocus: HTMLElement | null = null;
    const scrollLock = useScrollLock(typeof document !== 'undefined' ? document.body : null);

    function close() {
        if (isFullscreen.value) exitFullscreen();
        emit('update:open', false);
    }

    watch(() => props.open, async (isOpen) => {
        scrollLock.value = isOpen;
        if (isOpen) {
            returnFocus = document.activeElement as HTMLElement | null;
            current.value = props.index;
            reset();
            await nextTick();
            closeRef.value?.$el?.focus?.();
        } else {
            returnFocus?.focus?.();
            returnFocus = null;
        }
    }, { immediate: true });

    onBeforeUnmount(() => { scrollLock.value = false; });

    function onKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape') { event.preventDefault(); close(); return; }
        if (zoomKeydown(event)) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); return; }
        if (event.key === 'ArrowRight') { event.preventDefault(); go(1); return; }

        // keep Tab inside the dialog
        if (event.key === 'Tab' && overlayRef.value) {
            const focusable = [...overlayRef.value.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
            if (!focusable.length) return;
            const first = focusable[0]!, last = focusable[focusable.length - 1]!;
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    }

    // click on the empty area around the image (not a drag, not zoomed) closes
    function onStageClick(event: MouseEvent) {
        if (event.target === event.currentTarget && zoom.value <= 1 && !wasDragged()) close();
    }

</script>

<template>
    <Teleport to="#app-root">
        <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
            leave-active-class="transition-opacity duration-200" leave-to-class="opacity-0">

            <div v-if="open" ref="overlayRef" role="dialog" aria-modal="true" :aria-label="alt || name || $t('ui.image.image')"
                class="fixed inset-0 z-500 flex flex-col select-none backdrop-blur-md
                    bg-UI-bg-light/90 dark:bg-UI-bg-dark/90 text-UI-text-dark dark:text-UI-text-light"
                @keydown="onKeydown">

                <!-- HEADER: info + close -->
                <div class="flex items-center gap-2 px-7 pt-2 text-xs">
                    <span class="truncate font-bold" :title="src">{{ name }}</span>
                    <TextMark v-if="natural.width" color="neutral">{{ natural.width }} × {{ natural.height }}</TextMark>
                    <TextMark v-if="format" color="primary">{{ format }}</TextMark>
                    <TextMark v-if="count > 1" color="secondary">{{ current + 1 }} / {{ count }}</TextMark>
                    <TextMark v-if="isPixelArt" color="confirm">pixel art</TextMark>

                    <!-- TOOLBAR -->
                    <div class="flex flex-wrap grow justify-center items-center gap-1 px-3 py-2">
                        <!-- zoom -->
                        <ButtonsButton slim icon outline color="neutral" :disabled="zoom <= minZoom" :aria-label="$t('ui.image.zoomOut')" v-tip="`${$t('ui.image.zoomOut')} (−)`" @click="zoomOut">
                            <Icon name="tabler:zoom-out" class="text-base"/>
                        </ButtonsButton>
                        <ButtonsButton slim outline color="neutral" class="tabular-nums w-14" :aria-label="$t('ui.image.fit')" v-tip="`${$t('ui.image.fit')} (0)`" @click="reset">
                            {{ Math.round(zoom * 100) }}%
                        </ButtonsButton>
                        <ButtonsButton slim icon outline color="neutral" :disabled="zoom >= maxZoom" :aria-label="$t('ui.image.zoomIn')" v-tip="`${$t('ui.image.zoomIn')} (+)`" @click="zoomIn">
                            <Icon name="tabler:zoom-in" class="text-base"/>
                        </ButtonsButton>

                        <span class="w-px h-5 mx-1 bg-UI-text-dark/20 dark:bg-UI-text-light/20"/>

                        <!-- rotate / flip -->
                        <ButtonsButton slim icon outline color="neutral" :aria-label="$t('ui.image.rotateLeft')" v-tip="$t('ui.image.rotateLeft')" @click="rotation -= 90">
                            <Icon name="tabler:rotate" class="text-base"/>
                        </ButtonsButton>
                        <ButtonsButton slim icon outline color="neutral" :aria-label="$t('ui.image.rotateRight')" v-tip="$t('ui.image.rotateRight')" @click="rotation += 90">
                            <Icon name="tabler:rotate-clockwise" class="text-base"/>
                        </ButtonsButton>
                        <ButtonsButton slim icon :outline="!flipX" color="neutral" :aria-pressed="flipX" :aria-label="$t('ui.image.flipX')" v-tip="$t('ui.image.flipX')" @click="flipX = !flipX">
                            <Icon name="tabler:flip-vertical" class="text-base"/>
                        </ButtonsButton>
                        <ButtonsButton slim icon :outline="!flipY" color="neutral" :aria-pressed="flipY" :aria-label="$t('ui.image.flipY')" v-tip="$t('ui.image.flipY')" @click="flipY = !flipY">
                            <Icon name="tabler:flip-horizontal" class="text-base"/>
                        </ButtonsButton>

                        <span class="w-px h-5 mx-1 bg-UI-text-dark/20 dark:bg-UI-text-light/20"/>

                        <!-- view -->
                        <div class="flex items-center gap-3 px-1">
                            <InputsCheckBox v-model="checkerboard" toggle slim name="lightboxCheckerboard" :label="$t('ui.image.checkerboard')"/>
                        </div>
                        <div class="flex items-center gap-3 px-1">
                            <InputsCheckBox v-model="sharpModel" toggle slim name="lightboxSharpPixels" :label="$t('ui.image.sharp')"/>
                        </div>
                        <div class="flex items-center gap-3 px-1">
                            <InputsCheckBox v-model="gridModel" toggle slim name="lightboxPixelGrid" :label="$t('ui.image.grid')"
                                :disabled="gridTooLarge" :indeterminate="gridTooLarge"/>
                        </div>

                        <span class="w-px h-5 mx-1 bg-UI-text-dark/20 dark:bg-UI-text-light/20"/>

                        <!-- export -->
                        <ButtonsButton slim outline :color="copyState === 'fail' ? 'error' : copyState === 'done' ? 'confirm' : 'neutral'"
                            v-tip="$t('ui.image.copyTip')" @click="copy">
                            <Icon :name="copyState === 'done' ? 'tabler:check' : copyState === 'fail' ? 'tabler:x' : 'tabler:copy'" class="text-base mr-1"/>
                            {{ copyState === 'done' ? $t('ui.image.copied') : copyState === 'fail' ? $t('ui.image.copyFailed') : $t('ui.image.copy') }}
                        </ButtonsButton>
                        <ButtonsButton slim outline color="neutral" :href="src" target="_blank" :underline="false" :download="name"
                            rel="noopener" v-tip="$t('ui.image.downloadTip')">
                            <Icon name="tabler:download" class="text-base mr-1"/> {{ $t('ui.image.download') }}
                        </ButtonsButton>
                        <ButtonsButton v-if="fullscreenSupported" slim outline color="neutral" v-tip="$t('ui.image.fullscreenTip')" @click="toggleFullscreen">
                            <Icon :name="isFullscreen ? 'tabler:minimize' : 'tabler:maximize'" class="text-base mr-1"/>
                            {{ isFullscreen ? $t('ui.image.exitFullscreen') : $t('ui.image.fullscreen') }}
                        </ButtonsButton>
                    </div>

                    <ButtonsButton ref="closeRef" slim color="error" class="ml-auto" @click="close">
                        <Icon name="tabler:x" class="text-base mr-1"/> {{ $t('common.close') }}
                    </ButtonsButton>
                </div>

                <!-- STAGE -->
                <div ref="stageRef" class="relative flex-1 overflow-hidden touch-none mx-3 rounded-lg input-ring"
                    :class="[
                        zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in',
                        'bg-UI-bg-light text-UI-text-dark dark:bg-UI-bg-dark dark:text-UI-text-light',
                    ]"
                    :style="checkerboard ? { backgroundImage: CHECKERBOARD_IMAGE, backgroundSize: '16px 16px' } : undefined"
                    @wheel="handlers.onWheel" @pointerdown="handlers.onPointerDown" @pointermove="handlers.onPointerMove"
                    @pointerup="handlers.onPointerUp" @pointercancel="handlers.onPointerCancel" @dblclick="handlers.onDoubleClick">

                    <div ref="layer" class="absolute inset-px" :style="zoomStyle" @click="onStageClick">
                        <img v-if="src && !failed" :key="src" :src="src" :alt="alt" draggable="false" decoding="async"
                            class="wh-full object-contain transition-transform duration-200"
                            :class="isSharp ? 'pixelated' : 'smooth'" :style="imageStyle"
                            @load="onLoad" @error="failed = true"/>

                        <!-- PIXEL GRID (inside the zoomed layer) -->
                        <svg v-if="gridBox" class="absolute pointer-events-none overflow-visible" :style="gridBox.style" aria-hidden="true"
                            :viewBox="`0 0 ${natural.width} ${natural.height}`" preserveAspectRatio="none">
                            <path :d="gridPath" fill="none" stroke="currentColor" stroke-opacity="0.35" :stroke-width="gridBox.stroke"
                                shape-rendering="crispEdges"/>
                        </svg>
                    </div>

                    <div v-if="failed" class="absolute inset-px flex-center flex-col gap-2 text-sm opacity-70 pointer-events-none">
                        <Icon name="tabler:photo-off" class="text-4xl"/> {{ $t('ui.image.loadFailed') }}
                    </div>


                    <!-- PREV / NEXT -->
                    <template v-if="count > 1">
                        <ButtonsButton icon outline color="neutral" class="absolute! left-3 top-1/2 -translate-y-1/2 backdrop-blur-sm"
                            :aria-label="$t('ui.image.prev')" @click.stop="go(-1)" @pointerdown.stop>
                            <Icon name="tabler:chevron-left" class="text-2xl"/>
                        </ButtonsButton>
                        <ButtonsButton icon outline color="neutral" 
                            class="absolute! right-3 top-1/2 -translate-y-1/2 backdrop-blur-sm bg-UI-bg-light/75 dark:bg-UI-bg-dark/75"
                            :aria-label="$t('ui.image.next')" @click.stop="go(1)" @pointerdown.stop>
                            <Icon name="tabler:chevron-right" class="text-2xl"/>
                        </ButtonsButton>
                    </template>
                </div>

                <!-- THUMBNAILS -->
                <div v-if="count > 1" class="flex justify-center gap-2 p-3 overflow-x-auto">
                    <button v-for="(image, i) in images" :key="image + i" type="button"
                        :aria-label="$t('ui.image.imageN', { n: i + 1 })" :aria-current="i === current ? 'true' : undefined" v-tip="imageNameFromSrc(image)"
                        class="shrink-0 size-14 rounded-md overflow-hidden ring-2 transition-150 cursor-pointer outline-none
                            focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        :class="i === current
                            ? 'ring-UI-primary-light dark:ring-UI-primary-dark'
                            : 'ring-UI-text-dark/15 dark:ring-UI-text-light/15 opacity-60 hover:opacity-100'"
                        @click="current = i; emit('update:index', i)">
                        <img :src="image" alt="" loading="lazy" decoding="async" class="wh-full object-cover"/>
                    </button>
                </div>

            </div>
        </Transition>
    </Teleport>
</template>
