<!-- @version 1.1.1 (AppTutorial, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    // Renders the running tour (useTutorial): page dim with a cut-out around the target, a spinning ring, and the step dialog.
    // Lives inside #app-root at z-2500: above quick actions (1500) and settings (2000), below dialogs (3000+), popups and tooltip.

    const step = computed(() => tutorial.step);
    const isLast = computed(() => tutorial.index === tutorial.total - 1);
    const parts = computed(() => parsePopupMessage(step.value?.text ?? ''));
    const { width: vw, height: vh } = useWindowSize();

    // #region TARGET TRACKING

        type Box = { x: number; y: number; w: number; h: number; r: number };
        const box = ref<Box | null>(null);   // highlighted area (viewport px), null = no target (centred dialog)

        let target: HTMLElement | null = null;
        let radius = 0;
        let frame = 0;

        // new step: resolve the element once, read its corner radius once
        watch([step, () => tutorial.loading], () => {
            if (tutorial.loading) return; // keep the old highlight while before() / scrolling runs
            target = findTutorialTarget(step.value?.target);
            radius = target ? parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0 : 0;
            if (!target) box.value = null;
        });

        // follows the target every frame while a tour runs: scrolling, resizing, panels sliding in, layout changes
        function track() {
            if (target?.isConnected) {
                const rect = target.getBoundingClientRect();
                const pad = step.value?.padding ?? 6;
                const next = {
                    x: Math.round(rect.left - pad), y: Math.round(rect.top - pad),
                    w: Math.round(rect.width + pad * 2), h: Math.round(rect.height + pad * 2), r: radius + pad,
                };
                const prev = box.value;
                if (!prev || prev.x !== next.x || prev.y !== next.y || prev.w !== next.w || prev.h !== next.h || prev.r !== next.r) box.value = next;
            }
            frame = requestAnimationFrame(track);
        }

        watch(() => tutorial.active, (active) => {
            cancelAnimationFrame(frame);
            if (active) track();
            else { target = null; box.value = null; }
        });
        onBeforeUnmount(() => cancelAnimationFrame(frame));

        // the cut-out: the target's box, or a point in the middle (whole page dimmed) for steps without a target
        const hole = computed<Box>(() => box.value ?? { x: vw.value / 2, y: vh.value / 2, w: 0, h: 0, r: 0 });

        // clicks are blocked everywhere, except inside the cut-out on interactive steps (even-odd path with a hole)
        const blockerClip = computed(() => {
            if (!step.value?.interactive || !box.value) return undefined;
            const { x, y, w, h } = box.value;
            return `path(evenodd, "M0 0H${vw.value}V${vh.value}H0Z M${x} ${y}h${w}v${h}h${-w}Z")`;
        });

    // #endregion

    // #region DIALOG PLACEMENT

        const GAP = 14;   // between target and dialog
        const EDGE = 12;  // min distance to the viewport edge
        const ARROW = 16; // min arrow distance from the dialog corners

        const panel = useTemplateRef<HTMLElement>('panel');
        const { width: dw, height: dh } = useElementSize(panel, undefined, { box: 'border-box' });

        const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
        const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
        type Side = keyof typeof OPPOSITE;

        const layout = computed(() => {
            const b = box.value;
            if (!b) return { left: (vw.value - dw.value) / 2, top: (vh.value - dh.value) / 2, side: null as Side | null, arrow: 0 };

            const room: Record<Side, number> = {
                bottom: vh.value - (b.y + b.h) - GAP - EDGE,
                top: b.y - GAP - EDGE,
                right: vw.value - (b.x + b.w) - GAP - EDGE,
                left: b.x - GAP - EDGE,
            };
            const need = (side: Side) => side === 'top' || side === 'bottom' ? dh.value : dw.value;
            const preferred = step.value?.placement ?? 'auto';
            const order: Side[] = preferred === 'auto'
                ? ['bottom', 'top', 'right', 'left']
                : [preferred, OPPOSITE[preferred], 'bottom', 'top', 'right', 'left'];
            // first side with room, else the side with the most room for its size
            const side = order.find((s) => room[s] >= need(s))
                ?? order.reduce((best, s) => room[s] / need(s) > room[best] / need(best) ? s : best);

            const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            if (side === 'top' || side === 'bottom') {
                const left = clamp(cx - dw.value / 2, EDGE, vw.value - dw.value - EDGE);
                const top = clamp(side === 'bottom' ? b.y + b.h + GAP : b.y - GAP - dh.value, EDGE, vh.value - dh.value - EDGE);
                return { left, top, side, arrow: clamp(cx - left, ARROW, dw.value - ARROW) };
            }
            const top = clamp(cy - dh.value / 2, EDGE, vh.value - dh.value - EDGE);
            const left = clamp(side === 'right' ? b.x + b.w + GAP : b.x - GAP - dw.value, EDGE, vw.value - dw.value - EDGE);
            return { left, top, side, arrow: clamp(cy - top, ARROW, dh.value - ARROW) };
        });

        // the arrow sits on the dialog edge facing the target
        const arrowStyle = computed(() => {
            const { side, arrow } = layout.value;
            if (!side) return null;
            const edge = OPPOSITE[side]; // dialog below the target ⇒ arrow on its top edge
            const along = side === 'top' || side === 'bottom' ? 'left' : 'top';
            return { [edge]: '-7px', [along]: `${arrow - 6}px` };
        });

    // #endregion

    // #region KEYBOARD & FOCUS

        const nextButton = useTemplateRef<ComponentPublicInstance>('nextButton');
        const focusNext = () => (nextButton.value?.$el as HTMLElement | undefined)?.focus({ preventScroll: true });

        // Escape ends, Tab stays in the dialog, focus returns afterwards
        useDialog(panel, () => tutorial.active, () => endTutorial(false), { initialFocus: () => nextButton.value?.$el as HTMLElement | undefined });

        // every new step: focus Sljedeće again
        watch(() => [tutorial.index, tutorial.loading], async () => {
            if (!tutorial.active || tutorial.loading) return;
            await nextTick();
            focusNext();
        });

        // ⇐ / ⇒ move between steps (not while typing)
        useEventListener('keydown', (event: KeyboardEvent) => {
            if (!tutorial.active || (event.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
            if (event.key === 'ArrowRight') { event.preventDefault(); nextStep(); }
            else if (event.key === 'ArrowLeft') { event.preventDefault(); prevStep(); }
        });

    // #endregion
</script>

<template>
    <Transition name="tutorial">
        <div v-if="tutorial.active" class="tutorial-layer fixed inset-0 z-9000 pointer-events-none">

            <!-- click blocker (a hole over the target on interactive steps) -->
            <div class="absolute inset-0 pointer-events-auto" :style="{ clipPath: blockerClip }"/>

            <!-- dim: a huge shadow around the cut-out, which glides from target to target -->
            <div aria-hidden="true" class="tutorial-hole fixed pointer-events-none"
                :style="{ left: `${hole.x}px`, top: `${hole.y}px`, width: `${hole.w}px`, height: `${hole.h}px`, borderRadius: `${hole.r}px` }"/>

            <!-- spinning ring around the target -->
            <div v-if="box" aria-hidden="true" class="tutorial-ring fixed pointer-events-none"
                :style="{ left: `${box.x - 2}px`, top: `${box.y - 2}px`, width: `${box.w + 4}px`, height: `${box.h + 4}px`, borderRadius: `${box.r + 2}px` }"/>

            <!-- STEP DIALOG -->
            <div v-if="step" ref="panel" role="dialog" aria-modal="true" aria-labelledby="tutorial-title" aria-describedby="tutorial-text"
                class="tutorial-panel fixed pointer-events-auto w-[min(20rem,calc(100vw-1.5rem))] p-5 rounded-xl border shadow-2xl
                    bg-UI-bg-light dark:bg-UI-bg-dark border-UI-bg-dark/15 dark:border-UI-bg-light/15
                    text-UI-text-dark dark:text-UI-text-light"
                :class="tutorial.loading && 'opacity-0'"
                :style="{ left: `${layout.left}px`, top: `${layout.top}px` }">

                <!-- arrow towards the target -->
                <span v-if="arrowStyle" aria-hidden="true" class="absolute size-3 rotate-45 border bg-inherit border-inherit transition-300"
                    :class="{
                        'border-r-0 border-b-0': layout.side === 'bottom',
                        'border-l-0 border-t-0': layout.side === 'top',
                        'border-t-0 border-r-0': layout.side === 'right',
                        'border-b-0 border-l-0': layout.side === 'left',
                    }"
                    :style="arrowStyle"/>

                <!-- HEADER: step and progress, close -->
                <div class="flex items-center gap-2 mb-2 pr-7">
                    <span class="text-xs font-semibold uppercase tracking-wider text-UI-primary-light dark:text-UI-primary-dark">
                        {{ $t('tutorial.step', { n: tutorial.index + 1, total: tutorial.total }) }}
                    </span>
                    <span class="flex gap-1" aria-hidden="true">
                        <span v-for="i in tutorial.total" :key="i" class="h-1 rounded-full transition-all duration-300"
                            :class="i - 1 === tutorial.index ? 'w-3 bg-UI-primary-light dark:bg-UI-primary-dark' : 'w-1 bg-UI-text-dark/25 dark:bg-UI-text-light/25'"/>
                    </span>
                </div>
                <button type="button"   :aria-label="$t('tutorial.end')" v-tip="`${$t('tutorial.end')} (Esc)`"
                    class="absolute top-3 right-3 flex-center size-7 rounded-md cursor-pointer opacity-60 transition-300
                        hover:opacity-100 hover:bg-UI-bg-dark/10 dark:hover:bg-UI-bg-light/10
                        focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-UI-primary-light dark:focus-visible:outline-UI-primary-dark"
                    @click="endTutorial(false)">
                    <Icon name="tabler:x" aria-hidden="true" class="text-lg"/>
                </button>

                <!-- CONTENT: text only, [highlights] become spans -->
                <h2 id="tutorial-title" class="text-lg font-semibold leading-snug mb-2">{{ step.title }}</h2>
                <p id="tutorial-text" class="text-sm leading-relaxed opacity-85 mb-4 wrap-break-word">
                    <template v-for="(part, i) in parts" :key="i">
                        <span v-if="part.highlight" class="font-bold text-UI-primary-light dark:text-UI-primary-dark">{{ part.text }}</span>
                        <template v-else>{{ part.text }}</template>
                    </template>
                </p>

                <!-- ACTIONS -->
                <div class="flex items-center gap-2">
                    <button v-if="!isLast" type="button" class="text-xs opacity-60 hover:opacity-100 hover:underline cursor-pointer mr-auto"
                        @click="endTutorial(false)">{{ $t('tutorial.skip') }}</button>
                    <ButtonsButton v-if="tutorial.index > 0" slim outline color="neutral" :class="isLast && 'mr-auto'" @click="prevStep">
                        {{ $t('common.back') }}
                    </ButtonsButton>
                    <ButtonsButton ref="nextButton" slim :class="isLast && tutorial.index === 0 && 'ml-auto'" @click="nextStep">
                        {{ isLast ? $t('tutorial.finish') : $t('tutorial.next') }}
                    </ButtonsButton>
                </div>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
    /* the cut-out: transparent box, its shadow dims everything else; glides between targets */
    .tutorial-hole {
        box-shadow: 0 0 0 200vmax color-mix(in srgb, var(--color-UI-bg-dark) 60%, transparent);
        transition: left 0.45s cubic-bezier(0.65, 0, 0.25, 1), top 0.45s cubic-bezier(0.65, 0, 0.25, 1),
            width 0.45s cubic-bezier(0.65, 0, 0.25, 1), height 0.45s cubic-bezier(0.65, 0, 0.25, 1), border-radius 0.45s ease;
    }

    /* ring: a conic gradient masked to a 2px border, rotated by an animated custom property (no JS per frame) */
    @property --tutorial-angle {
        syntax: '<angle>';
        inherits: false;
        initial-value: 0deg;
    }
    .tutorial-ring {
        padding: 2px;
        background: conic-gradient(from var(--tutorial-angle), transparent 0 55%, var(--color-UI-primary-light) 80%, transparent 100%);
        mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
        animation: tutorial-spin 2.5s linear infinite;
        transition: left 0.45s cubic-bezier(0.65, 0, 0.25, 1), top 0.45s cubic-bezier(0.65, 0, 0.25, 1),
            width 0.45s cubic-bezier(0.65, 0, 0.25, 1), height 0.45s cubic-bezier(0.65, 0, 0.25, 1);
    }
    .dark .tutorial-ring {
        background: conic-gradient(from var(--tutorial-angle), transparent 0 55%, var(--color-UI-primary-dark) 80%, transparent 100%);
    }
    @keyframes tutorial-spin {
        to { --tutorial-angle: 360deg; }
    }

    .tutorial-panel {
        transition: left 0.45s cubic-bezier(0.65, 0, 0.25, 1), top 0.45s cubic-bezier(0.65, 0, 0.25, 1), opacity 0.2s ease;
    }

    /* whole layer fades in / out */
    .tutorial-enter-active, .tutorial-leave-active { transition: opacity 0.3s ease; }
    .tutorial-enter-from, .tutorial-leave-to { opacity: 0; }

    @media (prefers-reduced-motion: reduce) {
        .tutorial-hole, .tutorial-ring, .tutorial-panel { transition: opacity 0.2s ease; }
        .tutorial-ring { animation: none; background: var(--color-UI-primary-light); }
        .dark .tutorial-ring { background: var(--color-UI-primary-dark); }
    }
</style>
