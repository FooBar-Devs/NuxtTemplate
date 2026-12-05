// Screenshot compression worker (see encodeScreenshot in utils/reportBug.ts).
// Lanczos3 resize + MozJPEG (jSquash, the Squoosh codecs as WASM): MozJPEG's trellis quantisation and optimised
// Huffman tables give clearly smaller JPEGs than the browser's encoder at the same quality, so the byte budget
// buys a bigger, sharper image. Runs off the main thread: the dialog stays responsive while it searches.
import encodeJpeg from '@jsquash/jpeg/encode';
import resize from '@jsquash/resize';

export type ScreenshotJob = {
    image: ImageData;       // transferred, not copied
    maxBytes: number;
    maxWidth: number;
    minQuality: number;     // 0-100
    maxQuality: number;
};

export type ScreenshotResult =
    | { ok: true; jpeg: ArrayBuffer; width: number; height: number; quality: number }
    | { ok: false; error: string };

async function scaled(image: ImageData, scale: number) {
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    if (width === image.width && height === image.height) return image;
    return resize(image, { width, height, method: 'lanczos3', fitMethod: 'stretch', premultiply: true, linearRGB: true });
}

const encode = (image: ImageData, quality: number) => encodeJpeg(image, { quality: Math.round(quality) });

// Shrinks until the lowest quality fits (the size grows with the area, so one step usually does it),
// then binary-searches the best quality that fits: about 7 encodes.
async function compress({ image: source, maxBytes, maxWidth, minQuality, maxQuality }: ScreenshotJob) {
    let image = source.width > maxWidth ? await scaled(source, maxWidth / source.width) : source;

    let best = await encode(image, minQuality);
    let bestQuality = minQuality;
    while (best.byteLength > maxBytes && image.width > 64) {
        image = await scaled(image, Math.min(0.9, Math.sqrt(maxBytes / best.byteLength) * 0.95));
        best = await encode(image, minQuality);
    }

    let low = minQuality, high = maxQuality;
    while (high - low > 2) {
        const quality = Math.round((low + high) / 2);
        const jpeg = await encode(image, quality);
        if (jpeg.byteLength <= maxBytes) { best = jpeg; bestQuality = quality; low = quality; }
        else high = quality;
    }

    return { jpeg: best, width: image.width, height: image.height, quality: bestQuality };
}

self.onmessage = async (event: MessageEvent<ScreenshotJob>) => {
    try {
        const result = await compress(event.data);
        self.postMessage({ ok: true, ...result } satisfies ScreenshotResult, { transfer: [result.jpeg] });
    } catch (error) {
        self.postMessage({ ok: false, error: error instanceof Error ? error.message : String(error) } satisfies ScreenshotResult);
    }
};
