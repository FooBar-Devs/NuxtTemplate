<script setup lang="ts">
    // #region DEMO STREAM: an animated canvas played as a live stream, so the page needs no camera and no video file

        const FPS = 30;

        const demoStream = shallowRef<MediaStream | null>(null);
        const cameraStream = shallowRef<MediaStream | null>(null);
        const cameraError = ref('');
        let rafId: number | null = null;

        // Draws one frame of the demo: moving theme-coloured circles and a clock
        const drawDemo = (canvas: HTMLCanvasElement) => {
            const context = canvas.getContext('2d');
            if (!context) return;
            const styles = getComputedStyle(document.documentElement);
            const primary = styles.getPropertyValue('--color-UI-primary-light').trim() || 'gray';
            const secondary = styles.getPropertyValue('--color-UI-secondary-light').trim() || 'silver';
            const time = performance.now() / 1000;
            context.fillStyle = 'black';
            context.fillRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < 6; i++) {
                const x = canvas.width / 2 + Math.cos(time * 0.8 + i) * (120 + i * 30);
                const y = canvas.height / 2 + Math.sin(time * 1.1 + i * 2) * (60 + i * 12);
                context.fillStyle = i % 2 ? primary : secondary;
                context.beginPath();
                context.arc(x, y, 18 + i * 4, 0, Math.PI * 2);
                context.fill();
            }
            context.fillStyle = 'white';
            context.font = '28px monospace';
            context.fillText(new Date().toLocaleTimeString(), 24, canvas.height - 28);
            rafId = requestAnimationFrame(() => drawDemo(canvas));
        };

        // Starts the demo stream
        const startDemo = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 640;
            canvas.height = 360;
            drawDemo(canvas);
            demoStream.value = canvas.captureStream(FPS);
        };

        // Turns the camera on or off (it asks for permission the first time)
        const toggleCamera = async () => {
            cameraError.value = '';
            if (cameraStream.value) {
                cameraStream.value.getTracks().forEach((track) => track.stop());
                cameraStream.value = null;
                return;
            }
            try {
                cameraStream.value = await navigator.mediaDevices.getUserMedia({ video: true });
            } catch {
                cameraError.value = 'The camera is not available or permission was denied.';
            }
        };

        onMounted(startDemo);
        onBeforeUnmount(() => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            demoStream.value?.getTracks().forEach((track) => track.stop());
            cameraStream.value?.getTracks().forEach((track) => track.stop());
        });

    // #endregion

    // #region PLAYGROUND

        const source = ref<'demo' | 'camera' | 'none'>('demo');
        const fit = ref<'contain' | 'cover'>('contain');
        const aspect = ref('16/9');
        const mirrored = ref(false);
        const zoomable = ref(true);
        const zoomControls = ref(true);
        const fullscreen = ref(true);
        const zoomLevel = ref(1);

        // the stream the preview plays
        const shownStream = computed(() => source.value === 'demo' ? demoStream.value : source.value === 'camera' ? cameraStream.value : null);

        // choosing the camera turns it on
        watch(source, (value) => { if (value === 'camera' && !cameraStream.value) toggleCamera(); });

    // #endregion

    // #region CODE

        const basicExample =
