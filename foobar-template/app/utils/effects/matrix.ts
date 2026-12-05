// Matrix: columns of falling glyphs with fading trails, in the theme's primary colour (the Matrix theme: green in
// dark mode, magenta in light mode).
// Every glyph is pre-rendered once with its glow into an atlas, so a frame is one fade plus one drawImage per column.

const FONT_SIZE = 32;           // px; also the column width and the row height
const GLOW = 8;                 // glow radius; also the padding around a glyph in the atlas
const CELL = FONT_SIZE + GLOW * 2;
const GLYPHS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...'ァィゥェォカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'];

const glyphAtlas = (color: string) => fxSprite(`matrix:${color}`, CELL * GLYPHS.length, CELL, (g) => {
    g.font = `${FONT_SIZE}px monospace`;
    g.textBaseline = 'top';
    g.fillStyle = g.shadowColor = color;
    g.shadowBlur = GLOW;
    GLYPHS.forEach((glyph, index) => g.fillText(glyph, index * CELL + GLOW, GLOW));
});

export const matrixEffect: ThemeEffect = {
    icon: 'tabler:code',
    fps: 24,
    opacity: { dark: 0.15, light: 0.3 },
    create(env) {
        const atlas = glyphAtlas(`rgb(${fxColor(env, 'primary', env.dark ? '0, 255, 0' : '204, 0, 170')})`);
        let drops: number[] = [];   // per column: the row of its head

        // columns that still fit keep their place, new ones start at a random height
        const fit = ({ width, height }: EffectEnv) => {
            const rows = Math.ceil(height / FONT_SIZE);
            drops = Array.from({ length: Math.ceil(width / FONT_SIZE) }, (_, i) => drops[i] ?? Math.floor(Math.random() * rows));
        };
        fit(env);

        return {
            resize: fit,
            frame({ ctx, width, height }) {
                fxFade(ctx, width, height, 0.1);
                for (let i = 0; i < drops.length; i++) {
                    const row = drops[i]!;
                    const glyph = Math.floor(Math.random() * GLYPHS.length);
                    ctx.drawImage(atlas, glyph * CELL, 0, CELL, CELL, i * FONT_SIZE - GLOW, (row - 1) * FONT_SIZE - GLOW, CELL, CELL);
                    // past the bottom: restart at the top now and then, so the columns drift apart
                    drops[i] = row * FONT_SIZE > height && Math.random() > 0.95 ? 0 : row + 1;
                }
            },
        };
    },
};
