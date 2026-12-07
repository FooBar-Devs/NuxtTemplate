<!-- @version 1.0.1 (AppReportBugDialog, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { APP_VERSION } from '~/utils/versionHistory';
    import {
        BUG_REPORT_APP_NAME, canCaptureScreen, canvasToObjectUrl, captureScreen, cropCanvas, imageFileToCanvas,
        encodeScreenshot, isEmailJsConfigured, pickImageFile, sendBugReport, type BugReportParams, type EncodedScreenshot,
    } from '~/utils/reportBug';

    // choosing ⇒ (capturing ⇒ selecting) ⇒ form ⇒ preview ⇒ sending
    type Step = 'choosing' | 'capturing' | 'selecting' | 'form' | 'preview' | 'sending';

    const themeStore = useThemeStore();
    const runtimeConfig = useRuntimeConfig();
    const { t } = useI18n();
    const { visible, close } = useReportBug();

    const emailConfig = {
        serviceId: runtimeConfig.public.emailjsServiceId,
        templateId: runtimeConfig.public.emailjsTemplateId,
        publicKey: runtimeConfig.public.emailjsPublicKey,
    };
    const canSend = isEmailJsConfigured(emailConfig);

    // #region STATE
        const step = ref<Step>('choosing');
        const shot = shallowRef<EncodedScreenshot | null>(null);   // the image sent with the report (null = no image)
        const originalUrl = ref('');    // full-quality original (object URL), kept only when the sent image is compressed
        const screenshot = computed(() => shot.value?.url ?? '');
        const compressing = ref(false);  // the image is being compressed (worker, under a second)
        const title = ref('');
        const description = ref('');
        const error = ref('');
        const preview = ref<BugReportParams | null>(null);

        // name / e-mail are remembered for the next report
        const sender = useLocalStorage('bug-report-sender', { name: '', email: '' }, { mergeDefaults: true });
        const emailInvalid = computed(() => !!sender.value.email.trim() && !/^\S+@\S+\.\S+$/.test(sender.value.email.trim()));

        // the dialog panel is hidden while the screen is captured / an area is selected
        const panelOpen = computed(() => visible.value && step.value !== 'capturing' && step.value !== 'selecting');

        const panel = useTemplateRef<HTMLElement>('panel');
        useDialog(panel, () => panelOpen.value && !preview.value, close);

        // every way of closing (Odustani, Escape, the quick actions button) starts over next time
        watch(visible, (open) => { if (!open) reset(); });

        function reset() {
            step.value = 'choosing';
            clearScreenshot();
            title.value = '';
            description.value = '';
            error.value = '';
            preview.value = null;
            clearCapture();
        }
    // #endregion

    // #region SCREENSHOT
        // dialog fade-out (blur-fade, 250 ms): the frame is grabbed after it, so the dialog is not in the screenshot
        const DIALOG_LEAVE_MS = 300;

        const captureOptions = computed(() => [
            ...(canCaptureScreen() ? [
                { key: 'area',   icon: 'tabler:crop',       title: t('reportBug.capture.area'),   text: t('reportBug.capture.areaText'),   run: captureArea },
                { key: 'screen', icon: 'tabler:screenshot', title: t('reportBug.capture.screen'), text: t('reportBug.capture.screenText'), run: captureFullScreen },
            ] : []),
            { key: 'file',       icon: 'tabler:upload',     title: t('reportBug.capture.file'),   text: t('reportBug.capture.fileText'),   run: uploadImage },
        ]);

        // the user picks a source; returns null (back to choosing) when cancelled or failed
        async function grabScreen() {
            error.value = '';
            step.value = 'capturing';
            try {
                const canvas = await captureScreen(wait(DIALOG_LEAVE_MS / 1000));
                if (!canvas) step.value = 'choosing';
                return canvas;
            } catch (err) {
                error.value = `Snimanje zaslona nije uspjelo${err instanceof Error && err.message ? `: ${err.message}` : '.'}`;
                step.value = 'choosing';
                return null;
            }
        }

        let shotToken = 0; // a newer image wins over a slower original still being encoded

        function clearScreenshot() {
            shotToken++;
            shot.value = null;
            compressing.value = false;
            if (originalUrl.value) URL.revokeObjectURL(originalUrl.value);
            originalUrl.value = '';
        }

        // encodes the image to send; a big image that had to be shrunk keeps its original for the comparison preview
        async function useScreenshot(canvas: HTMLCanvasElement) {
            clearScreenshot();
            const token = shotToken;
            step.value = 'form';
            compressing.value = true;
            const encoded = await encodeScreenshot(canvas);
            if (token !== shotToken) return;
            compressing.value = false;
            shot.value = encoded;
            if (!encoded.compressed) return;
            const url = await canvasToObjectUrl(canvas);
            if (token === shotToken) originalUrl.value = url;
            else URL.revokeObjectURL(url);
        }

        const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;
        const shotInfo = computed(() => {
            const s = shot.value;
            if (!s) return '';
            const sent = `${s.width}×${s.height}, ${kb(s.bytes)}`;
            return s.compressed
                ? t('reportBug.compressed', { source: `${s.sourceWidth}×${s.sourceHeight}`, sent, quality: Math.round(s.quality * 100) })
                : t('reportBug.sending', { sent });
        });

        async function captureFullScreen() {
            const canvas = await grabScreen();
            if (canvas) useScreenshot(canvas);
        }

        async function uploadImage() {
            error.value = '';
            const file = await pickImageFile();
            if (!file) return;
            try {
                await useScreenshot(await imageFileToCanvas(file));
            } catch {
                error.value = t('reportBug.notImage');
            }
        }

        function continueWithoutImage() {
            clearScreenshot();
            error.value = '';
            step.value = 'form';
        }
    // #endregion

    // #region AREA SELECTION
        // the captured screen stays a canvas (cropped directly); the overlay shows it through an object URL
        let captured: HTMLCanvasElement | null = null;
        const capturedUrl = ref('');
        const overlay = useTemplateRef<HTMLElement>('overlay');
        const drag = reactive({ active: false, x0: 0, y0: 0, x1: 0, y1: 0 });

        const selection = computed(() => ({
            x: Math.min(drag.x0, drag.x1),
            y: Math.min(drag.y0, drag.y1),
            width: Math.abs(drag.x1 - drag.x0),
            height: Math.abs(drag.y1 - drag.y0),
        }));

        const selectionStyle = computed(() => ({
            left: `${selection.value.x}px`,
            top: `${selection.value.y}px`,
            width: `${selection.value.width}px`,
            height: `${selection.value.height}px`,
        }));

        function clearCapture() {
            if (capturedUrl.value) URL.revokeObjectURL(capturedUrl.value);
            capturedUrl.value = '';
            captured = null;
            drag.active = false;
        }

        async function captureArea() {
            const canvas = await grabScreen();
            if (!canvas) return;
            captured = canvas;
            capturedUrl.value = await canvasToObjectUrl(canvas);
            step.value = 'selecting';
            await nextTick();
            overlay.value?.focus();
        }

        function cancelSelection() {
            clearCapture();
            step.value = 'choosing';
        }

        // overlay (viewport) rect ⇒ captured canvas rect; the image is stretched over the whole overlay
        function finishSelection(rect?: { x: number; y: number; width: number; height: number }) {
            if (!captured || !overlay.value) return;
            const scaleX = captured.width / overlay.value.clientWidth;
            const scaleY = captured.height / overlay.value.clientHeight;
            const canvas = rect
                ? cropCanvas(captured, { x: rect.x * scaleX, y: rect.y * scaleY, width: rect.width * scaleX, height: rect.height * scaleY })
                : captured;
            void useScreenshot(canvas);
            clearCapture();
        }

        // pointer events: mouse, touch and pen; the capture keeps the drag alive outside the window
        function onPointerDown(event: PointerEvent) {
            if (event.button !== 0) return;
            (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
            Object.assign(drag, { active: true, x0: event.clientX, y0: event.clientY, x1: event.clientX, y1: event.clientY });
        }

        function onPointerMove(event: PointerEvent) {
            if (!drag.active) return;
            drag.x1 = event.clientX;
            drag.y1 = event.clientY;
        }

        function onPointerUp(event: PointerEvent) {
            if (!drag.active) return;
            onPointerMove(event);
            drag.active = false;
            // a click or a tiny drag is ignored: drag again, Enter takes everything, Escape cancels
            if (selection.value.width >= 5 && selection.value.height >= 5) finishSelection(selection.value);
        }

        // Enter: the whole image, Escape: back to choosing
        useEventListener('keydown', (event: KeyboardEvent) => {
            if (step.value !== 'selecting') return;
            if (event.key === 'Escape') { event.preventDefault(); cancelSelection(); }
            else if (event.key === 'Enter') { event.preventDefault(); finishSelection(); }
        });

        onBeforeUnmount(() => { clearCapture(); clearScreenshot(); });
    // #endregion

    // #region PREVIEW & SEND
        const canPreview = computed(() => !!title.value.trim() && !emailInvalid.value && !compressing.value);

        // version, theme, window and language: what usually matters for reproducing a UI bug
        // the e-mail goes to the developers: its template and these values stay in English, whatever the UI language
        const appContext = () => [
            `v${APP_VERSION}`,
            `theme: ${themeStore.selectedTheme.name} (${themeStore.isDarkMode ? 'dark' : 'light'})`,
            `window: ${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio}x`,
            `language: ${appLocale()} (browser ${navigator.language})`,
        ].join(' · ');

        function openPreview() {
            if (!canPreview.value) return;
            error.value = '';
            preview.value = {
                app_name: BUG_REPORT_APP_NAME,
                bug_title: title.value.trim(),
                bug_description: description.value.trim() || 'No description provided.',
                name: sender.value.name.trim() || 'Anonymous',
                email: sender.value.email.trim(),
                screenshot: screenshot.value,
                page_url: window.location.href,
                user_agent: navigator.userAgent,
                app_context: appContext(),
            };
            step.value = 'preview';
        }

        function closePreview() {
            preview.value = null;
            step.value = 'form';
        }

        async function send() {
            if (!preview.value || !canSend) return;
            step.value = 'sending';
            try {
                await sendBugReport(preview.value, emailConfig);
                close();
                pushPopup({ type: 'success', message: t('reportBug.sent') });
            } catch (err) {
                const reason = (err as { text?: string })?.text || (err instanceof Error ? err.message : '');
                error.value = reason ? t('reportBug.failedReason', { reason }) : t('reportBug.failed');
                closePreview();
            }
        }
    // #endregion
</script>

<template>
    <!-- AREA SELECTION OVERLAY -->
    <Teleport to="body">
        <div v-if="visible && step === 'selecting'" ref="overlay" tabindex="-1" role="application"
            :aria-label="$t('reportBug.areaLabel')"
            class="fixed inset-0 z-9999 cursor-crosshair select-none touch-none outline-none bg-size-[100%_100%]"
            :style="{ backgroundImage: `url(${capturedUrl})` }"
            @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="drag.active = false">

            <!-- tint; while dragging the selection's shadow tints everything except the selected area -->
            <div v-if="!drag.active" class="absolute inset-0 bg-black/40 pointer-events-none"/>

            <div v-if="!drag.active" aria-hidden="true"
                class="absolute top-4 left-1/2 -translate-x-1/2 bg-black/70 text-white text-sm px-4 py-2 rounded-md pointer-events-none">
                {{ $t('reportBug.areaHint') }} &nbsp;·&nbsp;
                <span class="opacity-60">{{ $t('reportBug.areaKeys') }}</span>
            </div>

            <div v-else class="absolute pointer-events-none outline-2 outline-white shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]"
                :style="selectionStyle"/>
        </div>
    </Teleport>

    <!-- DIALOG -->
    <Transition name="blur-fade">
        <div v-if="panelOpen" class="fixed inset-0 z-3000 flex-center p-4 backdrop-blur-xs bg-UI-bg-dark/15 dark:bg-UI-bg-light/5">

            <div ref="panel" role="dialog" aria-modal="true" aria-labelledby="report-bug-title" tabindex="-1"
                :inert="!!preview" class="w-full max-w-xl outline-none">
                <!-- the Block stays overflow-hidden (its glass layer covers only the visible box); the inner div scrolls -->
                <ContainersBlock class="flex-col w-full p-0! max-h-[calc(100dvh-2rem)] bg-UI-bg-light/75 dark:bg-UI-bg-dark/75">
                <div class="flex flex-col gap-4 p-6 min-h-0 overflow-y-auto">

                    <!-- HEADER -->
                    <div class="flex items-center gap-2">
                        <Icon name="tabler:bug" aria-hidden="true"
                            class="text-2xl text-UI-error-light dark:text-UI-error-dark"/>
                        <h2 id="report-bug-title" class="font-bold">{{ $t('reportBug.title') }}</h2>
                    </div>

                    <!-- STEP: CHOOSING -->
                    <div v-if="step === 'choosing'" class="flex flex-col gap-3">
                        <p class="text-sm opacity-60">{{ $t('reportBug.choose') }}</p>

                        <div class="flex gap-3">
                            <button v-for="option in captureOptions" :key="option.key" type="button" @click="option.run"
                                class="flex-1 flex flex-col items-center gap-2 p-4 rounded-lg cursor-pointer transition-300
                                    border border-UI-bg-dark/15 dark:border-UI-bg-light/15
                                    hover:border-UI-primary-light dark:hover:border-UI-primary-dark
                                    hover:bg-UI-primary-light/5 dark:hover:bg-UI-primary-dark/5
                                    focus-visible:outline-2 focus-visible:outline-UI-primary-light dark:focus-visible:outline-UI-primary-dark">
                                <Icon :name="option.icon" aria-hidden="true" class="text-2xl text-UI-primary-light dark:text-UI-primary-dark"/>
                                <span class="text-sm font-medium">{{ option.title }}</span>
                                <span class="text-xs opacity-60 text-center">{{ option.text }}</span>
                            </button>
                        </div>

                        <p v-if="error" role="alert" class="text-xs text-UI-error-light dark:text-UI-error-dark">{{ error }}</p>

                        <div class="flex justify-between gap-3">
                            <ButtonsButton slim outline color="error" @click="close">{{ $t('common.cancel') }}</ButtonsButton>
                            <ButtonsButton slim outline color="neutral" @click="continueWithoutImage">{{ $t('reportBug.withoutImage') }}</ButtonsButton>
                        </div>
                    </div>

                    <!-- STEP: FORM (stays under the preview) -->
                    <form v-else class="flex flex-col gap-2" novalidate @submit.prevent="openPreview">

                        <div class="flex flex-col gap-1.5">
                            <div class="flex items-center justify-between gap-3">
                                <span class="text-sm">{{ $t('reportBug.image') }}</span>
                                <div class="flex gap-3 text-xs">
                                    <button v-if="screenshot" type="button" class="cursor-pointer hover:underline opacity-70"
                                        @click="clearScreenshot">{{ $t('reportBug.removeImage') }}</button>
                                    <button type="button" class="cursor-pointer hover:underline text-UI-primary-light dark:text-UI-primary-dark"
                                        @click="step = 'choosing'">{{ screenshot ? $t('reportBug.retake') : $t('reportBug.addImage') }}</button>
                                </div>
                            </div>
                            <!-- inline zoom (wheel / double-click, drag to pan): the fullscreen lightbox would open under the dialog.
                                A compressed image is shown next to its original (slider: original left, sent right). -->
                            <template v-if="shot">
                                <ContainersImagePreview :image="originalUrl || shot.url" :compare="originalUrl ? shot.url : ''"
                                    :compare-labels="[$t('reportBug.original'), $t('reportBug.sentLabel')]" :alt="$t('reportBug.screenshotAlt')"
                                    aspect="16/9" zoomable zoom-controls class="w-full"/>
                                <p class="text-xs opacity-60">{{ shotInfo }}</p>
                            </template>
                            <div v-else-if="compressing" role="status"
                                class="flex-center gap-2 w-full aspect-video rounded-md input-bg input-ring text-xs opacity-70 motion-safe:animate-pulse">
                                <Icon name="tabler:loader-2" aria-hidden="true" class="text-lg animate-spin"/> {{ $t('reportBug.compressing') }}
                            </div>
                            <p v-else class="text-xs opacity-60">{{ $t('reportBug.noImage') }}</p>
                        </div>

                        <InputsText slim :label="$t('reportBug.fieldTitle')" required name="bug-title" :maxlength="120" v-model="title"/>
                        <InputsTextArea slim :label="$t('reportBug.fieldDescription')" name="bug-description" :height="96" :maxlength="1500" v-model="description"
                            :placeholder="$t('reportBug.descriptionPlaceholder')"/>

                        <div class="flex gap-3">
                            <InputsText slim :label="$t('reportBug.fieldName')" name="bug-sender-name" autocomplete="name" class="flex-1" v-model="sender.name"/>
                            <InputsText slim :label="$t('reportBug.fieldEmail')" name="bug-sender-email" type="email" autocomplete="email" class="flex-1"
                                v-model="sender.email"/>
                        </div>

                        <p v-if="error" role="alert" class="text-xs text-UI-error-light dark:text-UI-error-dark">{{ error }}</p>

                        <div class="flex justify-between gap-3 pt-1">
                            <ButtonsButton slim outline color="error" @click="close">{{ $t('common.cancel') }}</ButtonsButton>
                            <ButtonsButton slim type="submit" :disabled="!canPreview">{{ $t('reportBug.review') }}</ButtonsButton>
                        </div>
                    </form>

                </div>
                </ContainersBlock>
            </div>
        </div>
    </Transition>

    <AppReportBugPreview :params="preview" :can-send="canSend" :sending="step === 'sending'" @back="closePreview" @send="send"/>
</template>
