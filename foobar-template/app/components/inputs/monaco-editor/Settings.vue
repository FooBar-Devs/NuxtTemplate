<!-- @version-of InputsMonacoEditorWrapper (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // The code editor's settings in a popover under its button (ContainersSettingsPopover). Sizes are typed numbers,
    // switches are toggles, grouped into Text, Indentation, Display and Editing. Changes apply to every
    // code editor (useCodeEditorSettings) and a reset brings each editor's defaults back.
    defineProps({
        anchor:   { type: Object as PropType<HTMLElement | null>,         default: null, required: false }, // the button it opens under
        settings: { type: Object as PropType<CodeEditorSettings>,         required: true },                 // the editor's current settings
        changed:  { type: Boolean,                                        default: false, required: false }, // the user changed something (reset is enabled)
    });
    const open = defineModel<boolean>('open', { default: false });
    const emit = defineEmits<{
        (e: 'set', key: keyof CodeEditorSettings, value: CodeEditorSettings[keyof CodeEditorSettings]): void;
        (e: 'reset'): void;
    }>();

    const { t } = useI18n();

    type ToggleKey = { [K in keyof CodeEditorSettings]: CodeEditorSettings[K] extends boolean ? K : never }[keyof CodeEditorSettings];

    const WHITESPACE: CodeEditorWhitespace[] = ['none', 'boundary', 'all'];
    const SECTIONS: { key: string; toggles: ToggleKey[] }[] = [
        { key: 'text', toggles: [] },
        { key: 'indentation', toggles: ['insertSpaces', 'indentGuides'] },
        { key: 'display', toggles: ['wordWrap', 'lineNumbers', 'minimap', 'folding'] },
        { key: 'editing', toggles: ['autoClose', 'suggestions', 'formatOnType', 'formatOnPaste'] },
    ];

    const whitespaceTabs = computed(() => WHITESPACE.map((value) => ({ value, label: t(`ui.codeEditor.whitespace.${value}`) })));

    // Number fields emit while typing; only whole steps inside the limits are kept
    function setNumber(key: 'fontSize' | 'lineHeight' | 'tabSize', value: number | null): void {
        if (value === null || Number.isNaN(value)) return;
        const { min, max } = CODE_EDITOR_LIMITS[key];
        emit('set', key, Math.min(max, Math.max(min, value)));
    }
</script>

<template>
    <ContainersSettingsPopover v-model:open="open" :anchor="anchor" :title="t('ui.codeEditor.settings')" :changed="changed" @reset="emit('reset')">
        <!-- SECTIONS -->
        <section v-for="section in SECTIONS" :key="section.key"
            class="flex flex-col gap-2.5 px-4 py-3 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
            <p class="text-2xs font-semibold uppercase tracking-wider opacity-60">{{ t(`ui.codeEditor.sections.${section.key}`) }}</p>

            <!-- TEXT: font size and line height -->
            <div v-if="section.key === 'text'" class="grid grid-cols-2 gap-2">
                <InputsNumber :model-value="settings.fontSize" slim side-arrows name="codeEditorFontSize" :round="0"
                    :min="CODE_EDITOR_LIMITS.fontSize.min" :max="CODE_EDITOR_LIMITS.fontSize.max"
                    :label="t('ui.codeEditor.fontSize')" @update:model-value="(value: number | null) => setNumber('fontSize', value)"/>
                <InputsNumber :model-value="settings.lineHeight" slim side-arrows name="codeEditorLineHeight" :round="1" :increment="0.1"
                    :min="CODE_EDITOR_LIMITS.lineHeight.min" :max="CODE_EDITOR_LIMITS.lineHeight.max"
                    :label="t('ui.codeEditor.lineHeight')" @update:model-value="(value: number | null) => setNumber('lineHeight', value)"/>
            </div>

            <!-- INDENTATION: tab size -->
            <InputsNumber v-if="section.key === 'indentation'" :model-value="settings.tabSize" slim side-arrows name="codeEditorTabSize"
                :round="0" :min="CODE_EDITOR_LIMITS.tabSize.min" :max="CODE_EDITOR_LIMITS.tabSize.max" class="w-1/2 pr-1"
                :label="t('ui.codeEditor.tabSize')" @update:model-value="(value: number | null) => setNumber('tabSize', value)"/>

            <!-- DISPLAY: whitespace -->
            <div v-if="section.key === 'display'" class="flex flex-col gap-1">
                <InputsHelpersLabel as="span" slim :label="t('ui.codeEditor.renderWhitespace')"/>
                <ButtonsTabs :model-value="settings.renderWhitespace" :tabs="whitespaceTabs" slim stretch
                    :label="t('ui.codeEditor.renderWhitespace')"
                    @update:model-value="(value) => emit('set', 'renderWhitespace', value as CodeEditorWhitespace)"/>
            </div>

            <!-- SWITCHES -->
            <InputsCheckBox v-for="key in section.toggles" :key="key" :model-value="settings[key]" toggle slim
                :name="`codeEditor-${key}`" :label="t(`ui.codeEditor.${key}`)"
                @update:model-value="(value: boolean) => emit('set', key, value)"/>
        </section>
    </ContainersSettingsPopover>
</template>
