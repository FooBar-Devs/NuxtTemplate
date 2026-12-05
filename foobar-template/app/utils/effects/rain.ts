// Rainy: slanted rain streaks in three depths (far = thin, slow and faint) and small splashes at the bottom.
// Dark: pale blue rain; light: slate grey.

export const rainEffect: ThemeEffect = {
    icon: 'tabler:cloud-rain',
    fps: 30,
    opacity: { dark: 0.3, light: 0.3 },
    create(env) {
        // between the text and the primary colour: visible on the background, tinted like the theme
        const rgb = fxMix(fxColor(env, 'text', env.dark ? '220, 225, 230' : '40, 50, 60'), fxColor(env, 'primary', '70, 130, 180'), 0.5);
        const WIND = 0.25;   // horizontal px per vertical px
        const spawn = (anywhere: boolean) => {
            const depth = [0.4, 0.7, 1][Math.floor(Math.random() * 3)]!;
            return { x: fxRand(-env.height * WIND, env.width), y: anywhere ? fxRand(-env.height, env.height) : fxRand(-120, -20), depth, length: 10 + depth * 18 };
        };
        const drops = Array.from({ length: fxCount(env, 260, 60, 420) }, () => spawn(true));
        let splashes: { x: number; y: number; life: number }[] = [];

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);
                ctx.lineCap = 'round';
                for (let i = 0; i < drops.length; i++) {
                    const drop = drops[i]!;
                    const fall = (500 + 600 * drop.depth) * dt;
                    drop.y += fall;
                    drop.x += fall * WIND;
                    if (drop.y > height) {
                        if (drop.depth === 1) splashes.push({ x: drop.x, y: height - fxRand(2, 30), life: 1 });
                        drops[i] = spawn(false);
                        continue;
                    }
                    ctx.strokeStyle = `rgba(${rgb}, ${0.25 + drop.depth * 0.5})`;
                    ctx.lineWidth = drop.depth * 1.5;
                    ctx.beginPath();
                    ctx.moveTo(drop.x, drop.y);
                    ctx.lineTo(drop.x - drop.length * WIND, drop.y - drop.length);
                    ctx.stroke();
                }
                // splashes: a widening, fading ellipse
                splashes = splashes.filter((splash) => (splash.life -= dt * 3) > 0);
                ctx.lineWidth = 1;
                for (const splash of splashes) {
                    ctx.strokeStyle = `rgba(${rgb}, ${splash.life * 0.7})`;
                    ctx.beginPath();
                    ctx.ellipse(splash.x, splash.y, (1 - splash.life) * 10 + 1, (1 - splash.life) * 3 + 0.5, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            },
        };
    },
};
