// inabakumori: the view from a night train window, in the line-art look of the producer's videos. A city drawn in
// thin outlines (two depths, a few lit windows) and power poles with sagging wires pass by at different speeds.
// Every few seconds the train "lags": it eases almost to a stop, then glides faster to catch up while ghost copies
// fade in behind the moving parts, like the echoes in the videos, and fade out again as it settles.
// Cheap per frame: the skylines and the poles with their wires are pre-rendered strips, a frame is a few drawImage calls.
// Colours come from the selected theme: outlines in the text colour, lit windows and ghosts in the primary colour.
// The front city is filled with the background colour, so the far city does not show through it.

// small seeded random (mulberry32): the same seed draws the same city, filled for the layer and as outlines for its ghosts
const seededRandom = (seed: number) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type SkylineOptions = {
    width: number; height: number; scale: number; seed: number;
    line: string; lit: string;   // 'r, g, b'
    alpha: number;               // baked into the lines and windows (the fill stays opaque)
    fill?: string;               // 'r, g, b': buildings filled with it, hiding what is behind
};

// one seamless strip of outlined buildings (drawn once per run, scrolled with drawImage)
const skylineStrip = ({ width, height, scale, seed, line, lit, alpha, fill }: SkylineOptions) => {
    const strip = document.createElement('canvas');
    strip.width = width;
    strip.height = height;
    const g = strip.getContext('2d')!;
    const random = seededRandom(seed);
    const range = (min: number, max: number) => min + random() * (max - min);
    g.lineWidth = 1.5;
    g.strokeStyle = `rgba(${line}, ${alpha})`;

    // a rectangle: filled (if the city is filled) and outlined
    const box = (x: number, y: number, w: number, h: number) => {
        if (fill) { g.fillStyle = `rgb(${fill})`; g.fillRect(x, y, w + 1, h + 1); }
        g.strokeRect(x + 0.5, y + 0.5, w, h);
    };

    const building = (x: number, w: number, h: number, details: number[]) => {
        const top = height - h;
        // rooftop details first, so the building covers their bottom edge: a water tank, an antenna or a step
        const [roof = 0, ...windows] = details;
        if (roof < 0.25) box(x + w * 0.2, top - 10 * scale, w * 0.25, 10 * scale);
        else if (roof < 0.45) { g.beginPath(); g.moveTo(x + w * 0.7, top); g.lineTo(x + w * 0.7, top - 22 * scale); g.stroke(); }
        else if (roof < 0.6) box(x + w * 0.15, top - 6 * scale, w * 0.7, 6 * scale);
        box(x, top, w, h + 2);
        // windows in rows, a few of them lit
        const size = 5 * scale, gap = 9 * scale;
        let index = 0;
        for (let wy = top + gap; wy < height - gap; wy += gap) {
            for (let wx = x + gap * 0.7; wx < x + w - size - 2; wx += gap) {
                const r = windows[index++ % windows.length]!;
                if (r < 0.12) { g.fillStyle = `rgba(${lit}, ${0.9 * alpha})`; g.fillRect(wx, wy, size, size); }
                else if (r < 0.56) g.strokeRect(wx + 0.5, wy + 0.5, size, size);
            }
        }
    };

    // buildings across the strip; the one crossing the end is drawn again at the start, so the strip tiles
    let x = 0;
    while (x < width) {
        const w = range(40, 110) * scale;
        const h = range(0.3, 1) * height * 0.9;
        const details = Array.from({ length: 64 }, random);   // the same details for both copies
        building(x, w, h, details);
        if (x + w > width) building(x - width, w, h, details);
        x += w + range(0, 14) * scale;
    }
    return strip;
};

// one period of the power line: a pole with a cross arm and the two wires sagging to the next pole
const poleStrip = (gap: number, height: number, color: string) => {
    const strip = document.createElement('canvas');
    strip.width = Math.ceil(gap);
    strip.height = height;
    const g = strip.getContext('2d')!;
    const top = height * 0.18, arm = top + 14, x = 20;
    g.strokeStyle = `rgb(${color})`;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, height); g.lineTo(x, top);
    g.moveTo(x - 18, arm); g.lineTo(x + 18, arm);
    g.stroke();
    // wires from the previous pole and to the next one; each is clipped by the strip, so the tiles join seamlessly
    g.lineWidth = 1;
    g.beginPath();
    for (const start of [x - gap, x]) {
        for (const end of [-18, 18]) {
            g.moveTo(start + end, arm);
            g.quadraticCurveTo(start + end + gap / 2, arm + gap * 0.12, start + end + gap, arm);
        }
    }
    g.stroke();
    return strip;
};

