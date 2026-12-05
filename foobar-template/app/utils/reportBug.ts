// Bug report helpers: screen capture, screenshot encoding and the e-mail (EmailJS) template and sending.
// Used by AppReportBugDialog and AppReportBugPreview.
import type { ScreenshotJob, ScreenshotResult } from '~/workers/screenshot.worker';

// #region SCREEN CAPTURE

    // getDisplayMedia is missing on most mobile browsers: the dialog then offers only an uploaded image or no image
    export const canCaptureScreen = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia;

    // resolves once the video shows a real frame (requestVideoFrameCallback where supported)
    const firstFrame = (video: HTMLVideoElement) => new Promise<void>((resolve) => {
        if (typeof video.requestVideoFrameCallback === 'function') video.requestVideoFrameCallback(() => resolve());
        else setTimeout(resolve, 150);
    });

    // Asks the user for a screen / window / tab and grabs one frame of it.
    // Chrome offers this tab first (then the image matches the viewport 1:1); other browsers ignore those hints.
    // beforeGrab: waited for after the user picked a source, e.g. until the dialog has faded out of the page.
    // Returns null when the user cancels the picker; other errors are thrown.
    export async function captureScreen(beforeGrab?: Promise<unknown>): Promise<HTMLCanvasElement | null> {
        let stream: MediaStream;
        try {
            stream = await navigator.mediaDevices.getDisplayMedia({
                video: { displaySurface: 'browser' },
                audio: false,
                preferCurrentTab: true,
                selfBrowserSurface: 'include',
            } as DisplayMediaStreamOptions);
        } catch (error) {
            if (error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'AbortError')) return null;
            throw error;
        }

        // the tracks are always stopped, so the browser's "sharing" indicator never stays on
        try {
            const video = document.createElement('video');
            video.srcObject = stream;
            video.muted = true;
            video.playsInline = true;
            await video.play();
            await beforeGrab;
            await firstFrame(video);

            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')!.drawImage(video, 0, 0);
            return canvas;
        } finally {
            stream.getTracks().forEach((track) => track.stop());
        }
    }

    // image file ⇒ canvas (for "Učitaj sliku")
    export async function imageFileToCanvas(file: File): Promise<HTMLCanvasElement> {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
        bitmap.close();
        return canvas;
    }

    export const pickImageFile = () => new Promise<File | null>((resolve) => {
        const { open, onChange, onCancel } = useFileDialog({ accept: 'image/*', multiple: false });
        onChange((files) => resolve(files?.[0] ?? null));
        onCancel(() => resolve(null));
        open();
    });

    // part of the canvas ⇒ new canvas (rect in canvas pixels)
    export function cropCanvas(source: HTMLCanvasElement, rect: { x: number; y: number; width: number; height: number }) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(rect.width));
        canvas.height = Math.max(1, Math.round(rect.height));
        canvas.getContext('2d')!.drawImage(source,
            Math.round(rect.x), Math.round(rect.y), canvas.width, canvas.height,
            0, 0, canvas.width, canvas.height);
        return canvas;
    }

    // canvas ⇒ object URL (cheap to show as a background, unlike a multi-MB PNG data URL); revoke it when done
    export const canvasToObjectUrl = (canvas: HTMLCanvasElement) => new Promise<string>((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('toBlob failed')));
    });

// #endregion

