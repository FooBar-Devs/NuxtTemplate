<!-- @version 1.0.0 (ContainersSettingsPopover, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // A popover with settings under its button: title, reset, close and the settings (the slot, divided into sections by the
    // caller). It stays open while settings change; Escape or a click outside closes it. Used by the code editor, Markdown
    // texts and the console of a coding task.
    const props = defineProps({
        anchor:  { type: Object as PropType<HTMLElement | null>, default: null, required: false },  // the button it opens under
        title:   { type: String, required: true },                                                  // the title, also its name
        changed: { type: Boolean, default: false, required: false },                                // the user changed something (reset is enabled)
    });
    const open = defineModel<boolean>('open', { default: false });
    const emit = defineEmits<{ (e: 'reset'): void }>();

    // own form context: the fields must not join a form the button sits in (e.g. the exam editor)
    useForm();
    const { t } = useI18n();
    const themeStore = useThemeStore();

    const WIDTH = 304;    // px (w-76)
    const GAP = 6;        // px between the button and the popover
    const MARGIN = 8;     // px kept from the window edges

    const popover = ref<HTMLElement | null>(null);
    const position = ref({ top: 0, left: 0, maxHeight: 400 });

    // Places the popover under its button (above when there is more room there), inside the window
    function place(): void {
        if (!props.anchor) return;
        const rect = props.anchor.getBoundingClientRect();
        const below = window.innerHeight - rect.bottom - GAP - MARGIN;
        const above = rect.top - GAP - MARGIN;
        const height = popover.value?.offsetHeight ?? 0;
        const up = height > below && above > below;
        const left = Math.min(Math.max(MARGIN, rect.right - WIDTH), window.innerWidth - WIDTH - MARGIN);
        position.value = up
            ? { top: Math.max(MARGIN, rect.top - GAP - Math.min(height, above)), left, maxHeight: above }
            : { top: rect.bottom + GAP, left, maxHeight: below };
    }

    // Closes the popover; from the keyboard the focus goes back to the button
    function close(returnFocus = false): void {
        open.value = false;
        if (returnFocus) props.anchor?.focus();
    }

    // a press outside the popover and its button closes it (the button toggles it itself)
    onClickOutside(popover, () => close(), { ignore: [computed(() => props.anchor)] });
    useEventListener(window, 'resize', place);
    useEventListener(window, 'scroll', place, { capture: true, passive: true });
    useEventListener(document, 'keydown', (event: KeyboardEvent) => {
        if (open.value && event.key === 'Escape') close(true);
    });

    // placed once it has rendered (its height decides above / below), and focused for the keyboard
    watch(open, async (isOpen) => {
        if (!isOpen) return;
        await nextTick();
        place();
        popover.value?.focus({ preventScroll: true });
    });
</script>

<template>
    <Teleport to="body">
        <Transition enter-from-class="opacity-0 -translate-y-1" leave-to-class="opacity-0 -translate-y-1"
            enter-active-class="transition-150" leave-active-class="transition-150">
            <div v-if="open" ref="popover" role="dialog" tabindex="-1" :aria-label="title"
                class="fixed z-9000 w-76 outline-none"
                :class="[
                    // teleported: outside the app root, so it needs the mode itself
                    { 'dark': themeStore.isDarkMode },
                ]"
                :style="{ top: `${position.top}px`, left: `${position.left}px` }">
                <!-- nearly solid, as it lies over text -->
                <ContainersBlock no-padding class="bg-UI-bg-light/95 dark:bg-UI-bg-dark/95 text-UI-text-dark dark:text-UI-text-light">
                    <div class="flex flex-col overflow-y-auto" :style="{ maxHeight: `${position.maxHeight}px` }">

                        <!-- HEADER: title, reset, close -->
                        <div class="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
                            <p class="text-sm font-semibold">{{ title }}</p>
                            <div class="flex items-center gap-1">
                                <ButtonsButton icon slim outline color="neutral" :disabled="!changed"
                                    :aria-label="t('ui.codeEditor.reset')" v-tip="changed ? t('ui.codeEditor.reset') : t('ui.codeEditor.nothingToReset')"
                                    @click="emit('reset')">
                                    <Icon name="tabler:restore" class="text-base" aria-hidden="true"/>
                                </ButtonsButton>
                                <ButtonsButton icon slim outline color="neutral" :aria-label="t('ui.codeEditor.close')" v-tip="t('ui.codeEditor.close')"
                                    @click="close(true)">
                                    <Icon name="tabler:x" class="text-base" aria-hidden="true"/>
                                </ButtonsButton>
                            </div>
                        </div>

                        <!-- SETTINGS -->
                        <slot/>
                    </div>
                </ContainersBlock>
            </div>
        </Transition>
    </Teleport>
</template>