export const lagtrainEffect: ThemeEffect = {
    icon: 'tabler:train',
    fps: 30,
    opacity: { dark: 0.28, light: 0.2 },
    create(env) {
        const line = fxColor(env, 'text', env.dark ? '216, 217, 218' : '40, 40, 30');
        const accent = fxColor(env, 'primary', '185, 157, 90');

        const bg = fxColor(env, 'bg', env.dark ? '18, 19, 12' : '249, 246, 241');

        // two skyline depths along the bottom (the front one filled), and the power line in front
        // (also in the accent colour, for its ghosts). The opacity is baked into the strips: they are drawn at full alpha.
        // Opacity per mode: [dark, light]
        const byMode = ([dark, light]: [number, number]) => env.dark ? dark : light;
        const far = { width: Math.max(1600, env.width * 1.5), height: Math.round(env.height * 0.5), scale: 0.75, seed: Math.random() * 1e9 };
        const near = { width: Math.max(1800, env.width * 1.6), height: Math.round(env.height * 0.3), scale: 1, seed: Math.random() * 1e9 };
        const layers = [
            { strip: skylineStrip({ ...far, line, lit: accent, alpha: byMode([0.1, 0.5]) }), speed: 6, offset: 0 },
            { strip: skylineStrip({ ...near, line, lit: accent, alpha: byMode([0.2, 0.5]), fill: bg }), speed: 15, offset: 0 },
        ];
        const nearGhost = skylineStrip({ ...near, line: accent, lit: accent, alpha: 1 });   // outlines only
        const poleGap = Math.max(380, env.width * 0.45);
        const poles = poleStrip(poleGap, env.height, line);
        const poleGhost = poleStrip(poleGap, env.height, accent);
        const POLE_SPEED = 90;
        let poleOffset = fxRand(0, poleGap);

        // lag: cruise ⇒ slow (almost stopped) ⇒ catch up (faster) ⇒ cruise; the speed eases towards the target
        const TARGET = { cruise: 1, slow: 0.1, catch: 2.2 } as const;
        let state: keyof typeof TARGET = 'cruise';
        let timer = fxRand(5, 9);
        let speed = 1;

        // a scrolling strip tiled across the width (sub-pixel: smooth at slow speeds)
        const drawStrip = (ctx: CanvasRenderingContext2D, strip: HTMLCanvasElement, offset: number, width: number, y: number) => {
            for (let x = -(offset % strip.width); x < width; x += strip.width) ctx.drawImage(strip, x, y);
        };

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);

                timer -= dt;
                if (timer <= 0) {
                    if (state === 'cruise') { state = 'slow'; timer = fxRand(0.8, 1.4); }
                    else if (state === 'slow') { state = 'catch'; timer = fxRand(1, 1.6); }
                    else { state = 'cruise'; timer = fxRand(6, 12); }
                }
                speed += (TARGET[state] - speed) * Math.min(1, dt * 2.5);

                for (const layer of layers) layer.offset += layer.speed * speed * dt;
                poleOffset += POLE_SPEED * speed * dt;

                for (const layer of layers) drawStrip(ctx, layer.strip, layer.offset, width, height - layer.strip.height);

                // ghosts fade in with the extra speed while catching up (none while cruising); on top of the filled city,
                // as outlines only
                const echo = Math.max(0, Math.min(1, speed - 1));
                if (echo > 0.02) {
                    for (let ghost = 3; ghost >= 1; ghost--) {
                        ctx.globalAlpha = echo * 0.3 / ghost;
                        const shift = ghost * 14;
                        drawStrip(ctx, nearGhost, layers[1]!.offset - shift * 0.3, width, height - nearGhost.height);
                        drawStrip(ctx, poleGhost, poleOffset - shift, width, 0);
                    }
                    ctx.globalAlpha = 1;
                }

                drawStrip(ctx, poles, poleOffset, width, 0);
            },
        };
    },
};