`<script setup>
    const stream = shallowRef(null);
    const start = async () => stream.value = await navigator.mediaDevices.getUserMedia({ video: true });
<\/script>

<template>
    <ButtonsButton @click="start">Camera</ButtonsButton>
    <ContainersVideoPreview :stream="stream" alt="Camera" mirrored zoomable zoom-controls fullscreen/>

    <!-- or a file -->
    <ContainersVideoPreview src="/videos/intro.mp4" alt="Intro" fullscreen/>
</template>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'stream', description: 'A live picture: a camera (getUserMedia), a shared screen (getDisplayMedia) or a canvas (captureStream).', type: 'MediaStream | null', default: 'null', required: false },
            { property: 'src', description: 'A video file URL, used without a stream.', type: 'string', default: "''", required: false },
            { property: 'alt', description: 'Accessible name of the video.', type: 'string', default: "''", required: false },
            { property: 'videoClass', description: 'Classes for the video element.', type: 'string', default: "''", required: false },
            { property: 'fit', description: 'How the video fills the box (object-fit).', type: '"contain" | "cover"', default: '"contain"', required: false },
            { property: 'aspect', description: 'Aspect ratio of the box; empty = from your classes.', type: 'string', default: '"16/9"', required: false },
            { property: 'mirrored', description: 'Shown as a mirror, as people expect from a front camera.', type: 'boolean', default: false, required: false },
            { property: 'zoomable', description: 'Wheel, pinch and double-click zoom, drag to pan, + / - / 0 keys.', type: 'boolean', default: false, required: false },
            { property: 'minZoom', description: 'Smallest zoom (1 = the video fitted to the box).', type: 'number', default: 1, required: false },
            { property: 'maxZoom', description: 'Largest zoom.', type: 'number', default: 8, required: false },
            { property: 'zoomControls', description: 'The - / % / + buttons on hover (with zoomable).', type: 'boolean', default: false, required: false },
            { property: 'fullscreen', description: 'A full screen button (and a double click without zoom). The whole preview goes full screen, so zoom and the controls work there too.', type: 'boolean', default: false, required: false },
        ];

        const documentedEvents = [
            { method: 'zoom', description: 'The zoom changed.', parameters: [{ name: 'value', type: 'number', description: 'Zoom level.', required: true, default: '' }], returns: 'void' },
            { method: 'fullscreen', description: 'Full screen was entered or left.', parameters: [{ name: 'value', type: 'boolean', description: 'Whether it is full screen.', required: true, default: '' }], returns: 'void' },
        ];

        const documentedMethods = [
            { method: 'video', description: 'The video element (a template ref).', parameters: [], returns: 'HTMLVideoElement | null' },
            { method: 'toggleFullscreen', description: 'Enters or leaves full screen.', parameters: [], returns: 'Promise<void>' },
            { method: 'zoomIn / zoomOut / resetZoom', description: 'Change the zoom, or fit the video again.', parameters: [], returns: 'void' },
        ];

        const documentedSlots = [
            { name: 'empty', description: 'Shown while there is no stream and no src (default: a crossed-out camera).' },
            { name: 'overlay', description: 'Marks over the video, e.g. a time, a recording dot or a status.' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersVideoPreview">
            <template #header>
                <b>ContainersVideoPreview</b> shows a video in the frame of
                <NuxtLink to="/components/containers/imagepreview" class="underline">ContainersImagePreview</NuxtLink>:
                a live stream (camera, shared screen, canvas) or a file, muted, with optional zoom and pan and a full screen
                view.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>Pass a <b>stream</b> or a <b>src</b>. Without either it shows the <b>#empty</b> slot.</template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A camera with zoom and full screen, or a file.">
                    {{ basicExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The demo plays an animated canvas as a live stream; choose Camera to try your own (the browser asks
                    for permission). Hover the video for the controls.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="flex flex-col gap-2">
                            <InputsHelpersInputWrapper slim label="Source">
                                <template #input>
                                    <ButtonsTabs v-model="source" slim grid
                                        :tabs="[{ label: 'Demo', value: 'demo', icon: 'tabler:movie' }, { label: 'Camera', value: 'camera', icon: 'tabler:camera' }, { label: 'None', value: 'none', icon: 'tabler:video-off' }]"/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Fit">
                                <template #input>
                                    <ButtonsTabs v-model="fit" slim stretch :tabs="[{ label: 'Contain', value: 'contain' }, { label: 'Cover', value: 'cover' }]"/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsText slim label="Aspect" v-model="aspect" name="videoAspect" :maxlength="10"/>
                            <div class="grid grid-cols-2 gap-2">
                                <InputsCheckBox slim v-model="mirrored" label="Mirrored" name="videoMirrored"/>
                                <InputsCheckBox slim v-model="fullscreen" label="Fullscreen" name="videoFullscreen"/>
                                <InputsCheckBox slim v-model="zoomable" label="Zoomable" name="videoZoomable"/>
                                <InputsCheckBox slim v-model="zoomControls" label="Zoom controls" name="videoZoomControls" :disabled="!zoomable"/>
                            </div>
                            <p v-if="cameraError" class="text-xs text-UI-error-light dark:text-UI-error-dark">{{ cameraError }}</p>
                            <span class="text-xs font-mono opacity-60">zoom: {{ Math.round(zoomLevel * 100) }}%</span>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <ContainersVideoPreview :stream="shownStream" alt="Demo video" :fit="fit" :aspect="aspect" :mirrored="mirrored"
                            :zoomable="zoomable" :zoom-controls="zoomControls" :fullscreen="fullscreen" @zoom="(value) => zoomLevel = value">
                            <template #overlay>
                                <span v-if="shownStream" class="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded-md text-2xs font-bold
                                    bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 backdrop-blur-sm pointer-events-none">
                                    <span class="size-2 rounded-full bg-UI-error-light dark:bg-UI-error-dark animate-pulse motion-reduce:animate-none"/> LIVE
                                </span>
                            </template>
                        </ContainersVideoPreview>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
            </DocsArticleSection>

            <!-- SLOTS -->
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <!-- METHODS -->
            <DocsArticleSection id="methods" title="Methods">
                <template #description>Exposed through a component ref.</template>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
