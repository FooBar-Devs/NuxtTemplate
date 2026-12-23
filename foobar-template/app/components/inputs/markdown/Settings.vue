<!-- @version-of InputsMarkdown (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // The text settings of shown Markdown in a popover under its button (ContainersSettingsPopover), the same look as the
    // code editor's. They are the user's reading preferences, shared by every Markdown text.
    const props = defineProps({
        anchor: { type: Object as PropType<HTMLElement | null>, default: null, required: false },   // the button it opens under
    });
    const open = defineModel<boolean>('open', { default: false });
    const settings = defineModel<ReadingPreferences>('settings', { required: true });

    const { t } = useI18n();
    const fieldId = useId();   // unique field names

    const KEYS = Object.keys(defaultReadingPreferences) as (keyof ReadingPreferences)[];

    // the interface font (followed when it changes), then every font of the interface, each shown in itself
    const fonts = computed(() => [
        { name: READING_APP_FONT, label: t('ui.markdown.appFont') },
        ...APP_FONTS.map(({ name }) => ({ name, label: name === SYSTEM_FONT ? t('settings.font.system') : name })),
    ].map((font) => ({ ...font, css: readingFontCss(font.name), selected: font.name === settings.value.fontFamily })));
    const changed = computed(() => KEYS.some((key) => settings.value[key] !== defaultReadingPreferences[key]));

    // Changes one setting (the store keeps sizes inside their limits); number fields emit while typing
    function set<K extends keyof ReadingPreferences>(key: K, value: ReadingPreferences[K] | null): void {
        if (value === null || Number.isNaN(value)) return;
        settings.value = { ...settings.value, [key]: value };
    }
</script>

<template>
    <ContainersSettingsPopover v-model:open="open" :anchor="props.anchor" :title="t('ui.markdown.settings')" :changed="changed"
        @reset="settings = { ...defaultReadingPreferences }">
        <div class="flex flex-col gap-2.5 px-4 py-3 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
            <!-- SIZES -->
            <div class="grid grid-cols-2 gap-2">
                <InputsNumber :model-value="settings.fontSize" slim side-arrows :name="`${fieldId}-size`" :round="0" :min="8" :max="40"
                    :label="t('ui.codeEditor.fontSize')" @update:model-value="(value: number | null) => set('fontSize', value)"/>
                <InputsNumber :model-value="settings.lineHeight" slim side-arrows :name="`${fieldId}-line`" :round="1" :increment="0.1" :min="1" :max="3"
                    :label="t('ui.codeEditor.lineHeight')" @update:model-value="(value: number | null) => set('lineHeight', value)"/>
            </div>
            <InputsNumber :model-value="settings.letterSpacing" slim side-arrows :name="`${fieldId}-letters`" :round="1" :increment="0.5" :min="-1" :max="4"
                :label="t('ui.markdown.letterSpacing')" @update:model-value="(value: number | null) => set('letterSpacing', value)"/>

            <!-- FONT -->
            <div class="flex flex-col gap-1">
                <InputsHelpersLabel as="span" slim :label="t('ui.markdown.fontFamily')"/>
                <div role="group" class="grid max-h-44 grid-cols-2 gap-1 overflow-y-auto p-0.5" :aria-label="t('ui.markdown.fontFamily')">
                    <button v-for="font in fonts" :key="font.name" type="button" :aria-pressed="font.selected"
                        class="flex min-w-0 items-center gap-1 rounded-md px-2 py-1 text-left text-xs cursor-pointer outline-none transition-150
                            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        :class="[
                            // the interface font stands alone, above the others
                            { 'col-span-2': font.name === READING_APP_FONT },
                            font.selected
                                ? 'bg-UI-primary-light/10 dark:bg-UI-primary-dark/15 ring-1 ring-UI-primary-light dark:ring-UI-primary-dark'
                                : 'ring-1 ring-UI-bg-dark/10 dark:ring-UI-bg-light/10 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/10',
                        ]"
                        :style="{ fontFamily: font.css }" @click="set('fontFamily', font.name)">
                        <span class="truncate">{{ font.label }}</span>
                        <Icon v-if="font.selected" name="tabler:check" class="ml-auto shrink-0 text-UI-primary-light dark:text-UI-primary-dark" aria-hidden="true"/>
                    </button>
                </div>
            </div>
        </div>
    </ContainersSettingsPopover>
</template>
