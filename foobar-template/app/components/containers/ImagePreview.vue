<!-- @version 1.2.0 (ContainersImagePreview, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { ImageFit } from '~/utils/images/image';

    const props = defineProps({
        // image source and text alternative
        image:          { type: String,  default: '',    required: false }, // image URL/path/data URL
        alt:            { type: String,  default: '',    required: false }, // text alternative ('' = decorative)
        fallback:       { type: String,  default: '',    required: false }, // shown when image fails to load
        imageClass:     { type: String,  default: '',    required: false }, // classes for the image layer

        // rendering mode & fit
        fit:            { type: String as PropType<ImageFit>, default: 'contain', required: false }, // object-fit / background-size
        background:     { type: Boolean, default: false,       required: false }, // CSS background-image instead of <img> (enables size/repeat)
        size:           { type: String,  default: '',          required: false }, // background mode: any background-size (auto, 50%, 120px auto) - overrides fit
        position:       { type: String,  default: 'center',    required: false }, // object-position / background-position
        repeat:         { type: String,  default: 'no-repeat', required: false }, // background mode: background-repeat
        aspect:         { type: String,  default: '',          required: false }, // aspect ratio of the box: '16/9', '1/1', 'auto' (image's own), '' = from classes
        checkerboard:   { type: Boolean, default: false,       required: false }, // checkerboard behind the image (transparency)

        // pixel art
        pixelated:      { type: Boolean, default: null,  required: false }, // force pixel-art rendering on/off (null = automatic)
        pixelThreshold: { type: Number,  default: 128,   required: false }, // automatic: both sides <= this many px

        // loading
        placeholder:    { type: String as PropType<'skeleton' | 'blur' | 'none'>, default: 'skeleton', required: false }, // shown while loading
        placeholderImage: { type: String, default: '',   required: false }, // tiny image for the blur placeholder

        // zoom
        zoomable:       { type: Boolean, default: false, required: false }, // wheel / pinch / double-click zoom and drag to pan
        minZoom:        { type: Number,  default: 1,     required: false }, // 1 = no zoom out, < 1 = zoom out allowed
        maxZoom:        { type: Number,  default: 8,     required: false }, // maximum zoom in
        zoomControls:   { type: Boolean, default: false, required: false }, // - / % / + buttons (with zoomable)

        // magnifier lens
        lens:           { type: Boolean, default: false, required: false }, // round magnifier following the cursor
        lensZoom:       { type: Number,  default: 3,     required: false }, // magnification factor
        lensSize:       { type: Number,  default: 120,   required: false }, // px

        // fullscreen lightbox
        fullscreen:     { type: Boolean, default: false, required: false }, // opens ContainersImageLightbox (click, Enter or the expand button)
        gallery:        { type: Array as PropType<string[]>, default: () => [], required: false }, // images to browse in the lightbox

        // comparison
        compare:        { type: String,  default: '',    required: false }, // second image: slider wipes between image and compare
        compareLabels:  { type: Array as PropType<string[]>, default: () => [], required: false }, // [left label, right label]
    });

    const emit = defineEmits<{
        (e: 'load', value: { width: number; height: number; src: string }): void;
        (e: 'error', src: string): void;
        (e: 'zoom', value: number): void;
        (e: 'open'): void;
        (e: 'close'): void;
    }>();

    const rootRef = ref<HTMLElement | null>(null);
    const { width: boxWidth, height: boxHeight } = useElementSize(rootRef);

    // ------------------------------------------------------------------ loading

    const usingFallback = ref(false);
    const failed = ref(false);
    const loaded = ref(false);
    const natural = ref({ width: 0, height: 0 });
    const reloadKey = ref(0);

    const src = computed(() => usingFallback.value ? props.fallback : props.image);

    // a new image starts without fallback
    watch(() => props.image, () => { usingFallback.value = false; });

    let loadToken = 0; // only the latest load may set the size

    function setLoaded(width: number, height: number) {
        natural.value = { width, height };
        loaded.value = true;
        failed.value = false;
        emit('load', { width, height, src: src.value });
    }

    function onError() {
        if (props.fallback && !usingFallback.value) { usingFallback.value = true; return; }
        failed.value = true;
        loaded.value = false;
        emit('error', src.value);
    }

    // <img> mode: size comes from the element itself (decoded once)
    function onImgLoad(event: Event) {
        const img = event.target as HTMLImageElement; // keyed by src, so a stale element can not fire here
        setLoaded(img.naturalWidth, img.naturalHeight);
    }

    // background mode: measure with a detached image (the only case that needs it)
    function measure(source: string) {
        const token = ++loadToken;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { if (token === loadToken) setLoaded(img.naturalWidth, img.naturalHeight); };
        img.onerror = () => { if (token === loadToken) onError(); };
        img.src = source;
    }

    watch([src, () => props.background, reloadKey], ([source, background]) => {
        loadToken++;
        loaded.value = false;
        natural.value = { width: 0, height: 0 };
        if (!source) { failed.value = true; return; }
        failed.value = false;
        if (background) measure(source);
    }, { immediate: true });

    function retry() {
        usingFallback.value = false;
        reloadKey.value++;
    }

    // ------------------------------------------------------------------ rendering

    const isPixelArt = computed(() => props.pixelated ?? (
        natural.value.width > 0 && natural.value.width <= props.pixelThreshold && natural.value.height <= props.pixelThreshold
    ));

    // background-size for a fit value
    const backgroundSize = computed(() => {
        if (props.size) return props.size;
        switch (props.fit) {
            case 'cover': return 'cover';
            case 'fill': return '100% 100%';
            case 'none': return 'auto';
            case 'scale-down':
                return natural.value.width > boxWidth.value || natural.value.height > boxHeight.value ? 'contain' : 'auto';
            default: return 'contain';
        }
    });

    const imgStyle = computed(() => ({ objectFit: props.fit, objectPosition: props.position }));

    const layerStyle = (source: string) => ({
        backgroundImage: cssUrl(source),
        backgroundSize: backgroundSize.value,
        backgroundPosition: props.position,
        backgroundRepeat: props.repeat,
    });

    const rootStyle = computed(() => ({
        aspectRatio: props.aspect === 'auto'
            ? (natural.value.width ? `${natural.value.width} / ${natural.value.height}` : undefined)
            : (props.aspect || undefined),
        background: props.checkerboard ? CHECKERBOARD : undefined,
    }));

    // ------------------------------------------------------------------ zoom

    const isComparing = computed(() => !!props.compare);
    const canZoom = computed(() => props.zoomable && !failed.value); // also with compare: both images zoom and pan together

    const { zoom, style: zoomStyle, zoomIn, zoomOut, reset, wasDragged, handlers, onKeydown: zoomKeydown } = useImageZoom(rootRef, {
        enabled: () => canZoom.value,
        min: () => props.minZoom,
        max: () => props.maxZoom,
    });
    watch(zoom, (value) => emit('zoom', value));
    watch(src, () => reset());

    // ------------------------------------------------------------------ lens

    const lensPoint = ref<{ x: number; y: number } | null>(null);

    const imageRect = computed(() =>
        displayedRect(boxWidth.value, boxHeight.value, natural.value.width, natural.value.height, props.fit));

    const lensStyle = computed(() => {
        const point = lensPoint.value;
        if (!point || !props.lens || !loaded.value || isComparing.value || zoom.value > props.minZoom) return null;
        const rect = imageRect.value;
        if (point.x < rect.x || point.y < rect.y || point.x > rect.x + rect.width || point.y > rect.y + rect.height) return null;

        const half = props.lensSize / 2;
        return {
            width: `${props.lensSize}px`,
            height: `${props.lensSize}px`,
            left: `${point.x - half}px`,
            top: `${point.y - half}px`,
            backgroundImage: cssUrl(src.value),
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${rect.width * props.lensZoom}px ${rect.height * props.lensZoom}px`,
            backgroundPosition: `${half - (point.x - rect.x) * props.lensZoom}px ${half - (point.y - rect.y) * props.lensZoom}px`,
        };
    });

    // ------------------------------------------------------------------ comparison slider

    const comparePosition = ref(50);
    const comparing = ref(false);

    function setCompareFrom(event: PointerEvent) {
        const rect = rootRef.value?.getBoundingClientRect();
        if (!rect?.width) return;
        comparePosition.value = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    }

    function onCompareKeydown(event: KeyboardEvent) {
        const steps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 };
        if (event.key in steps) comparePosition.value = Math.min(100, Math.max(0, comparePosition.value + steps[event.key]!));
        else if (event.key === 'Home') comparePosition.value = 0;
        else if (event.key === 'End') comparePosition.value = 100;
        else return;
        event.preventDefault();
    }

    // ------------------------------------------------------------------ fullscreen

    const lightboxOpen = ref(false);
    const lightboxImages = computed(() => props.gallery.length ? props.gallery : (src.value ? [src.value] : []));
    const lightboxIndex = ref(0);

    function openLightbox() {
        if (!props.fullscreen || !lightboxImages.value.length) return;
        lightboxIndex.value = Math.max(0, lightboxImages.value.indexOf(src.value));
        lightboxOpen.value = true;
        emit('open');
    }
    watch(lightboxOpen, (open) => { if (!open) emit('close'); });

    // ------------------------------------------------------------------ root interaction

    const isInteractive = computed(() => props.fullscreen || canZoom.value);

    // click opens the lightbox; with zoom on, use the expand button / Enter instead (click & double-click zoom)
    function onClick() {
        if (props.fullscreen && !canZoom.value && !isComparing.value && !wasDragged()) openLightbox();
    }

    function onKeydown(event: KeyboardEvent) {
        if (event.target !== event.currentTarget) return;
        if ((event.key === 'Enter' || event.key === ' ') && props.fullscreen) { event.preventDefault(); openLightbox(); return; }
        zoomKeydown(event);
    }

    function startWipe(event: PointerEvent) {
        event.preventDefault(); // no text/image selection or native image drag while wiping
        comparing.value = true;
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        setCompareFrom(event);
    }

    // pointers down on the image (a second one turns a wipe into a pinch zoom)
    const pointersDown = new Set<number>();

    // compare: the handle always moves the slider; elsewhere a drag wipes while not zoomed and pans once zoomed in.
    // With zoom on, the zoom handlers get every image pointer too, so a second finger starts a pinch.
    function onPointerDown(event: PointerEvent) {
        if (isComparing.value) {
            if ((event.target as Element).closest('[role="slider"]')) return startWipe(event);
            pointersDown.add(event.pointerId);
            if (pointersDown.size > 1) comparing.value = false;
            else if (!canZoom.value || zoom.value <= props.minZoom) startWipe(event);
            if (!canZoom.value) return;
        }
        handlers.onPointerDown(event);
    }

    function onPointerMove(event: PointerEvent) {
        if (isComparing.value) {
            if (comparing.value) setCompareFrom(event);
            if (!canZoom.value) return;
        }
        handlers.onPointerMove(event);
        if (props.lens && event.pointerType !== 'touch') {
            const rect = rootRef.value?.getBoundingClientRect();
            lensPoint.value = rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : null;
        }
    }

    function onPointerUp(event: PointerEvent) {
        comparing.value = false;
        pointersDown.delete(event.pointerId);
        handlers.onPointerUp(event);
    }

    const { t } = useI18n();
    const ariaLabel = computed(() => {
        if (!isInteractive.value) return undefined;
        const name = props.alt || t('ui.image.image');
        return props.fullscreen ? t('ui.image.labelFullscreen', { name }) : t('ui.image.labelZoom', { name });
    });

    // Expose methods for parent components
    defineExpose({ open: openLightbox, zoomIn, zoomOut, resetZoom: reset, retry });

</script>

<template>
    <!-- IMAGE PREVIEW -->
    <div ref="rootRef" class="group relative overflow-hidden rounded-md outline-none select-none [-webkit-user-drag:none]
            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
        :class="[
            checkerboard ? 'input-ring' : 'input-bg input-ring',
            canZoom && zoom > minZoom ? 'cursor-grab active:cursor-grabbing touch-none'
                : isComparing ? 'cursor-ew-resize touch-none'
                : canZoom ? 'cursor-zoom-in touch-none'
                : fullscreen ? 'cursor-pointer' : '',
        ]"
        :style="rootStyle"
        :role="isInteractive ? 'button' : undefined"
        :tabindex="isInteractive ? 0 : undefined"
        :aria-label="ariaLabel"
        :aria-haspopup="fullscreen ? 'dialog' : undefined"
        @click="onClick" @keydown="onKeydown"
        @wheel="handlers.onWheel" @dblclick="handlers.onDoubleClick"
        @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp"
        @pointerleave="lensPoint = null">

        <!-- PLACEHOLDER (while loading) -->
        <template v-if="!loaded && !failed">
            <slot name="placeholder">
                <img v-if="placeholder === 'blur' && placeholderImage" :src="placeholderImage" alt="" aria-hidden="true"
                    class="absolute inset-px wh-full object-cover blur-md scale-110"/>
                <div v-else-if="placeholder !== 'none'" aria-hidden="true" class="absolute inset-px input-bg motion-safe:animate-pulse"/>
            </slot>
        </template>

        <!-- ERROR -->
        <div v-if="failed" class="absolute inset-px flex-center flex-col gap-2 input-bg">
            <slot name="error" :retry="retry" :src="src">
                <Icon name="tabler:photo-off" class="text-2xl opacity-50"/>
                <ButtonsButton v-if="image" slim icon outline color="primary" class="rounded-full!" @click.stop="retry" >
                    <Icon name="tabler:refresh" class="text-base"/>
                </ButtonsButton>
            </slot>
        </div>

        <!-- ZOOMABLE STAGE (image layer) -->
        <div v-else class="absolute inset-px" :style="canZoom ? zoomStyle : undefined">
            <img v-if="!background" :key="`${src}#${reloadKey}`" :src="src" :alt="alt" loading="lazy" decoding="async" draggable="false"
                class="wh-full motion-safe:transition-opacity motion-safe:duration-300 select-none"
                :class="[isPixelArt ? 'pixelated' : 'smooth', loaded ? 'opacity-100' : 'opacity-0', imageClass]"
                :style="imgStyle"
                @load="onImgLoad" @error="onError"/>

            <div v-else :role="alt ? 'img' : undefined" :aria-label="alt || undefined" :aria-hidden="alt ? undefined : 'true'"
                class="wh-full motion-safe:transition-opacity motion-safe:duration-300"
                :class="[isPixelArt ? 'pixelated' : 'smooth', loaded ? 'opacity-100' : 'opacity-0', imageClass]"
                :style="layerStyle(src)"/>
        </div>

        <!-- COMPARE LAYER (right side, wiped by the slider): clipped in box coordinates, zoomed like the image layer -->
        <template v-if="isComparing && !failed">
            <div class="absolute inset-px pointer-events-none overflow-hidden" :style="{ clipPath: `inset(1px 1px 1px ${comparePosition}%)` }">
                <div class="absolute inset-0" :style="canZoom ? zoomStyle : undefined">
                    <img v-if="!background" :src="compare" alt="" draggable="false" class="wh-full select-none"
                        :class="isPixelArt ? 'pixelated' : 'smooth'" :style="imgStyle"/>
                    <div v-else class="wh-full" :class="isPixelArt ? 'pixelated' : 'smooth'" :style="layerStyle(compare)"/>
                </div>
            </div>

            <!-- labels (theme marks on a frosted backing so they read on any image) -->
            <span v-if="compareLabels[0]" class="absolute top-1 left-1.5 z-1">
                <TextMark class="rounded-2sm! bg-UI-bg-light/90! dark:bg-UI-bg-dark/90!" color="neutral" outline>{{ compareLabels[0] }}</TextMark>
            </span>
            <span v-if="compareLabels[1]" class="absolute top-1 right-1.5 z-1">
                <TextMark class="rounded-2sm! bg-UI-bg-light/90! dark:bg-UI-bg-dark/90!" color="neutral" outline>{{ compareLabels[1] }}</TextMark>
            </span>

            <!-- slider handle -->
            <div role="slider" tabindex="0" :aria-label="$t('ui.image.compare')" aria-valuemin="0" aria-valuemax="100"
                :aria-valuenow="Math.round(comparePosition)" @keydown="onCompareKeydown"
                class="absolute flex flex-col items-center h-full -translate-x-1/2 py-px
                    focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-offset-2 focus-visible:[&>span]:ring-UI-primary-light dark:focus-visible:[&>span]:ring-UI-primary-dark"
                :style="{ left: `${comparePosition}%` }">
                <div class="grow w-1 z-2 bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 transition-300
                    border-x border-y-UI-bg-dark/75 dark:border-y-UI-bg-light/75"></div>
                <span class="flex-center z-1 size-6 rounded shadow transition-300
                    bg-UI-bg-light/50 dark:bg-UI-bg-dark/50 backdrop-blur-xs
                    text-UI-bg-dark dark:text-UI-bg-light
                    ring ring-UI-bg-dark/75 dark:ring-UI-bg-light/75">
                    <Icon name="tabler:arrows-horizontal" class="text-base"/>
                </span>
                <div class="grow w-1 z-2 bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 transition-300
                    border-x border-y-UI-bg-dark/75 dark:border-y-UI-bg-light/75"></div>
            </div>
        </template>

        <!-- LENS -->
        <div v-if="lensStyle" aria-hidden="true"
            class="absolute rounded-full ring ring-UI-bg-dark/75 dark:ring-UI-bg-light/75 
                pointer-events-none bg-UI-bg-light dark:bg-UI-bg-dark"
            :class="isPixelArt ? 'pixelated' : 'smooth'" :style="lensStyle"/>

        <!-- OVERLAY CONTROLS (hover / focus): theme buttons on a frosted panel -->
        <div v-if="!failed && (fullscreen || (canZoom && zoomControls))"
            class="absolute bottom-1.5 right-1.5 flex items-center gap-1 p-1 rounded-lg transition-opacity duration-200
                bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 backdrop-blur-sm
                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            @pointerdown.stop @dblclick.stop @click.stop>
            <template v-if="canZoom && zoomControls">
                <ButtonsButton slim icon outline color="neutral" :aria-label="$t('ui.image.zoomOut')" v-tip="`${$t('ui.image.zoomOut')} (-)`" :disabled="zoom <= minZoom" @click="zoomOut">
                    <Icon name="tabler:minus" class="text-sm"/>
                </ButtonsButton>
                <ButtonsButton slim color="neutral" class="px-2! tabular-nums" :aria-label="$t('ui.image.resetZoom')" v-tip="`${$t('ui.image.fit')} (0)`" @click="reset">
                    {{ Math.round(zoom * 100) }}%
                </ButtonsButton>
                <ButtonsButton slim icon outline color="neutral" :aria-label="$t('ui.image.zoomIn')" v-tip="`${$t('ui.image.zoomIn')} (+)`" :disabled="zoom >= maxZoom" @click="zoomIn">
                    <Icon name="tabler:plus" class="text-sm"/>
                </ButtonsButton>
            </template>
            <ButtonsButton v-if="fullscreen" slim icon outline color="primary" :aria-label="$t('ui.image.fullscreen')" v-tip="$t('ui.image.openFullscreen')" @click="openLightbox">
                <Icon name="tabler:arrows-maximize" class="text-sm"/>
            </ButtonsButton>
        </div>

        <!-- LIGHTBOX -->
        <ContainersImageLightbox v-if="fullscreen" v-model:open="lightboxOpen" v-model:index="lightboxIndex"
            :images="lightboxImages" :alt="alt" :pixelated="pixelated" :pixel-threshold="pixelThreshold"/>
    </div>
</template>
