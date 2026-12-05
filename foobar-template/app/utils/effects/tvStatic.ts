// ZTMY: TV static like the theme's gif, with a brighter band rolling through.
// Dark: white grain; light: purple grain.

export const tvStaticEffect: ThemeEffect = {
    icon: 'tabler:device-tv-old',
    fps: 15,
    opacity: { dark: 0.14, light: 0.12 },
    create(env) {
        // dark: the text colour (light grain); light: the primary colour
        const rgb = env.dark ? fxColor(env, 'text', '255, 255, 255') : fxColor(env, 'primary', '90, 20, 150');
        const tiles = fxNoiseTiles(rgb, 4);
        let band = 0;

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);
                // a random tile at a random offset each frame: looks like fresh static, costs a few drawImage calls
                const tile = tiles[Math.floor(Math.random() * tiles.length)]!;
                const size = tile.width;
                const ox = -Math.floor(Math.random() * size), oy = -Math.floor(Math.random() * size);
                for (let y = oy; y < height; y += size)
                    for (let x = ox; x < width; x += size) ctx.drawImage(tile, x, y);

                band = (band + 90 * dt) % (height + 120);
                ctx.fillStyle = `rgba(${rgb}, 0.35)`;
                ctx.fillRect(0, band - 120, width, 40);
            },
        };
    },
};
