// Theme effects: one animated canvas behind the page (AppBackground), a different effect per theme, drawn differently in
// light and dark mode. This file is the shared runner: canvas size, a frame loop capped to the effect's fps, a pause while
// the page has no focus, reduced motion and clean up. The effects themselves live next to it, the theme ⇒ effect map is in index.ts.
//
// Rules for an effect: draw on a transparent canvas (no opaque fills; trails fade with fxFade), keep the per-frame
// work small (pre-render sprites once, scale particle counts with the screen area) and move by dt, not per frame.

export interface EffectEnv {
    ctx: CanvasRenderingContext2D;
    width: number;      // canvas size in css px (drawn 1:1, these are background decorations)
    height: number;
    dark: boolean;      // dark mode: each effect picks its own colours per mode
    colors: RootColor[];   // the selected theme's colours for this mode (read them with fxColor)
}

export interface EffectInstance {
    frame(env: EffectEnv, dt: number, time: number): void;   // dt and time in seconds
    resize?(env: EffectEnv): void;   // the canvas was resized (and cleared); without it the effect is created again
}

export interface ThemeEffect {
    icon: string;                                   // shown in the settings (a tabler icon, written out in full for the icon scan)
    fps?: number;                                   // frame cap, default 30
    opacity: { light: number; dark: number };       // canvas opacity per mode (0–1)
    create(env: EffectEnv): EffectInstance;
}

// #region HELPERS

    export const fxRand = (min: number, max: number) => min + Math.random() * (max - min);

    // particle count from the screen area: `perMpx` per million px, clamped
    export const fxCount = (env: EffectEnv, perMpx: number, min = 1, max = 400) =>
        Math.round(Math.min(max, Math.max(min, env.width * env.height / 1e6 * perMpx)));

    // fades what is already drawn by `amount` (0–1), keeping the canvas transparent: the trails
    export const fxFade = (ctx: CanvasRenderingContext2D, width: number, height: number, amount: number) => {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = `rgba(0, 0, 0, ${amount})`;
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';
    };

    // theme colour roles ⇒ the CSS property per mode (in dark mode the "-light" text is the one on the background)
    const COLOR_PROPS = {
        primary:   ['--color-UI-primary-light', '--color-UI-primary-dark'],
        secondary: ['--color-UI-secondary-light', '--color-UI-secondary-dark'],
        confirm:   ['--color-UI-confirm-light', '--color-UI-confirm-dark'],
        warning:   ['--color-UI-warning-light', '--color-UI-warning-dark'],
        error:     ['--color-UI-error-light', '--color-UI-error-dark'],
        bg:        ['--color-UI-bg-light', '--color-UI-bg-dark'],
        text:      ['--color-UI-text-dark', '--color-UI-text-light'],    // text on the background
        onPrimary: ['--color-UI-text-light', '--color-UI-text-dark'],    // text on the primary colour
    } as const;
    export type EffectColorRole = keyof typeof COLOR_PROPS;

    let colorParser: CanvasRenderingContext2D | null = null;

    // a theme colour as 'r, g, b' (for `rgba(${rgb}, alpha)`); any CSS colour the theme holds is accepted
    export const fxColor = (env: EffectEnv, role: EffectColorRole, fallback = '128, 128, 128') => {
        const property = COLOR_PROPS[role][env.dark ? 1 : 0];
        const value = env.colors.find((color) => color.property === property)?.value;
        if (!value) return fallback;
        colorParser ??= document.createElement('canvas').getContext('2d')!;
        colorParser.fillStyle = '#000';
        colorParser.fillStyle = value;   // the canvas normalises it to #rrggbb or rgba(r, g, b, a)
        const parsed = colorParser.fillStyle;
        if (parsed.startsWith('#')) return [1, 3, 5].map((i) => parseInt(parsed.slice(i, i + 2), 16)).join(', ');
        return parsed.match(/[\d.]+/g)?.slice(0, 3).join(', ') ?? fallback;
    };

    // mixes two 'r, g, b' colours: t = 0 ⇒ a, 1 ⇒ b
    export const fxMix = (a: string, b: string, t: number) => {
        const [from, to] = [a, b].map((rgb) => rgb.split(',').map(Number));
        return from!.map((value, i) => Math.round(value + ((to![i] ?? value) - value) * t)).join(', ');
    };

    const spriteCache = new Map<string, HTMLCanvasElement>();

    // a sprite drawn once and reused (cached by key)
    export const fxSprite = (key: string, width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) => {
        let sprite = spriteCache.get(key);
        if (!sprite) {
            sprite = document.createElement('canvas');
            sprite.width = width;
            sprite.height = height;
            draw(sprite.getContext('2d')!);
            spriteCache.set(key, sprite);
        }
        return sprite;
    };

    // soft round glow, `rgb` as 'r, g, b'; drawn centred at (x, y) with drawImage(sprite, x - r, y - r)
    export const fxGlow = (rgb: string, radius: number) => fxSprite(`glow:${rgb}:${radius}`, radius * 2, radius * 2, (g) => {
        const gradient = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
        gradient.addColorStop(0, `rgba(${rgb}, 1)`);
        gradient.addColorStop(0.25, `rgba(${rgb}, 0.6)`);
        gradient.addColorStop(1, `rgba(${rgb}, 0)`);
        g.fillStyle = gradient;
        g.fillRect(0, 0, radius * 2, radius * 2);
    });

    // tiles of random grain in one colour (TV static, film grain); pick one per frame and repeat it over the canvas
    export const fxNoiseTiles = (rgb: string, count = 4, size = 192) => Array.from({ length: count }, (_, index) =>
        fxSprite(`noise:${rgb}:${size}:${index}`, size, size, (g) => {
            const [r, gr, b] = rgb.split(',').map(Number) as [number, number, number];
            const image = g.createImageData(size, size);
            for (let i = 0; i < image.data.length; i += 4) {
                image.data[i] = r; image.data[i + 1] = gr; image.data[i + 2] = b;
                image.data[i + 3] = Math.random() ** 3 * 255;
            }
            g.putImageData(image, 0, 0);
        }));

