<!-- @version 1.0.1 (InputsMonacoEditorWrapper, see utils/componentVersions.ts) -->
<script lang="ts" setup>
    // Monaco code editor (nuxt-monaco-editor) with a settings popover (font, indentation, display, editing; shared by all
    // editors), a length limit with a counter, Ctrl + wheel zoom and closing HTML tags.
    import * as monaco from 'monaco-editor';
    import type { ComponentPublicInstance } from 'vue';

    const themeStore = useThemeStore();
    const { t } = useI18n();

    // shallow: a deep reactive proxy around Monaco makes every call walk its object graph (the page freezes)
    const editorInstance = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null);

    const props = defineProps({
        modelValue: {
            type: String,
            required: true,
        },
        // Monaco's language (javascript, html, css, markdown…)
        language: {
            type: String,
            default: 'javascript',
        },
        lineNumbers: {
            type: Boolean,
            default: true,
        },
        blend: {
            type: Boolean,
            default: false,
        },
        showSettings: { type: Boolean, default: false },
        // the most characters the text may have (an edit past it is shortened to fit, or undone); -1 = no limit
        maxlength: { type: Number, default: -1, required: false },
        wordWrap: {
            type: String as PropType<'off' | 'on' | 'wordWrapColumn' | 'bounded' | undefined>,
            default: "off",
        },
        options: {
            type: Object as PropType<monaco.editor.IStandaloneEditorConstructionOptions>,
            default: () => ({
                tabSize: 2,
                insertSpaces: true,
                autoIndent: 'full',
                formatOnPaste: true,
                formatOnType: true,
                minimap: { enabled: false },
            }),
        },
    });

    // the counter shows from this share of maxlength
    const COUNTER_FROM = 0.9;

    const settingsButton = ref<ComponentPublicInstance | null>(null);
    const settingsOpen = ref(false);
    // the text's length, and whether an edit was just cut short by maxlength (the counter says so for a moment)
    const textLength = ref(props.modelValue.length);
    const refused = ref(false);
    let refusedTimer: ReturnType<typeof setTimeout> | null = null;

    // the counter near and at the limit
    const showCounter = computed(() => props.maxlength > 0 && (refused.value || textLength.value >= props.maxlength * COUNTER_FROM));
    const atLimit = computed(() => props.maxlength > 0 && textLength.value >= props.maxlength);

    // the shared settings on top of this editor's defaults (its props)
    const { settings, isChanged, setSetting, resetSettings } = useCodeEditorSettings(() => ({
        wordWrap: (props.wordWrap ?? 'off') !== 'off',
        lineNumbers: props.lineNumbers,
        ...(props.options.tabSize !== undefined ? { tabSize: props.options.tabSize } : {}),
        ...(props.options.insertSpaces !== undefined ? { insertSpaces: props.options.insertSpaces } : {}),
        ...(props.options.formatOnType !== undefined ? { formatOnType: props.options.formatOnType } : {}),
        ...(props.options.formatOnPaste !== undefined ? { formatOnPaste: props.options.formatOnPaste } : {}),
        ...(props.options.minimap?.enabled !== undefined ? { minimap: props.options.minimap.enabled } : {}),
    }));
    const monacoLanguage = computed(() => props.language);

    // the settings button's element, where the popover opens
    const settingsAnchor = computed(() => (settingsButton.value?.$el as HTMLElement | undefined) ?? null);
    // Monaco options: the given ones, then the settings, then the theme
    const editorOptions = computed(() => ({
        ...props.options,
        ...codeEditorOptions(settings.value),
        theme: themeStore.isDarkMode ? 'vs-dark' : 'vs',
    }));

    // Changes one setting from the popover (every editor follows)
    function changeSetting(key: keyof CodeEditorSettings, value: CodeEditorSettings[keyof CodeEditorSettings]): void {
        setSetting(key, value as never);
    }

    
    defineExpose({
        editorInstance
    })

    const emit = defineEmits<{
        (e: 'update:modelValue', value: string): void;
        (e: 'onMounted'): void;
    }>();

    const value = ref(props.modelValue);

    watch(() => props.modelValue,
        (newValue) => {
            value.value = newValue;
        }
    );

    // Typing the > of an HTML opening tag adds its closing tag after the cursor
    function autoCloseTag(editor: monaco.editor.IStandaloneCodeEditor, event: monaco.editor.IModelContentChangedEvent): void {
        if (monacoLanguage.value !== 'html' || !settings.value.autoClose) return;
        if (event.isUndoing || event.isRedoing || event.isFlush || event.changes.length !== 1) return;
        const change = event.changes[0]!;
        if (change.text !== '>' || change.rangeLength !== 0) return;
        const model = editor.getModel();
        if (!model) return;
        const offset = change.rangeOffset + 1;
        const text = model.getValue();
        const closing = closingTagFor(text.slice(0, offset), text.slice(offset));
        if (!closing) return;
        const at = model.getPositionAt(offset);
        const cursor = new monaco.Selection(at.lineNumber, at.column, at.lineNumber, at.column);
        editor.executeEdits('auto-close-tag', [{ range: cursor, text: closing }], [cursor]);
    }

    // Shows for a moment that an edit was cut short by maxlength
    function flashRefused(): void {
        refused.value = true;
        if (refusedTimer) clearTimeout(refusedTimer);
        refusedTimer = setTimeout(() => { refused.value = false; refusedTimer = null; }, 3000);
    }

    // Keeps the text within maxlength: an edit past it keeps as much of its new text as fits (like a textarea), and an
    // edit that can not be shortened (several cursors, undo, redo) is undone; a text set from outside stays as it is
    function guardLength(editor: monaco.editor.IStandaloneCodeEditor, event: monaco.editor.IModelContentChangedEvent): void {
        const model = editor.getModel();
        if (!model) return;
        textLength.value = model.getValueLength();
        const over = textLength.value - props.maxlength;
        if (props.maxlength < 0 || over <= 0 || event.isFlush) return;
        flashRefused();
        const change = event.changes.length === 1 ? event.changes[0]! : null;
        // Monaco ignores an undo while it is still handling an edit: it comes right after
        if (!change || event.isUndoing || event.isRedoing || change.text.length < over) {
            queueMicrotask(() => editor.trigger('maxlength', 'undo', null));
            return;
        }
        const start = model.getPositionAt(change.rangeOffset);
        const end = model.getPositionAt(change.rangeOffset + change.text.length);
        const kept = change.text.slice(0, change.text.length - over);
        const at = model.getPositionAt(change.rangeOffset + kept.length);
        model.pushEditOperations(editor.getSelections(), [{ range: monaco.Range.fromPositions(start, end), text: kept }],
            () => [new monaco.Selection(at.lineNumber, at.column, at.lineNumber, at.column)]);
    }

    // Wires the loaded editor: the length limit, Markdown emphasis on *, closing HTML tags, Ctrl + wheel zoom and v-model
    function onEditorLoad(editor: monaco.editor.IStandaloneCodeEditor) {
        editorInstance.value = editor;
        // first, so the other listeners see the text within the limit
        editor.onDidChangeModelContent((event) => guardLength(editor, event));
        
        editor.onKeyDown((event) => {
            if (event.browserEvent.key === '*' && props.language=='markdown') {
                const selection = editor.getSelection();
                if (selection == null) return;
                if (!selection || selection.isEmpty()) {
                    return;
                }

                const selectedText = editor.getModel()?.getValueInRange(selection);
                if (!selectedText) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const newText = `*${selectedText}*`;

                editor.executeEdits('markdown-bold-shortcut', [
                    {
                        range: selection,
                        text: newText,
                        forceMoveMarkers: true,
                    },
                ]);

                const newSelection = new monaco.Range(
                    selection.startLineNumber,
                    selection.startColumn,
                    selection.endLineNumber,
                    selection.endColumn + 2
                );
                editor.setSelection(newSelection);
            }
        });

        editor.onDidChangeModelContent((event) => autoCloseTag(editor, event));
        editor.onDidChangeModelContent(() => emit('update:modelValue', editor.getValue()));

        const editorDomNode = editor.getDomNode();
        if (!editorDomNode) return;
        editorDomNode.addEventListener('wheel', handleFontSizeChange);
        editorDomNode.addEventListener('keydown', handleCtrlKeyPress);
        editorDomNode.addEventListener('keyup', handleCtrlKeyRelease);
    }

    onMounted(()=>emit('onMounted'))
    onBeforeUnmount(() => {
        if (refusedTimer) clearTimeout(refusedTimer);
    });

    // Ctrl + wheel changes the font size
    function handleFontSizeChange(event : WheelEvent) : void {            
        if (event.ctrlKey) {
            event.preventDefault();
            
            const delta = event.deltaY > 0 ? -1 : 1;
            const { min, max } = CODE_EDITOR_LIMITS.fontSize;
            setSetting('fontSize', Math.max(min, Math.min(max, settings.value.fontSize + delta)));
        }
    }

    // While Ctrl is held the wheel zooms instead of scrolling
    function handleCtrlKeyPress(event : KeyboardEvent) : void {
        if (event.ctrlKey && editorInstance.value) editorInstance.value.updateOptions({ scrollbar: { handleMouseWheel: false } });
    }

    // Ctrl released: the wheel scrolls again
    function handleCtrlKeyRelease(event : KeyboardEvent) : void {
        if (!event.ctrlKey && editorInstance.value) editorInstance.value.updateOptions({ scrollbar: { handleMouseWheel: true } });
    }
