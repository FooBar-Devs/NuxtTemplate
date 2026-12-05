// gyari: big soft lights in the theme's amber and lilac, drifting and breathing.
// Dark: deep amber and violet; light: brighter amber and pale lilac.

export const bokehEffect: ThemeEffect = {
    icon: 'tabler:circles',
    fps: 30,
    opacity: { dark: 0.35, light: 0.45 },
    create(env) {
        // primary, secondary and a lighter primary
        const primary = fxColor(env, 'primary', '204, 133, 0');
        const colors = [primary, fxColor(env, 'secondary', '180, 141, 201'), fxMix(primary, '255, 255, 255', 0.35)];
        const orbs = Array.from({ length: fxCount(env, 18, 8, 30) }, () => {
            const radius = Math.round(fxRand(30, 110));
            return {
                glow: fxGlow(colors[Math.floor(Math.random() * colors.length)]!, radius), radius,
                x: fxRand(0, env.width), y: fxRand(0, env.height),
                vx: fxRand(-12, 12), vy: fxRand(-12, 12),
                breathe: fxRand(0.2, 0.6), phase: fxRand(0, Math.PI * 2),
            };
        });

        return {
            frame({ ctx, width, height }, dt, time) {
                ctx.clearRect(0, 0, width, height);
                for (const orb of orbs) {
                    // wrap around with the glow fully off screen
                    orb.x = (orb.x + orb.vx * dt + width + orb.radius * 2) % (width + orb.radius * 2);
                    orb.y = (orb.y + orb.vy * dt + height + orb.radius * 2) % (height + orb.radius * 2);
                    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * orb.breathe + orb.phase));
                    ctx.drawImage(orb.glow, orb.x - orb.radius * 2, orb.y - orb.radius * 2);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
};