// #endregion

// #region RUNNER

    let effect: ThemeEffect | null = null;
    let instance: EffectInstance | null = null;
    let env: EffectEnv | null = null;
    let frameId = 0;
    let lastFrame = 0;
    let startTime = 0;
    let still = false;   // reduced motion: one still frame, redrawn on resize
    let paused = false;  // the page has no focus: the last frame stays, so a visible page in the background costs nothing
    let pausedAt = 0;

    // reduced motion, or started / resized without focus: let the effect run for a few seconds off screen and keep that frame
    const drawStill = () => {
        if (!env || !instance || !effect) return;
        const fps = effect.fps ?? 30;
        for (let i = 1; i <= fps * 3; i++) instance.frame(env, 1 / fps, i / fps);
    };

    const resize = () => {
        if (!env || !effect) return;
        env.width = env.ctx.canvas.width = window.innerWidth;
        env.height = env.ctx.canvas.height = window.innerHeight;
        if (instance?.resize) instance.resize(env);
        else instance = effect.create(env);
        if (still || paused) drawStill();
    };

    const loop = (time: number) => {
        // checked here and not on blur: focus moving into an iframe of the page blurs the window, but the page still has it
        if (!document.hasFocus()) {
            paused = true;
            pausedAt = performance.now();
            return;
        }
        frameId = requestAnimationFrame(loop);
        if (!env || !instance || !effect) return;
        if (time - lastFrame < 1000 / (effect.fps ?? 30) - 1) return;
        // after a hidden tab, continue from where it was instead of jumping
        const dt = lastFrame ? Math.min((time - lastFrame) / 1000, 0.1) : 0;
        lastFrame = time;
        // the rAF timestamp is when the frame started, which can be a moment before startTime (performance.now()):
        // never pass a negative time
        instance.frame(env, dt, Math.max(0, time - startTime) / 1000);
    };

    // continues after a pause from where the effect was
    const resume = () => {
        if (!paused) return;
        paused = false;
        startTime += performance.now() - pausedAt;
        lastFrame = 0;
        frameId = requestAnimationFrame(loop);
    };

    // starts `next` on the canvas, replacing whatever ran before (the canvas is cleared)
    export function startEffect(canvas: HTMLCanvasElement, next: ThemeEffect, dark: boolean, colors: RootColor[] = []) {
        stopEffect();
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        effect = next;
        env = { ctx, width: 0, height: 0, dark, colors };
        instance = null;
        still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        paused = !still && !document.hasFocus();
        resize();
        window.addEventListener('resize', resize);
        if (still) return;
        lastFrame = 0;
        startTime = pausedAt = performance.now();
        window.addEventListener('focus', resume);
        if (!paused) frameId = requestAnimationFrame(loop);
    }

    // stops the effect; the last frame stays on the canvas, so it can fade out with the canvas
    export function stopEffect() {
        cancelAnimationFrame(frameId);
        frameId = 0;
        paused = false;
        window.removeEventListener('resize', resize);
        window.removeEventListener('focus', resume);
        effect = instance = env = null;
    }

// #endregion
