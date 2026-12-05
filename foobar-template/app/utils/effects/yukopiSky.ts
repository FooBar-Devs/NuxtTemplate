// Yukopi: the theme's sky. Light: chunky pixel clouds drifting across; dark: the pixel night sky of its gif,
// tiny stars in layers drifting at different speeds and twinkling.

const PX = 4;

// a blocky cloud: a few overlapping pixel rectangles
const cloudSprite = (seed: number, color: string, shade: string) => fxSprite(`cloud:${seed}:${color}:${shade}`, 48 * PX, 16 * PX, (g) => {
    g.fillStyle = color;
    const bumps = 3 + (seed % 3);
    g.fillRect(2 * PX, 10 * PX, 44 * PX, 5 * PX);   // flat bottom
    for (let i = 0; i < bumps; i++) {
        const w = (10 + ((seed * 7 + i * 5) % 9)) * PX;
        const h = (5 + ((seed * 3 + i * 4) % 6)) * PX;
        const x = (4 + i * (36 / bumps)) * PX;
        g.fillRect(Math.round(x), 15 * PX - h - 2 * PX, w, h);
    }
    g.fillStyle = shade;   // shaded underside
    g.fillRect(2 * PX, 13 * PX, 44 * PX, 2 * PX);
});

const clouds = (env: EffectEnv): EffectInstance => {
    // white clouds with an underside shaded by the secondary colour
    const shade = fxMix(fxColor(env, 'secondary', '100, 193, 249'), '255, 255, 255', 0.6);
    const sprites = [0, 1, 2, 3].map((seed) => cloudSprite(seed, 'rgb(255, 255, 255)', `rgb(${shade})`));
    const spawn = (anywhere: boolean) => {
        const scale = fxRand(0.6, 1.4);
        return {
            sprite: sprites[Math.floor(Math.random() * sprites.length)]!, scale,
            x: anywhere ? fxRand(-200, env.width) : -48 * PX * scale, y: fxRand(0, env.height * 0.75),
            speed: 3 + scale * 6,           // bigger = closer = faster
        };
    };
    const all = Array.from({ length: fxCount(env, 5, 2, 9) }, () => spawn(true)).sort((a, b) => a.scale - b.scale);

    return {
        frame({ ctx, width, height }, dt) {
            ctx.clearRect(0, 0, width, height);
            ctx.imageSmoothingEnabled = false;
            for (let i = 0; i < all.length; i++) {
                const cloud = all[i]!;
                cloud.x += cloud.speed * dt;
                if (cloud.x > width) { all[i] = spawn(false); continue; }
                ctx.drawImage(cloud.sprite, Math.round(cloud.x), Math.round(cloud.y), cloud.sprite.width * cloud.scale, cloud.sprite.height * cloud.scale);
            }
        },
    };
};

const stars = (env: EffectEnv): EffectInstance => {
    // the text colour with a touch of the secondary
    const starColor = fxMix(fxColor(env, 'text', '200, 225, 255'), fxColor(env, 'secondary', '200, 225, 255'), 0.3);
    const layers = [0.3, 0.6, 1].map((depth) => ({
        depth,
        stars: Array.from({ length: fxCount(env, 70, 20, 150) }, () => ({
            x: fxRand(0, env.width), y: fxRand(0, env.height), twinkle: fxRand(0.5, 2), phase: fxRand(0, Math.PI * 2),
        })),
    }));

    return {
        frame({ ctx, width, height }, dt, time) {
            ctx.clearRect(0, 0, width, height);
            for (const layer of layers) {
                const size = layer.depth === 1 ? 2 : 1;
                for (const star of layer.stars) {
                    star.x = (star.x - 6 * layer.depth * dt + width) % width;
                    ctx.fillStyle = `rgba(${starColor}, ${layer.depth * (0.4 + 0.6 * Math.abs(Math.sin(time * star.twinkle + star.phase)))})`;
                    ctx.fillRect(Math.round(star.x), Math.round(star.y), size, size);
                }
            }
        },
    };
};

export const yukopiSkyEffect: ThemeEffect = {
    icon: 'tabler:stars',
    fps: 24,
    opacity: { dark: 1, light: 0.4 },
    create: (env) => env.dark ? stars(env) : clouds(env),
};
