// Bug report dialog visibility (module-level: one dialog for the whole app, see AppReportBugDialog)
const visible = ref(false);

export function useReportBug() {
    return {
        visible: readonly(visible),
        open: () => { visible.value = true; },
        close: () => { visible.value = false; },
        toggle: () => { visible.value = !visible.value; },
    };
}
