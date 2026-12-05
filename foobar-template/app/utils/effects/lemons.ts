// tak: lemon slices (the theme's pattern) slowly falling and turning, in the selected theme's colours.
// Light: slices filled with the primary colour, segments in the text-on-primary colour; dark: just primary outlines.

// fill: 'r, g, b' or null for outlines only
const lemonSprite = (fill: string | null, line: string, radius: number) => fxSprite(`lemon:${fill}:${line}:${radius}`, radius * 2 + 4, radius * 2 + 4, (g) => {
    const c = radius + 2;
    g.lineWidth = Math.max(1.5, radius / 14);
    g.strokeStyle = `rgb(${line})`;
    g.beginPath();
    g.arc(c, c, radius, 0, Math.PI * 2);
    if (fill) { g.fillStyle = `rgb(${fill})`; g.fill(); }
    g.stroke();
    // rind ring and 8 segments
    g.beginPath();
    g.arc(c, c, radius * 0.82, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        g.moveTo(c + Math.cos(angle) * radius * 0.12, c + Math.sin(angle) * radius * 0.12);
        g.lineTo(c + Math.cos(angle) * radius * 0.82, c + Math.sin(angle) * radius * 0.82);
    }
    g.stroke();
});

export const lemonsEffect: ThemeEffect = {
    icon: 'tabler:lemon-2',
    fps: 30,
    opacity: { dark: 0.05, light: 0.2 },
    create(env) {
        const primary = fxColor(env, 'primary', '240, 200, 70');
        const [fill, line] = env.dark ? [null, primary] : [primary, fxColor(env, 'onPrimary', '255, 255, 255')];
        const sprites = [24, 36, 52].map((radius) => lemonSprite(fill, line, radius));
        const spawn = (anywhere: boolean) => {
            const sprite = sprites[Math.floor(Math.random() * sprites.length)]!;
            return {
                sprite, x: fxRand(0, env.width), y: anywhere ? fxRand(0, env.height) : -sprite.height,
                speed: fxRand(15, 40), angle: fxRand(0, Math.PI * 2), spin: fxRand(-0.5, 0.5), sway: fxRand(0, Math.PI * 2),
            };
        };
        const lemons = Array.from({ length: fxCount(env, 18, 6, 36) }, () => spawn(true));

        return {
            frame({ ctx, width, height }, dt, time) {
                ctx.clearRect(0, 0, width, height);
                for (let i = 0; i < lemons.length; i++) {
                    const lemon = lemons[i]!;
                    lemon.y += lemon.speed * dt;
                    lemon.angle += lemon.spin * dt;
                    if (lemon.y > height + lemon.sprite.height) { lemons[i] = spawn(false); continue; }
                    const half = lemon.sprite.width / 2;
                    ctx.setTransform(1, 0, 0, 1, lemon.x + Math.sin(time * 0.4 + lemon.sway) * 20, lemon.y);
                    ctx.rotate(lemon.angle);
                    ctx.drawImage(lemon.sprite, -half, -half);
                }
                ctx.setTransform(1, 0, 0, 1, 0, 0);
            },
        };
    },
};
