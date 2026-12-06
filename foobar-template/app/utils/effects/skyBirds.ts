// siinamota: the pixel sky of the theme's gifs. Dark: twinkling pixel stars (dots and little crosses) with a
// shooting star now and then; light: flocks of pixel birds flapping across the sky.

const PX = 3;   // size of one "pixel"

// a bird in two wing positions, as pixel rows ('#' = filled)
const BIRD = [
    ['#.....#', '.#...#.', '..#.#..', '...#...'],  // wings up
    ['.......', '...#...', '.##.##.', '#.....#'],  // wings down
];

const pixelArt = (rows: string[], color: string) => fxSprite(`px:${rows.join('|')}:${color}`, rows[0]!.length * PX, rows.length * PX, (g) => {
    g.fillStyle = color;
    rows.forEach((row, y) => [...row].forEach((cell, x) => cell === '#' && g.fillRect(x * PX, y * PX, PX, PX)));
});

const nightSky = (env: EffectEnv): EffectInstance => {
    // stars in the text colour, the crosses tinted with the primary, the shooting star lighter
    const text = fxColor(env, 'text', '220, 240, 255');
    const crossColor = fxMix(text, fxColor(env, 'primary', text), 0.4);
    const shootingColor = fxMix(text, '255, 255, 255', 0.5);
    const stars = Array.from({ length: fxCount(env, 120, 30, 260) }, () => ({
        x: Math.round(fxRand(0, env.width) / PX) * PX, y: Math.round(fxRand(0, env.height) / PX) * PX,
        cross: Math.random() < 0.15,
        twinkle: fxRand(0.3, 1.5), phase: fxRand(0, Math.PI * 2),
    }));
    let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShot = fxRand(2, 6);

    return {
        frame({ ctx, width, height }, dt, time) {
            ctx.clearRect(0, 0, width, height);
            for (const star of stars) {
                ctx.fillStyle = `rgba(${star.cross ? crossColor : text}, ${0.2 + 0.8 * Math.abs(Math.sin(time * star.twinkle + star.phase))})`;
                ctx.fillRect(star.x, star.y, PX, PX);
                if (star.cross) {
                    ctx.fillRect(star.x - PX, star.y, PX * 3, PX);
                    ctx.fillRect(star.x, star.y - PX, PX, PX * 3);
                }
            }
            // a shooting star: a pixel head with a fading trail
            nextShot -= dt;
            if (!shooting && nextShot <= 0) {
                shooting = { x: fxRand(width * 0.2, width), y: fxRand(0, height * 0.4), vx: -fxRand(300, 500), vy: fxRand(120, 220), life: 1 };
                nextShot = fxRand(4, 10);
            }
            if (shooting) {
                shooting.x += shooting.vx * dt;
                shooting.y += shooting.vy * dt;
                shooting.life -= dt;
                for (let i = 0; i < 12; i++) {
                    ctx.fillStyle = `rgba(${shootingColor}, ${(1 - i / 12) * Math.max(0, shooting.life)})`;
                    ctx.fillRect(Math.round((shooting.x - shooting.vx * i * 0.012) / PX) * PX, Math.round((shooting.y - shooting.vy * i * 0.012) / PX) * PX, PX, PX);
                }
                if (shooting.life <= 0) shooting = null;
            }
        },
    };
};

const daySky = (env: EffectEnv): EffectInstance => {
    // birds: the primary colour darkened towards the text colour
    const bird = fxMix(fxColor(env, 'primary', '4, 100, 145'), fxColor(env, 'text', '0, 0, 0'), 0.4);
    const frames = BIRD.map((rows) => pixelArt(rows, `rgb(${bird})`));
    const spawnFlock = (anywhere: boolean) => {
        const y = fxRand(env.height * 0.05, env.height * 0.7);
        const x = anywhere ? fxRand(0, env.width) : -60;
        const speed = fxRand(30, 70);
        // a loose V of 1–5 birds
        return Array.from({ length: Math.ceil(fxRand(0, 5)) }, (_, i) => ({
            x: x - i * fxRand(18, 30), y: y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * fxRand(10, 18),
            speed, flap: fxRand(3, 5), phase: fxRand(0, Math.PI * 2),
        }));
    };
    let flocks = Array.from({ length: fxCount(env, 4, 2, 6) }, () => spawnFlock(true));

    return {
        frame({ ctx, width, height }, dt, time) {
            ctx.clearRect(0, 0, width, height);
            flocks = flocks.map((flock) => flock.every((bird) => bird.x > width + 30) ? spawnFlock(false) : flock);
            for (const bird of flocks.flat()) {
                bird.x += bird.speed * dt;
                const sprite = frames[Math.abs(Math.floor(time * bird.flap + bird.phase)) % 2]!;   // abs: never index -1
                ctx.drawImage(sprite, Math.round(bird.x), Math.round(bird.y + Math.sin(time + bird.phase) * 6));
            }
        },
    };
};

export const skyBirdsEffect: ThemeEffect = {
    icon: 'tabler:feather',
    fps: 20,
    opacity: { dark: 0.7, light: 0.3 },
    create: (env) => env.dark ? nightSky(env) : daySky(env),
};
