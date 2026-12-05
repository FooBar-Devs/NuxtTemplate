// r-906: a digital signal. Faint scanlines with a bright band rolling down, and now and then a short glitch burst:
// shifted bars and blocks in the theme's teal and yellow. Dark: light teal; light: deep teal.

export const glitchEffect: ThemeEffect = {
    icon: 'tabler:wave-sine',
    fps: 24,
    opacity: { dark: 0.45, light: 0.3 },
    create(env) {
        // bars and scanlines in the primary colour, some bars in the secondary
        const main = fxColor(env, 'primary', env.dark ? '134, 187, 197' : '50, 95, 105');
        const accent = fxColor(env, 'secondary', env.dark ? '205, 195, 116' : '160, 150, 60');
        let band = fxRand(0, env.height);
        let burst = 0;                 // seconds left of the current glitch
        let nextBurst = fxRand(2, 6);
        let bars: { x: number; y: number; w: number; h: number; color: string }[] = [];

        return {
            frame({ ctx, width, height }, dt) {
                ctx.clearRect(0, 0, width, height);

                // scanlines
                ctx.fillStyle = `rgba(${main}, 0.12)`;
                for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);

                // rolling band
                band = (band + 60 * dt) % (height + 160);
                const gradient = ctx.createLinearGradient(0, band - 160, 0, band);
                gradient.addColorStop(0, `rgba(${main}, 0)`);
                gradient.addColorStop(1, `rgba(${main}, 0.25)`);
                ctx.fillStyle = gradient;
                ctx.fillRect(0, band - 160, width, 160);

                // glitch bursts: new bars a few times per burst
                nextBurst -= dt;
                if (nextBurst <= 0) { burst = fxRand(0.15, 0.45); nextBurst = fxRand(1.5, 5); }
                if (burst > 0) {
                    burst -= dt;
                    if (Math.random() < 0.5 || !bars.length) {
                        bars = Array.from({ length: Math.ceil(fxRand(2, 8)) }, () => {
                            const block = Math.random() < 0.3;
                            return {
                                x: block ? fxRand(0, width) : fxRand(-width * 0.2, width * 0.5),
                                y: fxRand(0, height),
                                w: block ? fxRand(20, 120) : fxRand(width * 0.2, width),
                                h: block ? fxRand(8, 40) : fxRand(2, 14),
                                color: `rgba(${Math.random() < 0.7 ? main : accent}, ${fxRand(0.1, 0.4)})`,
                            };
                        });
                    }
                    for (const bar of bars) { ctx.fillStyle = bar.color; ctx.fillRect(bar.x, bar.y, bar.w, bar.h); }
                } else bars = [];
            },
        };
    },
};
