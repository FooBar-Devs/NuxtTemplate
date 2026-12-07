// iyowa: pixel embers rising from the bottom. Each ember is a small pixel-art shape with a hot core and a faint halo;
// as it rises it cools (theme warning ⇒ primary ⇒ darkened primary), shrinks to smaller shapes (flame ⇒ diamond ⇒
// spark ⇒ dot), flickers and burns out. A few fast sparks shoot up with a short trail, and the wind gusts now and then.
// Colours come from the selected theme. Dark: the hottest stage is whitened, so it glows; light: softer halos.

// pixel shapes, big to small: 'o' hot core, '#' body, '+' halo
const SHAPES = [
    ['..+..', '.+#+.', '.+#+.', '+#o#+', '#ooo#', '+#o#+', '.+#+.'],   // flame
    ['..+..', '.+#+.', '+#o#+', '.+#+.', '..+..'],                      // diamond
    ['.+.', '+o+', '.#.'],                                               // small diamond
    ['.#.', '#o#', '.#.'],                                               // spark (cross)
    ['o', '#'],                                                          // dash
    ['o'],                                                               // dot
];
const LAST_SHAPE = SHAPES.length - 1;

// five colour stages, hot ⇒ cool, from the theme's warning and primary colours
const STAGE_COUNT = 5;
const colorStages = (env: EffectEnv) => {
    const warning = fxColor(env, 'warning', '255, 180, 70');
    const primary = fxColor(env, 'primary', '238, 66, 19');
    const hot = env.dark ? fxMix(warning, '255, 255, 255', 0.5) : warning;   // a whitened core only glows on dark
    return [hot, fxMix(warning, primary, env.dark ? 0 : 0.5), primary, fxMix(primary, '0, 0, 0', 0.3), fxMix(primary, '0, 0, 0', 0.55)];
};

// one sprite per shape × stage × pixel size: the core one stage hotter than the body
const emberSprite = (shape: number, stage: number, px: number, dark: boolean, stages: string[]) => {
    const rows = SHAPES[shape]!;
    return fxSprite(`ember:${shape}:${stage}:${px}:${dark}:${stages.join('|')}`, rows[0]!.length * px, rows.length * px, (g) => {
        rows.forEach((row, y) => [...row].forEach((cell, x) => {
            if (cell === '.') return;
            const color = cell === 'o' ? stages[Math.max(0, stage - 1)] : stages[stage];
            g.fillStyle = `rgba(${color}, ${cell === '+' ? (dark ? 0.35 : 0.2) : 1})`;
            g.fillRect(x * px, y * px, px, px);
        }));
    });
};

// starting shape: flames are rare, small diamonds and sparks common
const pickStartShape = () => {
    const r = Math.random();
    return r < 0.1 ? 0 : r < 0.3 ? 1 : r < 0.65 ? 2 : 3;
};

export const embersEffect: ThemeEffect = {
    icon: 'tabler:flame',
    fps: 30,
    opacity: { dark: 0.85, light: 0.55 },
    create(env) {
        const stages = colorStages(env);
        // sprites of this run by shape/stage/px (skips building the global cache key every frame)
        const sprites = new Map<number, HTMLCanvasElement>();
        const spriteOf = (shape: number, stage: number, px: number) => {
            const key = shape * 100 + stage * 10 + px;
            let sprite = sprites.get(key);
            if (!sprite) sprites.set(key, sprite = emberSprite(shape, stage, px, env.dark, stages));
            return sprite;
        };

        const spawn = (anywhere: boolean) => {
            const spark = Math.random() < 0.15;
            return {
                spark,
                x: fxRand(0, env.width),
                y: anywhere ? fxRand(0, env.height) : env.height + 20,
                speed: spark ? fxRand(140, 240) : fxRand(25, 80),
                drift: fxRand(-10, 10),                 // its own sideways lean
                sway: fxRand(0, Math.PI * 2), swayAmount: fxRand(8, 30),
                flicker: fxRand(6, 14),
                life: anywhere ? fxRand(0, 0.8) : 0,
                lifespan: spark ? fxRand(1, 2.5) : fxRand(4, 10),  // seconds
                shape: spark ? LAST_SHAPE : pickStartShape(),
                px: spark || Math.random() < 0.6 ? 2 : 3,
            };
        };
        const embers = Array.from({ length: fxCount(env, 90, 25, 180) }, () => spawn(true));

        return {
            frame({ ctx, width, height }, dt, time) {
                ctx.clearRect(0, 0, width, height);
                const gust = Math.sin(time * 0.3) * 12 + Math.sin(time * 1.1) * 4;

                for (let i = 0; i < embers.length; i++) {
                    const ember = embers[i]!;
                    ember.life += dt / ember.lifespan;
                    ember.y -= ember.speed * dt;
                    ember.x += (Math.sin(time * 1.5 + ember.sway) * ember.swayAmount + ember.drift + gust) * dt;
                    if (ember.life >= 1 || ember.y < -20 || ember.x < -20 || ember.x > width + 20) { embers[i] = spawn(false); continue; }

                    // cools and shrinks as it ages
                    const stage = Math.min(STAGE_COUNT - 1, Math.floor(ember.life * STAGE_COUNT));
                    const shape = Math.min(LAST_SHAPE, ember.shape + Math.floor(ember.life * (LAST_SHAPE + 1 - ember.shape)));
                    const sprite = spriteOf(shape, stage, ember.px);
                    const x = Math.round(ember.x / ember.px) * ember.px - (sprite.width >> 1);
                    const y = Math.round(ember.y / ember.px) * ember.px;
                    const fade = (1 - ember.life) ** 0.7 * (0.75 + 0.25 * Math.sin(time * ember.flicker + ember.sway));

                    // sparks: a short trail of fading pixels below
                    if (ember.spark) {
                        for (let t = 1; t <= 3; t++) {
                            ctx.globalAlpha = fade * (1 - t / 4) * 0.6;
                            ctx.drawImage(sprite, x, y + t * ember.px * 2);
                        }
                    }
                    ctx.globalAlpha = fade;
                    ctx.drawImage(sprite, x, y);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
};
