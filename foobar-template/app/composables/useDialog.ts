import type { MaybeRefOrGetter } from 'vue';

// Modal dialog behaviour shared by the app dialogs (version history, bug report, bug report preview):
//  - on open, focus moves into the panel (initialFocus, else the first focusable element, else the panel itself)
//  - on close, focus goes back to whatever had it before (usually the button that opened the dialog)
//  - Escape closes and Tab / Shift+Tab stay inside the panel
// Stacked dialogs: only the most recently opened one reacts to the keyboard, so Escape closes one dialog at a time.
//
//     const panel = useTemplateRef<HTMLElement>('panel');
//     useDialog(panel, visible, close);

const FOCUSABLE = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])', 'textarea:not([disabled])',
    'select:not([disabled])', 'iframe', '[tabindex]:not([tabindex="-1"])',
].join(', ');

// ids of the open dialogs, the last one is on top
const openDialogs: symbol[] = [];

export function useDialog(
    panel: Readonly<Ref<HTMLElement | null>>,
    open: MaybeRefOrGetter<boolean>,
    close: () => void,
    options: { initialFocus?: () => HTMLElement | null | undefined } = {},
) {
    const id = Symbol('dialog');
    let returnFocus: HTMLElement | null = null;

    const release = () => {
        const index = openDialogs.indexOf(id);
        if (index !== -1) openDialogs.splice(index, 1);
    };

    const focusables = () => [...(panel.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
        .filter((el) => !el.closest('[inert]'));

    watch(() => toValue(open), async (isOpen) => {
        if (isOpen) {
            returnFocus = document.activeElement as HTMLElement | null;
            openDialogs.push(id);
            await nextTick();
            (options.initialFocus?.() ?? focusables()[0] ?? panel.value)?.focus();
        } else {
            release();
            if (returnFocus?.isConnected) returnFocus.focus();
            returnFocus = null;
        }
    }, { immediate: true });

    onScopeDispose(release);

    useEventListener('keydown', (event: KeyboardEvent) => {
        if (!toValue(open) || openDialogs.at(-1) !== id || !panel.value) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            close();
            return;
        }
        if (event.key !== 'Tab') return;

        const items = focusables();
        if (!items.length) { event.preventDefault(); return; }
        const first = items[0]!, last = items[items.length - 1]!;
        const active = document.activeElement;

        // focus outside the panel (e.g. after a click on the backdrop) comes back in
        if (!panel.value.contains(active)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
        else if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
    });
}