// #region SCREENSHOT ENCODING

    // EmailJS allows 50 KB of template variables per e-mail; the screenshot gets 30 KB, the text the rest
    export const MAX_SCREENSHOT_BYTES = 30 * 1024;
    const MAX_SCREENSHOT_WIDTH = 1600;
    const MIN_QUALITY = 0.3;
    const MAX_QUALITY = 0.85;
    // below this JPEG quality the loss is visible, so the form offers a comparison with the original
    const VISIBLE_LOSS_QUALITY = 0.7;

    // the encoded screenshot and how much it had to give up to fit
    export type EncodedScreenshot = {
        url: string;            // JPEG data URL (what is sent)
        bytes: number;
        width: number;          // sent size
        height: number;
        quality: number;        // JPEG quality 0-1
        sourceWidth: number;    // captured size
        sourceHeight: number;
        compressed: boolean;    // shrunk or clearly lower quality: worth comparing with the original
        encoder: 'mozjpeg' | 'canvas';
    };

    type Encoded = Pick<EncodedScreenshot, 'url' | 'bytes' | 'width' | 'height' | 'quality'>;

    const dataUrlBytes = (url: string) => (url.length - url.indexOf(',') - 1) * 0.75;

    const blobToDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });

    // --- MozJPEG in a worker (preferred) ---

    // one worker for the app, created on first use; jobs run one after another
    let worker: Worker | null = null;
    let queue: Promise<unknown> = Promise.resolve();

    function runJob(job: ScreenshotJob) {
        worker ??= new Worker(new URL('../workers/screenshot.worker.ts', import.meta.url), { type: 'module' });
        const current = worker;
        const run = () => new Promise<Extract<ScreenshotResult, { ok: true }>>((resolve, reject) => {
            current.onmessage = (event: MessageEvent<ScreenshotResult>) =>
                event.data.ok ? resolve(event.data) : reject(new Error(event.data.error));
            current.onerror = (event) => { event.preventDefault(); reject(new Error(event.message || 'worker failed')); };
            current.postMessage(job, [job.image.data.buffer]);
        });
        const result = queue.then(run, run);
        queue = result.catch(() => {});
        return result;
    }

    async function encodeWithMozJpeg(source: HTMLCanvasElement): Promise<Encoded> {
        const image = source.getContext('2d')!.getImageData(0, 0, source.width, source.height);
        const result = await runJob({
            image,
            maxBytes: MAX_SCREENSHOT_BYTES,
            maxWidth: MAX_SCREENSHOT_WIDTH,
            minQuality: MIN_QUALITY * 100,
            maxQuality: MAX_QUALITY * 100,
        });
        return {
            url: await blobToDataUrl(new Blob([result.jpeg], { type: 'image/jpeg' })),
            bytes: result.jpeg.byteLength,
            width: result.width,
            height: result.height,
            quality: result.quality / 100,
        };
    }

    // --- browser canvas encoder (fallback: no workers / WASM) ---

    function scaleCanvas(source: HTMLCanvasElement, scale: number) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(source.width * scale));
        canvas.height = Math.max(1, Math.round(source.height * scale));
        const ctx = canvas.getContext('2d')!;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
        return canvas;
    }

    // same search as the worker: shrink until the lowest quality fits, then binary-search the quality
    function encodeWithCanvas(source: HTMLCanvasElement): Encoded {
        let canvas = source.width > MAX_SCREENSHOT_WIDTH ? scaleCanvas(source, MAX_SCREENSHOT_WIDTH / source.width) : source;

        let best = canvas.toDataURL('image/jpeg', MIN_QUALITY);
        let bestQuality = MIN_QUALITY;
        while (dataUrlBytes(best) > MAX_SCREENSHOT_BYTES && canvas.width > 64) {
            canvas = scaleCanvas(canvas, Math.min(0.9, Math.sqrt(MAX_SCREENSHOT_BYTES / dataUrlBytes(best)) * 0.95));
            best = canvas.toDataURL('image/jpeg', MIN_QUALITY);
        }

        let low = MIN_QUALITY, high = MAX_QUALITY;
        for (let step = 0; step < 5; step++) {
            const quality = (low + high) / 2;
            const url = canvas.toDataURL('image/jpeg', quality);
            if (dataUrlBytes(url) <= MAX_SCREENSHOT_BYTES) { best = url; bestQuality = quality; low = quality; }
            else high = quality;
        }
        return { url: best, bytes: Math.round(dataUrlBytes(best)), width: canvas.width, height: canvas.height, quality: bestQuality };
    }

    // Canvas ⇒ JPEG data URL of at most MAX_SCREENSHOT_BYTES, as big and sharp as fits.
    // MozJPEG + Lanczos3 in a worker; the browser's encoder when that is not available.
    export async function encodeScreenshot(source: HTMLCanvasElement): Promise<EncodedScreenshot> {
        let encoded: Encoded;
        let encoder: EncodedScreenshot['encoder'] = 'mozjpeg';
        try {
            encoded = await encodeWithMozJpeg(source);
        } catch (error) {
            console.warn('MozJPEG unavailable, using the canvas encoder:', error);
            encoded = encodeWithCanvas(source);
            encoder = 'canvas';
        }
        return {
            ...encoded,
            sourceWidth: source.width,
            sourceHeight: source.height,
            compressed: encoded.width !== source.width || encoded.quality < VISIBLE_LOSS_QUALITY,
            encoder,
        };
    }

