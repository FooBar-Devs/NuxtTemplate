<!-- @version 1.0.0 (ContainersVideoPreview, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // A video in the frame of ContainersImagePreview: a live stream (camera, shared screen) or a file, with optional zoom
    // and pan and a full screen view. Full screen takes the whole preview, so its controls and zoom work there too.
    const props = defineProps({
        // what plays
        stream:       { type: Object as PropType<MediaStream | null>, default: null, required: false }, // live picture (srcObject)
        src:          { type: String,  default: '',        required: false }, // video file URL (without a stream)
        alt:          { type: String,  default: '',        required: false }, // accessible name of the video
        videoClass:   { type: String,  default: '',        required: false }, // classes for the video element

        // rendering
        fit:          { type: String as PropType<'contain' | 'cover'>, default: 'contain', required: false }, // object-fit
        aspect:       { type: String,  default: '16/9',    required: false }, // aspect ratio of the box ('' = from classes)
        mirrored:     { type: Boolean, default: false,     required: false }, // shown as a mirror (a front camera)

        // zoom
        zoomable:     { type: Boolean, default: false,     required: false }, // wheel / pinch / double-click zoom and drag to pan
        minZoom:      { type: Number,  default: 1,         required: false },
        maxZoom:      { type: Number,  default: 8,         required: false },
        zoomControls: { type: Boolean, default: false,     required: false }, // - / % / + buttons (with zoomable)

        // full screen
        fullscreen:   { type: Boolean, default: false,     required: false }, // full screen button (and double-click without zoom)
    });

    const emit = defineEmits<{
        (e: 'zoom', value: number): void;
        (e: 'fullscreen', value: boolean): void;
    }>();

    const { t } = useI18n();

    const rootRef = ref<HTMLElement | null>(null);
    const videoRef = ref<HTMLVideoElement | null>(null);

    const { isFullscreen, isSupported: fullscreenSupported, toggle: toggleFullscreen } = useFullscreen(rootRef);

    const hasVideo = computed(() => !!props.stream || !!props.src);
    const canZoom = computed(() => props.zoomable && hasVideo.value);
    const canFullscreen = computed(() => props.fullscreen && fullscreenSupported.value && hasVideo.value);

    const { zoom, style: zoomStyle, zoomIn, zoomOut, reset, handlers, onKeydown: zoomKeydown } = useImageZoom(rootRef, {
        enabled: () => canZoom.value,
        min: () => props.minZoom,
        max: () => props.maxZoom,
    });

    const rootStyle = computed(() => ({ aspectRatio: isFullscreen.value ? undefined : (props.aspect || undefined) }));
    const videoStyle = computed(() => ({ objectFit: props.fit, transform: props.mirrored ? 'scaleX(-1)' : undefined }));
    const ariaLabel = computed(() => {
        const name = props.alt || t('ui.video.video');
        if (canZoom.value) return t('ui.image.labelZoom', { name });
        return canFullscreen.value ? t('ui.image.labelFullscreen', { name }) : undefined;
    });

    // Double-click zooms when zoom is on, otherwise it opens or leaves full screen
    function onDoubleClick(event: MouseEvent): void {
        if (canZoom.value) handlers.onDoubleClick(event);
        else if (canFullscreen.value) void toggleFullscreen();
    }

    // Keys: F for full screen, the zoom keys when zoom is on
    function onKeydown(event: KeyboardEvent): void {
        if (event.target !== event.currentTarget) return;
        if ((event.key === 'f' || event.key === 'Enter') && canFullscreen.value) {
            event.preventDefault();
            void toggleFullscreen();
            return;
        }
        zoomKeydown(event);
    }

    // the live stream or the file goes into the video element, and it plays
    watch([videoRef, () => props.stream, () => props.src], ([video, stream, src]) => {
        if (!video) return;
        if (video.srcObject !== stream) video.srcObject = stream;
        if (!stream && src && video.getAttribute('src') !== src) video.src = src;
        if (stream || src) void video.play().catch(() => {});
    }, { immediate: true });

    // another video starts unzoomed
    watch(() => [props.stream, props.src], () => reset());
    watch(zoom, (value) => emit('zoom', value));
    watch(isFullscreen, (value) => emit('fullscreen', value));

    defineExpose({ video: videoRef, toggleFullscreen, zoomIn, zoomOut, resetZoom: reset });
</script>

<template>
    <!-- VIDEO PREVIEW -->
    <div ref="rootRef" class="group relative overflow-hidden rounded-md outline-none select-none input-bg input-ring
            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark
            [&:fullscreen]:rounded-none [&:fullscreen]:bg-black"
        :class="[
            // zoomed: drag to pan; zoomable: zoom in
            canZoom && zoom > minZoom ? 'cursor-grab active:cursor-grabbing touch-none' : canZoom ? 'cursor-zoom-in touch-none' : '',
        ]"
        :style="rootStyle"
        :role="canZoom || canFullscreen ? 'group' : undefined"
        :tabindex="canZoom || canFullscreen ? 0 : undefined"
        :aria-label="ariaLabel"
        @keydown="onKeydown" @dblclick="onDoubleClick"
        @wheel="handlers.onWheel" @pointerdown="handlers.onPointerDown" @pointermove="handlers.onPointerMove"
        @pointerup="handlers.onPointerUp" @pointercancel="handlers.onPointerUp">

        <!-- EMPTY -->
        <div v-if="!hasVideo" class="absolute inset-px flex-center input-bg">
            <slot name="empty">
                <Icon name="tabler:video-off" class="text-2xl opacity-50" aria-hidden="true"/>
            </slot>
        </div>

        <!-- ZOOMABLE STAGE (video layer) -->
        <div v-show="hasVideo" class="absolute inset-px" :style="canZoom ? zoomStyle : undefined">
            <video ref="videoRef" muted playsinline disablepictureinpicture :aria-label="alt || undefined"
                class="wh-full bg-black/50" :class="videoClass" :style="videoStyle"/>
        </div>

        <!-- OVERLAY (on the video): the caller's marks, e.g. a time or a status -->
        <slot name="overlay"/>

        <!-- OVERLAY CONTROLS (hover / focus): theme buttons on a frosted panel -->
        <div v-if="canFullscreen || (canZoom && zoomControls)"
            class="absolute bottom-1.5 right-1.5 flex items-center gap-1 p-1 rounded-lg transition-opacity duration-200
                bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 backdrop-blur-sm
                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            @pointerdown.stop @dblclick.stop @click.stop>
            <template v-if="canZoom && zoomControls">
                <ButtonsButton slim icon outline color="neutral" type="button" :aria-label="$t('ui.image.zoomOut')" v-tip="`${$t('ui.image.zoomOut')} (-)`"
                    :disabled="zoom <= minZoom" @click="zoomOut">
                    <Icon name="tabler:minus" class="text-sm" aria-hidden="true"/>
                </ButtonsButton>
                <ButtonsButton slim color="neutral" type="button" class="px-2! tabular-nums" :aria-label="$t('ui.image.resetZoom')" v-tip="`${$t('ui.image.fit')} (0)`"
                    @click="reset">
                    {{ Math.round(zoom * 100) }}%
                </ButtonsButton>
                <ButtonsButton slim icon outline color="neutral" type="button" :aria-label="$t('ui.image.zoomIn')" v-tip="`${$t('ui.image.zoomIn')} (+)`"
                    :disabled="zoom >= maxZoom" @click="zoomIn">
                    <Icon name="tabler:plus" class="text-sm" aria-hidden="true"/>
                </ButtonsButton>
            </template>
            <ButtonsButton v-if="canFullscreen" slim icon outline color="primary" type="button"
                :aria-label="$t(isFullscreen ? 'ui.image.exitFullscreen' : 'ui.image.fullscreen')"
                v-tip="isFullscreen ? $t('ui.image.exitFullscreen') : $t('ui.image.openFullscreen')" @click="toggleFullscreen()">
                <Icon :name="isFullscreen ? 'tabler:arrows-minimize' : 'tabler:arrows-maximize'" class="text-sm" aria-hidden="true"/>
            </ButtonsButton>
        </div>
    </div>
</template>
