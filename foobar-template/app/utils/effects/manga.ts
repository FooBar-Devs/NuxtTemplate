// gyari: a quiet manga page, like the producer's videos. A halftone screentone fades in from two opposite corners, and small
// four-point "kira" sparkles (the manga shine mark) now and then slowly grow, pulse and shrink away, drifting up and turning.
// Colours come from the selected theme: screentone in the secondary, sparkles in the primary and secondary.

// screentone: halftone dots growing towards the given corners (0–1 of the size), all in one canvas
const screentone = (width: number, height: number, rgb: string, corners: { x: number; y: number }[]) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d')!;
    const STEP = 10;
    const reach = Math.min(width, height) * 0.7;
    g.fillStyle = `rgb(${rgb})`;
    for (let y = 0; y < height; y += STEP) {
        for (let x = (y / STEP) % 2 ? STEP / 2 : 0; x < width; x += STEP) {
            // the nearest corner sets the dot size
            const t = Math.max(...corners.map((corner) => 1 - Math.hypot(corner.x * width - x, corner.y * height - y) / reach));
            if (t <= 0) continue;
            g.beginPath();
            g.arc(x, y, t * STEP * 0.45, 0, Math.PI * 2);
            g.fill();
        }
    }
    return canvas;
};

// a four-point sparkle with curved (pinched) sides and a small bright centre
const sparkleSprite = (rgb: string, radius: number) => fxSprite(`kira:${rgb}:${radius}`, radius * 2 + 2, radius * 2 + 2, (g) => {
    const c = radius + 1, pinch = radius * 0.18;
    g.fillStyle = `rgb(${rgb})`;
    g.beginPath();
    g.moveTo(c, c - radius);
    g.quadraticCurveTo(c + pinch, c - pinch, c + radius, c);
    g.quadraticCurveTo(c + pinch, c + pinch, c, c + radius);
    g.quadraticCurveTo(c - pinch, c + pinch, c - radius, c);
    g.quadraticCurveTo(c - pinch, c - pinch, c, c - radius);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, 0.6)';
    g.beginPath();
    g.arc(c, c, Math.max(1, radius * 0.12), 0, Math.PI * 2);
    g.fill();
});

export const mangaEffect: ThemeEffect = {
    icon: 'tabler:sparkles',
    fps: 30,
    opacity: { dark: 0.4, light: 0.45 },
    create(env) {
        const primary = fxColor(env, 'primary', '223, 144, 0');
        const secondary = fxColor(env, 'secondary', '193, 174, 203');
        // bottom right and the opposite corner, top left
        const tone = screentone(env.width, env.height, secondary, [{ x: 1, y: 1 }, { x: 0, y: 0 }]);
        const sprites = [primary, primary, secondary].flatMap((rgb) => [6, 10, 16].map((radius) => sparkleSprite(rgb, radius)));

        const spawn = (anywhere: boolean) => ({
            sprite: sprites[Math.floor(Math.random() * sprites.length)]!,
            x: fxRand(0, env.width), y: fxRand(0, env.height),
            angle: fxRand(0, Math.PI), spin: fxRand(-0.3, 0.3),
            age: 0,
            life: fxRand(3.5, 6),
            delay: anywhere ? fxRand(0, 5) : fxRand(2, 7),     // a pause before it appears: rare, and not in waves
        });
        const sparkles = Array.from({ length: fxCount(env, 12, 4, 20) }, () => spawn(true));

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);

                ctx.globalAlpha = 0.5;
                ctx.drawImage(tone, 0, 0);

                for (let i = 0; i < sparkles.length; i++) {
                    const sparkle = sparkles[i]!;
                    if (sparkle.delay > 0) { sparkle.delay -= dt; continue; }
                    sparkle.age += dt;
                    if (sparkle.age >= sparkle.life) { sparkles[i] = spawn(false); continue; }
                    sparkle.y -= 6 * dt;
                    sparkle.angle += sparkle.spin * dt;

                    // grows and shrinks once over its life, with a slow, gentle pulse; never fully opaque
                    const t = sparkle.age / sparkle.life;
                    const scale = Math.sin(t * Math.PI) * (1 + 0.1 * Math.sin(sparkle.age * 3));
                    if (scale <= 0.01) continue;
                    ctx.globalAlpha = Math.min(1, scale) * 0.6;
                    const half = sparkle.sprite.width / 2;
                    ctx.setTransform(scale, 0, 0, scale, sparkle.x, sparkle.y);
                    ctx.rotate(sparkle.angle);
                    ctx.drawImage(sparkle.sprite, -half, -half);
                }
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.globalAlpha = 1;
            },
        };
    },
};