// #region E-MAIL

    export const BUG_REPORT_APP_NAME = 'FooBar UI';

    // template variables (the {{names}} in BUG_REPORT_EMAIL_TEMPLATE)
    export type BugReportParams = {
        app_name: string;
        bug_title: string;
        bug_description: string;
        name: string;
        email: string;
        screenshot: string;     // JPEG data URL, may be empty
        page_url: string;
        user_agent: string;
        app_context: string;    // version, theme, window size, language
    };

    // Copy of the EmailJS template, used for the preview. Keep it in sync with the template in the EmailJS dashboard
    // (app_name and the Context block are new: paste this version there).
    // {{var}} is HTML-escaped, the same as in EmailJS.
    export const BUG_REPORT_EMAIL_TEMPLATE = `
<div style="font-family: system-ui, -apple-system, Arial, sans-serif; font-size: 14px; color: #1a1a1a; max-width: 620px; margin: 0 auto;"><!-- Header -->
<div style="background: #e53e3e; border-radius: 8px 8px 0 0; padding: 20px 24px;"><span style="font-size: 28px; vertical-align: middle;">🐛</span> <span style="color: #fff; font-size: 18px; font-weight: bold; vertical-align: middle; margin-left: 10px;">Bug Report</span> <span style="color: rgba(255,255,255,0.65); font-size: 12px; vertical-align: middle; margin-left: 8px;">&middot; {{app_name}}</span></div>
<!-- Body -->
<div style="border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; padding: 24px;"><!-- Title -->
<div style="margin-bottom: 20px;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 6px;">Title</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;">{{bug_title}}</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;">&nbsp;</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 6px;">SENDER</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;"><span style="font-size: 12pt;">{{name}}</span></div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;">&nbsp;</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 6px;">EMAIL</div>
<div style="font-size: 17px; font-weight: bold; color: #1a202c;"><span style="font-size: 10pt;">{{email}}</span></div>
</div>
</div>
</div>
<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 0 0 20px 0;"><!-- Description -->
<div style="margin-bottom: 20px;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 6px;">Description</div>
<div style="background: #f7fafc; border-left: 3px solid #e53e3e; border-radius: 4px; padding: 12px 14px; font-size: 14px; line-height: 1.6; color: #2d3748; white-space: pre-wrap;">{{bug_description}}</div>
</div>
<!-- Screenshot -->
<div style="margin-bottom: 20px;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 8px;">Screenshot</div>
<img style="max-width: 100%; border-radius: 6px; border: 1px solid #e2e8f0; display: block;" src="{{screenshot}}" alt="Bug screenshot"></div>
<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 0 0 20px 0;"><!-- Page URL -->
<div style="margin-bottom: 14px;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 3px;">Page URL</div>
<a style="color: #3182ce; font-size: 13px; word-break: break-all;" href="{{page_url}}">{{page_url}}</a></div>
<!-- Context -->
<div style="margin-bottom: 14px;">
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 3px;">Context</div>
<div style="font-size: 12px; color: #718096; font-family: monospace; word-break: break-all;">{{app_context}}</div>
</div>
<!-- User Agent -->
<div>
<div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #718096; margin-bottom: 3px;">User Agent</div>
<div style="font-size: 12px; color: #718096; font-family: monospace; word-break: break-all;">{{user_agent}}</div>
</div>
</div>
<!-- Footer -->
<div style="text-align: center; padding: 16px; font-size: 11px; color: #a0aec0;">Sent automatically via {{app_name}} bug reporter</div>
</div>`;

    const escapeHtml = (value: string) => value
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    // the e-mail as EmailJS would render it: {{var}} ⇒ escaped value, unknown variables ⇒ empty
    export const renderBugReportEmail = (params: BugReportParams) => BUG_REPORT_EMAIL_TEMPLATE
        .replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => escapeHtml(String(params[key as keyof BugReportParams] ?? '')));

    export type EmailJsConfig = { serviceId: string; templateId: string; publicKey: string };

    export const isEmailJsConfigured = (config: EmailJsConfig) => !!(config.serviceId && config.templateId && config.publicKey);

    // EmailJS is loaded only when a report is actually sent (keeps it out of the main bundle)
    export async function sendBugReport(params: BugReportParams, config: EmailJsConfig) {
        const { default: emailjs } = await import('@emailjs/browser');
        await emailjs.send(config.serviceId, config.templateId, params, { publicKey: config.publicKey });
    }

// #endregion
