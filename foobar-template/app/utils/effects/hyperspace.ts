// Star Wars. Dark: stars streaming out of the centre, a slow jump to hyperspace; light: thin, flat cloud
// silhouettes (darker than the sky, like clouds in front of the sun) drifting slowly low across the twin-sun sky.

const hyperspace = (env: EffectEnv): EffectInstance => {
    // far stars in the text colour, the closest ones in the primary
    const farColor = fxColor(env, 'text', '220, 230, 255');
    const nearColor = fxColor(env, 'primary', '255, 230, 140');
    const DEPTH = 1000;
    const FOCAL = 160;
    // world position: spread over a plane a few screens wide, so the stars fill the whole view
    const spawn = (anywhere: boolean) => ({ x: fxRand(-1, 1) * env.width * 3, y: fxRand(-1, 1) * env.height * 3, z: anywhere ? fxRand(1, DEPTH) : DEPTH });
    const stars = Array.from({ length: fxCount(env, 300, 80, 500) }, () => spawn(true));

    return {
        frame({ ctx, width, height }, dt) {
            ctx.clearRect(0, 0, width, height);
            const cx = width / 2, cy = height / 2;
            ctx.lineCap = 'round';
            for (let i = 0; i < stars.length; i++) {
                const star = stars[i]!;
                const z0 = star.z;
                star.z -= 160 * dt;
                if (star.z <= 1) { stars[i] = spawn(false); continue; }
                // projected now and a moment ago: the streak
                const x = cx + star.x / star.z * FOCAL, y = cy + star.y / star.z * FOCAL;
                const px = cx + star.x / (z0 + 20) * FOCAL, py = cy + star.y / (z0 + 20) * FOCAL;
                if (x < 0 || x > width || y < 0 || y > height) { stars[i] = spawn(false); continue; }
                const near = 1 - star.z / DEPTH;
                ctx.strokeStyle = `rgba(${near > 0.85 ? nearColor : farColor}, ${near})`;
                ctx.lineWidth = 0.5 + near * 2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(x, y);
                ctx.stroke();
            }
        },
    };
};

// a cloud silhouette, like a cloud in front of the sun: one flat colour, long and thin, a bumpy top over a flat
// bottom, slightly soft edges. All the shapes go in one path, so overlaps are not darker. One sprite per seed.
const W = 320, H = 90, BASE = 62;   // sprite size; the y of the flat bottom
const cloudSilhouette = (rgb: string, seed: number) => fxSprite(`silhouette:${rgb}:${seed}`, W, H, (g) => {
    const random = (i: number) => ((Math.sin(seed * 91.7 + i * 12.9) * 43758.5) % 1 + 1) % 1;   // stable per seed
    g.fillStyle = `rgb(${rgb})`;
    g.filter = 'blur(1.5px)';
    g.beginPath();
    // the long, thin base
    g.ellipse(W / 2, BASE - 4, W * 0.42, 7, 0, 0, Math.PI * 2);
    // bumps on top, taller towards the middle, all resting on the base
    const bumps = 4 + Math.floor(random(0) * 4);
    for (let i = 0; i < bumps; i++) {
        const t = (i + 0.5) / bumps;
        const rx = 18 + random(i + 1) * 26;
        const ry = (8 + random(i + 11) * 10) * (0.6 + Math.sin(t * Math.PI) * 0.6);
        const x = W * 0.14 + t * W * 0.72 + (random(i + 21) - 0.5) * 20;
        g.moveTo(x + rx, BASE - ry * 0.7);
        g.ellipse(x, BASE - ry * 0.7, rx, ry, 0, 0, Math.PI * 2);
    }
    g.fill();
    // a flat bottom: cut away what hangs below the base
    g.filter = 'none';
    g.clearRect(0, BASE + 3, W, H - BASE - 3);
});

const clouds = (env: EffectEnv): EffectInstance => {
    // the text colour: see-through over the sky it reads as a darker, muted tint of it, like the reference
    const color = fxColor(env, 'text', '17, 17, 25');
    const sprites = [0, 1, 2, 3, 4, 5].map((seed) => cloudSilhouette(color, seed));
    // in the lower part of the screen; lower ones are a bit bigger (closer)
    const spawn = (anywhere: boolean) => {
        const low = Math.random();
        const scale = 0.35 + low * 0.5;
        return {
            sprite: sprites[Math.floor(Math.random() * sprites.length)]!, scale,
            stretch: fxRand(1, 1.6),        // some longer and flatter
            x: anywhere ? fxRand(-100, env.width) : -W * scale * 1.6,
            y: env.height * (0.5 + low * 0.4),
            speed: 2 + scale * 8,           // bigger = closer = faster
        };
    };
    const all = Array.from({ length: fxCount(env, 9, 4, 14) }, () => spawn(true)).sort((a, b) => a.scale - b.scale);

    return {
        frame({ ctx, width, height }, dt) {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < all.length; i++) {
                const cloud = all[i]!;
                cloud.x += cloud.speed * dt;
                if (cloud.x > width) { all[i] = spawn(false); continue; }
                // sub-pixel and smoothed: soft, not pixelated
                ctx.drawImage(cloud.sprite, cloud.x, cloud.y, W * cloud.scale * cloud.stretch, H * cloud.scale);
            }
        },
    };
};

export const hyperspaceEffect: ThemeEffect = {
    icon: 'tabler:rocket',
    fps: 30,
    opacity: { dark: 0.4, light: 0.2 },
    create: (env) => env.dark ? hyperspace(env) : clouds(env),
};
