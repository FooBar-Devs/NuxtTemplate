// Field name/id for inputs: the given name, or a unique generated one when it is missing.
// Without this, every unnamed input on a page would share one id and one vee-validate field
// (they would mirror each other's value and labels could point at the wrong input).
export function useFieldName(name: () => string | undefined, component: string) {
    const fallback = useId();

    if (import.meta.dev && !name())
        console.warn(`[${component}] missing "name" prop, using generated "${fallback}". Pass a name so the form field is stable.`);

    return computed(() => name() || fallback);
}
