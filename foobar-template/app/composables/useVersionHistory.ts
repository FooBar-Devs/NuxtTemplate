// Open state of the version history dialog, shared app-wide (the quick actions button opens it, the dialog closes it)
const visible = ref(false);

export function useVersionHistory() {
    return {
        visible: readonly(visible),
        open:   () => { visible.value = true; },
        close:  () => { visible.value = false; },
        toggle: () => { visible.value = !visible.value; },
    };
}
