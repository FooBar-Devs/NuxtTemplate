// Helpers for image previews (ContainersImagePreview / ContainersImageLightbox)

export type ImageFit = 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';

export interface Rect { x: number; y: number; width: number; height: number }

// Safe CSS url(): quotes and escapes the source so quotes or parentheses in it can not break (or inject) CSS
export function cssUrl(src: string): string {
    return `url(${JSON.stringify(src)})`;
}

// Where an image of natural size (nw x nh) is drawn inside a box (w x h) for an object-fit value (centered)
export function displayedRect(w: number, h: number, nw: number, nh: number, fit: ImageFit = 'contain'): Rect {
    if (!nw || !nh || !w || !h) return { x: 0, y: 0, width: w, height: h };

    let width = w, height = h;
    const scaleContain = Math.min(w / nw, h / nh);
    const scaleCover = Math.max(w / nw, h / nh);

    if (fit === 'contain') { width = nw * scaleContain; height = nh * scaleContain; }
    else if (fit === 'cover') { width = nw * scaleCover; height = nh * scaleCover; }
    else if (fit === 'none') { width = nw; height = nh; }
    else if (fit === 'scale-down') { const s = Math.min(1, scaleContain); width = nw * s; height = nh * s; }

    return { x: (w - width) / 2, y: (h - height) / 2, width, height };
}

// File name of an image source ("data URL" / "blob" for inline sources)
export function imageNameFromSrc(src: string): string {
    if (!src) return '';
    if (src.startsWith('data:')) return 'data URL';
    if (src.startsWith('blob:')) return 'blob';
    try {
        const path = new URL(src, window.location.href).pathname;
        return decodeURIComponent(path.split('/').filter(Boolean).pop() ?? src);
    } catch {
        return src.split('/').pop() ?? src;
    }
}

// Image format from a data URL mime type or the file extension (upper case, e.g. PNG)
export function imageFormatFromSrc(src: string): string {
    if (!src) return '';
    const mime = src.match(/^data:image\/([\w.+-]+)[;,]/i);
    if (mime?.[1]) return mime[1].replace('svg+xml', 'svg').toUpperCase();
    const ext = imageNameFromSrc(src).match(/\.([a-z0-9]+)$/i);
    return ext?.[1] ? ext[1].toUpperCase() : '';
}

// Copies an image to the clipboard (as PNG, converting other formats through a canvas)
export async function copyImageToClipboard(src: string): Promise<void> {
    const blob = await (await fetch(src)).blob();
    let png = blob;

    if (blob.type !== 'image/png') {
        const bitmap = await createImageBitmap(blob);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        png = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => b ? resolve(b) : reject(new Error('Canvas conversion failed')), 'image/png'));
    }

    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

// Checkerboard (shows transparency). Squares use the current text colour, so it adapts to light and dark mode.
export const CHECKERBOARD_IMAGE = 'repeating-conic-gradient(color-mix(in srgb, currentColor 14%, transparent) 0 25%, transparent 0 50%)';
// as a `background` shorthand layer (image + position / size)
export const CHECKERBOARD = `${CHECKERBOARD_IMAGE} 0 0 / 16px 16px`;
