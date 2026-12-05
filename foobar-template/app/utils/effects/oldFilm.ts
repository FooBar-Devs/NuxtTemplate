// B&W: an old film reel. Grain, vertical scratches flickering in and out and specks of dust.
// Dark: light grain and scratches; light: dark ones.

export const oldFilmEffect: ThemeEffect = {
    icon: 'tabler:movie',
    fps: 18,
    opacity: { dark: 0.06, light: 0.12 },
    create(env) {
        const rgb = fxColor(env, 'text', env.dark ? '255, 255, 255' : '0, 0, 0');
        const tiles = fxNoiseTiles(rgb, 3, 160);
        let scratches: { x: number; life: number; width: number }[] = [];

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);

                const tile = tiles[Math.floor(Math.random() * tiles.length)]!;
                const ox = -Math.floor(Math.random() * tile.width), oy = -Math.floor(Math.random() * tile.height);
                for (let y = oy; y < height; y += tile.height)
                    for (let x = ox; x < width; x += tile.width) ctx.drawImage(tile, x, y);

                // scratches: appear, wobble a little, vanish
                if (Math.random() < 0.08 && scratches.length < 3) scratches.push({ x: fxRand(0, width), life: fxRand(0.3, 1.5), width: fxRand(1, 2) });
                scratches = scratches.filter((scratch) => (scratch.life -= dt) > 0);
                ctx.fillStyle = `rgba(${rgb}, 0.6)`;
                for (const scratch of scratches) {
                    scratch.x += fxRand(-2, 2);
                    ctx.fillRect(scratch.x, 0, scratch.width, height);
                }

                // dust: a few specks for one frame
                for (let i = 0; i < 4; i++) {
                    if (Math.random() < 0.5) continue;
                    ctx.beginPath();
                    ctx.ellipse(fxRand(0, width), fxRand(0, height), fxRand(1, 4), fxRand(1, 3), fxRand(0, Math.PI), 0, Math.PI * 2);
                    ctx.fill();
                }
            },
        };
    },
};