</script>

<template>
    <!-- focused: the primary ring of the other inputs, on a layer over the editor (Monaco's content would cover an inset ring) -->
    <div class="relative wh-full overflow-hidden rounded-md
            after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:ring-inset after:pointer-events-none after:transition-300
            focus-within:after:ring-2 focus-within:after:ring-UI-primary-light dark:focus-within:after:ring-UI-primary-dark"
        :class="{ 'monaco-blend': blend }">

        <MonacoEditor
            class="wh-full overflow-hidden"
            :class="{ 'bg-UI-bg-light dark:bg-UI-bg-dark' : !blend }"
            v-model="value"
            :value="modelValue"
            :lang="monacoLanguage"
            :options="editorOptions"
            @update:value="(val : string) => emit('update:modelValue', val)"
            @load="onEditorLoad"
        />

        <!-- SETTINGS BUTTON (opens the app context menu) -->
        <div v-if="showSettings" class="absolute top-1 right-4 z-20 flex">
            <ButtonsButton ref="settingsButton" icon slim outline
                :aria-label="t('ui.codeEditor.settings')" aria-haspopup="dialog" :aria-expanded="settingsOpen"
                v-tip="t('ui.codeEditor.settings')" @click="settingsOpen = !settingsOpen">
                <Icon name="tabler:settings" class="text-base" aria-hidden="true"/>
            </ButtonsButton>
        </div>

        <!-- LENGTH COUNTER (near and at maxlength) -->
        <Transition name="counter">
            <div v-if="showCounter" role="status" class="absolute right-4 bottom-1 z-20 flex items-center gap-1 rounded-md px-1.5 py-0.5
                text-2xs tabular-nums backdrop-blur-sm bg-UI-bg-light/80 dark:bg-UI-bg-dark/80 shadow-dark dark:shadow-light"
                :class="atLimit ? 'font-bold text-UI-error-light dark:text-UI-error-dark' : 'text-UI-text-dark/70 dark:text-UI-text-light/70'">
                <span v-if="refused">{{ t('ui.codeEditor.tooLong', { max: maxlength.toLocaleString(intlLocale()) }) }}</span>
                <span v-else>{{ textLength.toLocaleString(intlLocale()) }} / {{ maxlength.toLocaleString(intlLocale()) }}</span>
            </div>
        </Transition>

        <slot/>

        <!-- SETTINGS POPOVER (teleported) -->
        <InputsMonacoEditorSettings v-if="showSettings" v-model:open="settingsOpen" :anchor="settingsAnchor" :settings="settings"
            :changed="isChanged" @set="changeSetting" @reset="resetSettings"/>

    </div>
</template>

<style scoped>
.counter-enter-active, .counter-leave-active { transition: opacity 150ms ease; }
.counter-enter-from, .counter-leave-to { opacity: 0; }

/* Monaco's own focus outline (its blue focusBorder): the wrapper shows the app's ring instead */
:deep(.monaco-editor) { outline: none !important; }

.monaco-blend :deep(.monaco-editor),
.monaco-blend :deep(.monaco-editor .margin),
.monaco-blend :deep(.monaco-editor .monaco-editor-background) {
    background-color: transparent !important;
}
</style>