<script setup lang="ts">
    const reportBug = useReportBug();
    const config = useRuntimeConfig().public;
    const configured = isEmailJsConfigured({ serviceId: config.emailjsServiceId, templateId: config.emailjsTemplateId, publicKey: config.emailjsPublicKey });

    // #region API TABLES

        const documentedComposable = [
            { method: 'useReportBug', description: 'Shared open state of the one bug report dialog (AppReportBugDialog in app.vue).', parameters: [], returns: '{ visible, open, close, toggle }' },
        ];

        const documentedUtils = [
            { method: 'captureScreen', description: 'Asks for a screen / window / tab and grabs one frame. null when cancelled.', parameters: [
                { name: 'beforeGrab', type: 'Promise<unknown>', description: 'Awaited after the user picked a source (e.g. until the dialog faded out).', required: false, default: 'undefined' },
            ], returns: 'Promise<HTMLCanvasElement | null>' },
            { method: 'canCaptureScreen', description: 'getDisplayMedia is available (missing on most mobile browsers).', parameters: [], returns: 'boolean' },
            { method: 'pickImageFile / imageFileToCanvas', description: 'Lets the user choose an image and draws it on a canvas.', parameters: [], returns: 'Promise<File | null> / Promise<HTMLCanvasElement>' },
            { method: 'cropCanvas', description: 'Cuts the selected area out of a capture.', parameters: [
                { name: 'source', type: 'HTMLCanvasElement', description: 'Captured frame.', required: true, default: '' },
                { name: 'rect', type: '{ x, y, width, height }', description: 'Area in canvas px.', required: true, default: '' },
            ], returns: 'HTMLCanvasElement' },
            { method: 'encodeScreenshot', description: 'Resizes and compresses to fit MAX_SCREENSHOT_BYTES (MozJPEG in a worker, canvas JPEG as fallback).', parameters: [
                { name: 'source', type: 'HTMLCanvasElement', description: 'Image to encode.', required: true, default: '' },
            ], returns: 'Promise<EncodedScreenshot>' },
            { method: 'renderBugReportEmail', description: 'The e-mail HTML for the preview: BUG_REPORT_EMAIL_TEMPLATE with escaped values.', parameters: [
                { name: 'params', type: 'BugReportParams', description: 'Report fields.', required: true, default: '' },
            ], returns: 'string' },
            { method: 'sendBugReport', description: 'Sends through EmailJS (the library is loaded on first use).', parameters: [
                { name: 'params', type: 'BugReportParams', description: 'Template parameters.', required: true, default: '' },
                { name: 'config', type: 'EmailJsConfig', description: '{ serviceId, templateId, publicKey } from runtimeConfig.public.', required: true, default: '' },
            ], returns: 'Promise<void>' },
        ];

        const documentedParams = [
            { property: 'bug_title / bug_description', description: 'What the user wrote (title required).', type: 'string', default: '', required: true },
            { property: 'name / email', description: 'Optional sender, remembered in localStorage (bug-report-sender).', type: 'string', default: "''", required: false },
            { property: 'screenshot', description: 'JPEG data URL (≤ 30 KB), or empty.', type: 'string', default: "''", required: false },
            { property: 'page_url / user_agent', description: 'Where and in which browser.', type: 'string', default: '', required: false },
            { property: 'app_name / app_context', description: "'FooBar UI'; version, theme and mode, window size and pixel ratio, language.", type: 'string', default: '', required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'flow', title: 'Flow' },
        { id: 'screenshot', title: 'Screenshot' },
        { id: 'emailjs', title: 'EmailJS Setup' },
        { id: 'opening', title: 'Opening It' },
        { id: 'composable', title: 'useReportBug' },
        { id: 'utils', title: 'Utilities' },
        { id: 'params', title: 'Template Parameters' },
    ];

    const code = {
        env: `# .env
NUXT_PUBLIC_EMAILJS_SERVICE_ID=service_xxxxxxx
NUXT_PUBLIC_EMAILJS_TEMPLATE_ID=template_xxxxxxx
NUXT_PUBLIC_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx`,
        opening: `const reportBug = useReportBug();
reportBug.open();                 // e.g. from an error page: "Prijavi grešku"
reportBug.visible.value;          // read-only`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Report Bug">
            <template #header>
                Users report a problem without leaving the app: <b>AppReportBugDialog</b> takes a screenshot (or an
                uploaded image), a title and a description, shows the e-mail before it is sent and sends it with
                <b>EmailJS</b>. Version, theme, window size and browser are attached automatically.
            </template>

            <DocsArticleSection id="flow" title="Flow">
                <template #description>Opened from the bug button in the quick actions.</template>
                <ol class="flex flex-col gap-1 text-xs list-decimal pl-4">
                    <li><b>Image</b>: capture an area (drag a rectangle over the page), the whole screen, upload an image, or continue without one.</li>
                    <li><b>Form</b>: title (required), description, and optional name and e-mail (remembered for the next report). The screenshot can be zoomed.</li>
                    <li><b>Preview</b>: the exact e-mail as the developer will receive it.</li>
                    <li><b>Send</b>: through EmailJS; a popup confirms or reports the error. Closing at any step starts over next time.</li>
                </ol>
                <ButtonsButton slim class="w-fit" @click="reportBug.open()">
                    <span class="flex-center gap-1"><Icon name="tabler:bug" aria-hidden="true"/> Open the bug report</span>
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="screenshot" title="Screenshot">
                <template #description>
                    The capture uses the browser's screen sharing (Chrome offers the current tab first). The dialog fades out
                    before the frame is grabbed, so it is not in the picture. To fit an e-mail the image is resized and
                    compressed to at most <b>30 KB</b> with MozJPEG in a web worker; when the loss is visible, the form
                    offers a comparison of the original and the sent image.
                </template>
            </DocsArticleSection>

            <DocsArticleSection id="emailjs" title="EmailJS Setup">
                <template #description>
                    Without configuration the dialog works up to the preview and <b>Pošalji</b> is disabled. Create an
                    EmailJS service and template (paste <b>BUG_REPORT_EMAIL_TEMPLATE</b> from utils/reportBug.ts as the
                    template's HTML), then set the three variables. Status here:
                    <b :class="configured ? 'text-TBD-confirm-light dark:text-TBD-confirm-dark' : 'text-TBD-warning-light dark:text-TBD-warning-dark'">{{ configured ? 'configured' : 'not configured' }}</b>.
                </template>
                <DocsCodeExample eyebrow="Config" title=".env" description="Public values (runtimeConfig.public): they ship to the browser." language="bash">{{ code.env }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="opening" title="Opening It">
                <template #description>One dialog for the whole app; open it from anywhere.</template>
                <DocsCodeExample eyebrow="Example" title="useReportBug" description="Shared open state." language="typescript">{{ code.opening }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="composable" title="useReportBug">
                <template #description>Auto-imported.</template>
                <DocsMethodsTable :rows="documentedComposable" title="Composable"/>
            </DocsArticleSection>

            <DocsArticleSection id="utils" title="Utilities">
                <template #description>Exported by utils/reportBug.ts (auto-imported), usable on their own.</template>
                <DocsMethodsTable :rows="documentedUtils" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="params" title="Template Parameters">
                <template #description><b>BugReportParams</b>: the <span v-pre>{{ variables }}</span> of the e-mail template.</template>
                <DocsPropsTable :rows="documentedParams" title="BugReportParams"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
