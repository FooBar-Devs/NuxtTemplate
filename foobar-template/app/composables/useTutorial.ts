// Guided tours (AppTutorial in app.vue): dims the page, highlights one element per step and explains it.
// Exports are global (auto-imported).
//
//     await startTutorial([
//         { title: 'Dobrodošli', text: 'Kratki obilazak [aplikacije].' },                 // no target: centred
//         { target: '#quick-actions', title: 'Brze akcije', text: '...', placement: 'left' },
//         { target: '#TUTORIAL_settings', title: 'Postavke', text: '...', before: () => { themeStore.settingsOpen = true; } },
//     ], { id: 'app-intro' });
//
// [text] is highlighted; texts are rendered as text, never as HTML.

// #region TYPES

    export type TutorialPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

    export type TutorialStep = {
        target?: string;            // CSS selector ('#id', '[data-x]') or an element id; none = centred dialog, whole page dimmed
        title: string;
        text: string;               // supports [highlights]
        placement?: TutorialPlacement; // dialog side; 'auto' (default) picks the side with room (bottom, top, right, left)
        before?: () => unknown;     // runs (and is awaited) before the step shows: open a panel, switch a tab, ...
        interactive?: boolean;      // the highlighted element stays clickable (default: everything is blocked)
        padding?: number;           // px around the target (default 6)
        optional?: boolean;         // skip the step when the target is missing (e.g. docs-only elements)
    };

    export type TutorialOptions = {
        id?: string;                // remembered as seen when the tour ends (hasSeenTutorial)
    };

// #endregion

// #region STATE

    const steps = shallowRef<TutorialStep[]>([]);
    const index = ref(0);
    const loading = ref(false);     // a step's before() / scrolling is running
    let tourId: string | undefined;
    let finish: ((completed: boolean) => void) | null = null;
    let token = 0;                  // a newer navigation cancels an older one

    // ids of the tours the user has finished or skipped
    const seen = useLocalStorage<string[]>('tutorials-seen', []);

    // read-only view for components
    export const tutorial = reactive({
        active: computed(() => steps.value.length > 0),
        index: computed(() => index.value),
        total: computed(() => steps.value.length),
        step: computed<TutorialStep | null>(() => steps.value[index.value] ?? null),
        loading: computed(() => loading.value),
    });

// #endregion

// #region HELPERS

    // '#id', '.class', '[attr]' ... ⇒ querySelector; anything else is an element id
    export function findTutorialTarget(target?: string): HTMLElement | null {
        if (!target) return null;
        try {
            const element = /^[#.[]/.test(target) ? document.querySelector<HTMLElement>(target) : document.getElementById(target);
            // a target that is not rendered (display: none, e.g. the docs sidebar on small screens) counts as missing
            return element?.getClientRects().length ? element : null;
        } catch {
            return null;
        }
    }

    function inViewport(el: HTMLElement) {
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
    }

    // shows step i (runs before(), skips missing optional targets, scrolls the target into view); direction for skipping
    async function show(i: number, direction: 1 | -1) {
        const current = ++token;
        loading.value = true;

        while (i >= 0 && i < steps.value.length) {
            const step = steps.value[i]!;
            await step.before?.();
            await nextTick();
            if (current !== token) return;

            const element = findTutorialTarget(step.target);
            if (step.target && !element) {
                if (import.meta.dev) console.warn(`[tutorial] target "${step.target}" not found${step.optional ? ', step skipped' : ''}`);
                if (step.optional) { i += direction; continue; }
            }
            if (element && !inViewport(element)) {
                element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
                await wait(0.4);
                if (current !== token) return;
            }

            index.value = i;
            loading.value = false;
            return;
        }

        // ran past the first / last step (all remaining optional steps were missing)
        endTutorial(direction === 1);
    }

// #endregion

// #region API

    // starts a tour (ends a running one); resolves true when finished, false when skipped
    export function startTutorial(tourSteps: TutorialStep[], options: TutorialOptions = {}): Promise<boolean> {
        if (steps.value.length) endTutorial(false);
        return new Promise<boolean>((resolve) => {
            if (!tourSteps.length) return resolve(false);
            steps.value = tourSteps;
            tourId = options.id;
            finish = resolve;
            index.value = 0;
            void show(0, 1);
        });
    }

    export function nextStep() {
        if (!steps.value.length || loading.value) return;
        if (index.value >= steps.value.length - 1) endTutorial(true);
        else void show(index.value + 1, 1);
    }

    export function prevStep() {
        if (!steps.value.length || loading.value || index.value === 0) return;
        void show(index.value - 1, -1);
    }

    // ends the tour: completed = reached the end (false = skipped)
    export function endTutorial(completed = false) {
        if (!steps.value.length) return;
        token++;
        if (tourId && !seen.value.includes(tourId)) seen.value = [...seen.value, tourId];
        steps.value = [];
        index.value = 0;
        loading.value = false;
        tourId = undefined;
        const done = finish;
        finish = null;
        done?.(completed);
    }

    export const hasSeenTutorial = (id: string) => seen.value.includes(id);

    // e.g. the user declined the offer to take a tour
    export function markTutorialSeen(id: string) {
        if (!seen.value.includes(id)) seen.value = [...seen.value, id];
    }

    export function resetSeenTutorials() {
        seen.value = [];
    }

// #endregion
