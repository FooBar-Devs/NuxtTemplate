// foobar: pixel dust like the theme's pixel pattern. Small pixel shapes (dots, blocks, crosses, pairs) drift upwards
// in three depths (far: small, slow, dim; near: bigger, faster), sway, and twinkle in steps rather than smoothly.
// Now and then one sparkles: it flashes into a bigger cross for a moment.
// Colours come from the selected theme: mostly the text colour, some primary and secondary.

// pixel shapes ('#' = filled)
const SHAPES = [
    ['#'],
    ['#'],                       // listed twice: single pixels are the most common
    ['##', '##'],
    ['##'],
    ['#.', '.#'],
    ['.#.', '###', '.#.'],
];
const SPARKLE = ['..#..', '..#..', '##.##', '..#..', '..#..'];

// three depths: pixel size, speed and opacity per mode
const LAYERS = [
    { px: 2, speed: 0.4, alpha: { dark: 0.4, light: 1 } },
    { px: 3, speed: 0.7, alpha: { dark: 0.1, light: 0.5 } },
    { px: 5, speed: 1, alpha: { dark: 0.05, light: 0.25 } },
];

const shapeSprite = (rows: string[], rgb: string, px: number) => fxSprite(`dust:${rows.join('|')}:${rgb}:${px}`, rows[0]!.length * px, rows.length * px, (g) => {
    g.fillStyle = `rgb(${rgb})`;
    rows.forEach((row, y) => [...row].forEach((cell, x) => cell === '#' && g.fillRect(x * px, y * px, px, px)));
});

export const pixelDustEffect: ThemeEffect = {
    icon: 'tabler:grid-dots',
    fps: 20,
    opacity: { dark: 0.5, light: 0.4 },
    create(env) {
        // weighted palette: the text colour most of the time, the accents now and then
        const text = fxColor(env, 'text', env.dark ? '224, 223, 221' : '48, 43, 42');
        const palette = [text, text, text, text, fxColor(env, 'primary', text), fxColor(env, 'secondary', text)];

        const motes = Array.from({ length: fxCount(env, 110, 25, 240) }, () => {
            const layer = LAYERS[Math.floor(Math.random() * LAYERS.length)]!;
            const rgb = palette[Math.floor(Math.random() * palette.length)]!;
            return {
                layer,
                alpha: env.dark ? layer.alpha.dark : layer.alpha.light,
                sprite: shapeSprite(SHAPES[Math.floor(Math.random() * SHAPES.length)]!, rgb, layer.px),
                sparkle: shapeSprite(SPARKLE, rgb, layer.px),
                x: fxRand(0, env.width), y: fxRand(0, env.height),
                speed: fxRand(6, 22) * layer.speed,     // px per second, upwards
                sway: fxRand(0, Math.PI * 2), swayAmount: fxRand(4, 16),
                twinkle: fxRand(0.5, 2),
                flash: 0,                               // seconds left of a sparkle
            };
        });

        return {
            frame({ ctx, width, height }, dt, time) {
                ctx.clearRect(0, 0, width, height);
                for (const mote of motes) {
                    mote.y -= mote.speed * dt;
                    if (mote.y < -20) { mote.y = height + 20; mote.x = fxRand(0, width); }

                    if (mote.flash > 0) mote.flash -= dt;
                    else if (Math.random() < 0.01 * dt) mote.flash = 0.4;   // each mote sparkles about once in 100 s

                    // snapped to its own pixel size: stays crisp
                    const { px } = mote.layer;
                    const x = Math.round((mote.x + Math.sin(time * 0.5 + mote.sway) * mote.swayAmount) / px) * px;
                    const y = Math.round(mote.y / px) * px;

                    if (mote.flash > 0) {
                        ctx.globalAlpha = mote.alpha;
                        ctx.drawImage(mote.sparkle, x - 2 * px, y - 2 * px);
                        continue;
                    }
                    // stepped twinkle: four brightness levels, like an old screen
                    const level = Math.ceil(Math.abs(Math.sin(time * mote.twinkle + mote.sway)) * 4) / 4;
                    ctx.globalAlpha = mote.alpha * Math.max(0.25, level);
                    ctx.drawImage(mote.sprite, x, y);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
};
