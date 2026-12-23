// Images embedded in Markdown as base64 data URLs (InputsMarkdownEditor): compression on insert, and short tokens in
// place of the long data in the code view, so the text stays readable there.

export interface ImageCompression {
    maxSide: number;   // the longer side is scaled down to this (px)
    maxBytes: number;  // largest allowed data URL length (characters = bytes)
    quality: number;   // starting WebP / JPEG quality (0-1), lowered step by step until the image fits
}

export const DEFAULT_IMAGE_COMPRESSION: ImageCompression = { maxSide: 1280, maxBytes: 200_000, quality: 0.85 };

export class ImageTooLargeError extends Error {
    constructor(public readonly bytes: number, public readonly maxBytes: number) {
        super(`image is ${bytes} bytes after compression, the limit is ${maxBytes}`);
    }
}

// base64 image data URLs (the only embedded data the editor writes)
const DATA_IMAGE = /data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+/gi;
const TOKEN_PREFIX = 'embedded:image-';
const TOKEN = /embedded:image-(\d+)/g;
const MIN_QUALITY = 0.4;

export interface MaskedImages {
    text: string;                 // the text with tokens in place of the data URLs
    images: Map<string, string>;  // token -> data URL
}

// Replaces every embedded image with a short token (the same image gets the same token)
export function maskEmbeddedImages(text: string, images: Map<string, string> = new Map()): MaskedImages {
    const byData = new Map([...images].map(([token, data]) => [data, token]));
    let next = Math.max(0, ...[...images.keys()].map((token) => Number(token.slice(TOKEN_PREFIX.length)))) + 1;

    const masked = text.replace(DATA_IMAGE, (data) => {
        const clean = data.replace(/\s+/g, '');
        let token = byData.get(clean);
        if (!token) {
            token = `${TOKEN_PREFIX}${next++}`;
            images.set(token, clean);
            byData.set(clean, token);
        }
        return token;
    });
    return { text: masked, images };
}

// Puts the data URLs back in place of their tokens; unknown tokens stay as typed
export function unmaskEmbeddedImages(text: string, images: Map<string, string>): string {
    return text.replace(TOKEN, (token) => images.get(token) ?? token);
}

// Loads an image file into an element (to draw it on a canvas)
function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
        image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('the file is not a readable image')); };
        image.src = url;
    });
}

// Scales the image down and encodes it as WebP (JPEG where WebP is missing), lowering the quality until it fits
export async function compressImageToDataUrl(file: File, options: ImageCompression = DEFAULT_IMAGE_COMPRESSION): Promise<string> {
    const image = await loadImage(file);
    const scale = Math.min(1, options.maxSide / Math.max(image.naturalWidth, image.naturalHeight, 1));

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas is not available');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let quality = options.quality;
    let data = '';
    for (; quality >= MIN_QUALITY; quality -= 0.1) {
        data = canvas.toDataURL('image/webp', quality);
        if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', quality); // no WebP encoder
        if (data.length <= options.maxBytes) return data;
    }
    throw new ImageTooLargeError(data.length, options.maxBytes);
}
