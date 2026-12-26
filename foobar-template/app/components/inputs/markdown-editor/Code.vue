<!-- @version-of InputsMarkdownEditor (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // The code view of InputsMarkdownEditor: Markdown and raw HTML in Monaco, with a formatting toolbar. Embedded images show
    // as short tokens.
    import type { editor as MonacoEditor } from 'monaco-editor';
    import type { MarkdownFormat } from '~/utils/inputs/markdownFormat';
    import type { MarkdownTextColor } from '~/utils/inputs/markdownColors';

    interface ToolbarAction { format: MarkdownFormat; icon: string; label: string; shortcut?: string }

    const props = defineProps({
        readonly: { type: Boolean, default: false, required: false },                                                   // not changeable (toolbar hidden)
        onImage:  { type: Function as PropType<(file: File) => Promise<string>>, default: undefined, required: false }, // turns an added image into its data URL; none = no images
        maxlength: { type: Number, default: -1, required: false },                                                       // the Markdown's most characters (images included); -1 = no limit
    });

    const model = defineModel<string>({ default: '' });

    const { t } = useI18n();

    const monacoRef = ref<{ editorInstance: MonacoEditor.IStandaloneCodeEditor | null } | null>(null);
    const fileInput = ref<HTMLInputElement | null>(null);

    // token -> data URL of the images shown as tokens in the code view (kept, so a token stays the same image)
    const embeddedImages = new Map<string, string>();

    // the code view's toolbar, in groups like the visual editor's tools (the tooltip names the shortcut where there is one)
    const toolbar = computed<ToolbarAction[][]>(() => [
        [
            { format: 'bold', icon: 'tabler:bold', label: t('ui.markdownEditor.bold'), shortcut: 'Ctrl+B' },
            { format: 'italic', icon: 'tabler:italic', label: t('ui.markdownEditor.italic'), shortcut: 'Ctrl+I' },
            { format: 'strikethrough', icon: 'tabler:strikethrough', label: t('ui.markdownEditor.strikethrough') },
            { format: 'code', icon: 'tabler:code', label: t('ui.markdownEditor.code') },
            { format: 'link', icon: 'tabler:link', label: t('ui.markdownEditor.link'), shortcut: 'Ctrl+K' },
        ],
        [
            { format: 'heading1', icon: 'tabler:h-1', label: t('ui.markdownEditor.visual.h1') },
            { format: 'heading2', icon: 'tabler:h-2', label: t('ui.markdownEditor.visual.h2') },
            { format: 'heading3', icon: 'tabler:h-3', label: t('ui.markdownEditor.visual.h3') },
            { format: 'quote', icon: 'tabler:quote', label: t('ui.markdownEditor.visual.quote') },
        ],
        [
            { format: 'bulletList', icon: 'tabler:list', label: t('ui.markdownEditor.bulletList') },
            { format: 'numberedList', icon: 'tabler:list-numbers', label: t('ui.markdownEditor.numberedList') },
        ],
        [
            { format: 'codeBlock', icon: 'tabler:source-code', label: t('ui.markdownEditor.visual.codeBlock') },
            { format: 'table', icon: 'tabler:table', label: t('ui.markdownEditor.visual.table') },
            { format: 'divider', icon: 'tabler:separator-horizontal', label: t('ui.markdownEditor.visual.divider') },
        ],
    ]);

    // the colour menu of the code view (theme colours, and none)
    const COLOR_ICON = 'tabler:circle-filled';
    const colorMenu = computed<ContextMenuItem[]>(() => [
        ...MARKDOWN_TEXT_COLORS.map((color): ContextMenuItem => ({
            label: t(`ui.markdownEditor.colors.${color}`), icon: COLOR_ICON, color, action: () => colorSelection(color),
        })),
        { type: 'separator' },
        { label: t('ui.markdownEditor.noColor'), icon: 'tabler:circle-off', action: () => colorSelection(null) },
    ]);

    // the code view's text: embedded images as short tokens, put back on every change
    const codeText = computed({
        get: () => maskEmbeddedImages(model.value ?? '', embeddedImages).text,
        set: (value: string) => { model.value = unmaskEmbeddedImages(value, embeddedImages); },
    });

    // the limit in the code view: the Markdown's, less what the images hidden behind their tokens take
    const codeLimit = computed(() => props.maxlength < 0 ? -1 : Math.max(0, props.maxlength - ((model.value ?? '').length - codeText.value.length)));

    // Returns the code view's Monaco editor and its model, when it is shown
    function getCodeEditor() {
        const instance = monacoRef.value?.editorInstance;
        const editor = instance ? toRaw(instance) : null; // never call Monaco through a reactive proxy
        const editorModel = editor?.getModel() ?? null;
        return editor && editorModel ? { editor, editorModel } : null;
    }

    // Replaces the code view's text as one undoable edit and selects [start, end)
    function replaceCode(text: string, start: number, end: number) {
        const code = getCodeEditor();
        if (!code) return;
        const { editor, editorModel } = code;
        editor.executeEdits('markdown-toolbar', [{ range: editorModel.getFullModelRange(), text, forceMoveMarkers: true }]);
        const from = editorModel.getPositionAt(start);
        const to = editorModel.getPositionAt(end);
        editor.setSelection({ startLineNumber: from.lineNumber, startColumn: from.column, endLineNumber: to.lineNumber, endColumn: to.column });
        editor.focus();
    }

    // Formats the code view's selection
    function format(action: MarkdownFormat) {
        const code = getCodeEditor();
        if (!code || props.readonly) return;
        const { editor, editorModel } = code;
        const selection = editor.getSelection();
        if (!selection) return;

        const edit = applyMarkdownFormat(editorModel.getValue(), editorModel.getOffsetAt(selection.getStartPosition()),
            editorModel.getOffsetAt(selection.getEndPosition()), action, {
                placeholder: t('ui.markdownEditor.placeholderText'),
                linkUrl: 'https://',
                column: t('ui.markdownEditor.column'),
            });
        replaceCode(edit.text, edit.selectionStart, edit.selectionEnd);
    }

    // Colours the code view's selection (null removes the colour)
    function colorSelection(color: MarkdownTextColor | null) {
        const code = getCodeEditor();
        if (!code || props.readonly) return;
        const { editor, editorModel } = code;
        const selection = editor.getSelection();
        if (!selection) return;

        const edit = applyMarkdownColor(editorModel.getValue(), editorModel.getOffsetAt(selection.getStartPosition()),
            editorModel.getOffsetAt(selection.getEndPosition()), color, t('ui.markdownEditor.placeholderText'));
        replaceCode(edit.text, edit.selectionStart, edit.selectionEnd);
    }

    // Inserts a chosen image file at the code view's cursor (as a token, the data goes into the value)
    async function insertImageFile(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        const code = getCodeEditor();
        if (!file || !code) return;

        const data = await props.onImage?.(file).catch(() => null);
        if (!data) return;

        const { editor, editorModel } = code;
        const token = maskEmbeddedImages(data, embeddedImages).text;
        const selection = editor.getSelection();
        const start = selection ? editorModel.getOffsetAt(selection.getStartPosition()) : editorModel.getValueLength();
        const end = selection ? editorModel.getOffsetAt(selection.getEndPosition()) : start;
        const value = editorModel.getValue();
        const alt = value.slice(start, end) || t('ui.markdownEditor.imageAlt');
        const image = `![${alt}](${token})`;
        replaceCode(value.slice(0, start) + image + value.slice(end), start + 2, start + 2 + alt.length);
    }

    // Wires the shortcuts on a code view editor: Ctrl/Cmd + B, I, K
    function bindShortcuts(editor: MonacoEditor.IStandaloneCodeEditor) {
        editor.onKeyDown((event) => {
            const keyEvent = event.browserEvent;
            if (!(keyEvent.ctrlKey || keyEvent.metaKey) || keyEvent.altKey || keyEvent.shiftKey) return;
            const shortcuts: Record<string, MarkdownFormat> = { b: 'bold', i: 'italic', k: 'link' };
            const action = shortcuts[(keyEvent.key ?? '').toLowerCase()];
            if (!action) return;
            event.preventDefault();
            event.stopPropagation();
            format(action);
        });
    }

    // Tooltip of a toolbar button: its name and shortcut
    function actionTip(action: ToolbarAction): string {
        return action.shortcut ? t('ui.markdownEditor.withShortcut', { action: action.label, shortcut: action.shortcut }) : action.label;
    }

    // Monaco loads asynchronously: bind the shortcuts when its editor appears (a new one on every visit of the tab)
    watch(() => monacoRef.value?.editorInstance, (editor) => { if (editor) bindShortcuts(toRaw(editor)); });
</script>

<template>
    <div class="flex wh-full min-h-0 flex-col">
        <div v-if="!readonly" role="toolbar" :aria-label="$t('ui.markdownEditor.toolbar')" class="panel-toolbar">
            <template v-for="(group, groupIndex) in toolbar" :key="groupIndex">
                <ButtonsButton v-for="action in group" :key="action.format" icon slim outline color="neutral"
                    :aria-label="action.label" v-tip="actionTip(action)" @mousedown.prevent @click="format(action.format)">
                    <Icon :name="action.icon" class="text-base" aria-hidden="true"/>
                </ButtonsButton>
                <!-- the colour menu after the text formats -->
                <ButtonsButton v-if="groupIndex === 0" icon slim outline color="neutral" :aria-label="$t('ui.markdownEditor.color')"
                    v-tip="$t('ui.markdownEditor.color')" aria-haspopup="menu" @mousedown.prevent
                    @click="openContextMenu($event.currentTarget as HTMLElement, colorMenu, { label: $t('ui.markdownEditor.color') })">
                    <Icon name="tabler:palette" class="text-base" aria-hidden="true"/>
                </ButtonsButton>
                <span v-if="groupIndex < toolbar.length - 1" class="mx-0.5 h-5 w-px bg-UI-bg-dark/15 dark:bg-UI-bg-light/15" aria-hidden="true"/>
            </template>
            <ButtonsButton v-if="onImage" icon slim outline color="neutral" :aria-label="$t('ui.markdownEditor.image')"
                v-tip="$t('ui.markdownEditor.image')" @mousedown.prevent @click="fileInput?.click()">
                <Icon name="tabler:photo" class="text-base" aria-hidden="true"/>
            </ButtonsButton>
            <input v-if="onImage" ref="fileInput" type="file" accept="image/*" class="hidden" @change="insertImageFile"/>
        </div>
        <div class="min-h-0 flex-1">
            <InputsMonacoEditorWrapper ref="monacoRef" v-model="codeText" language="markdown" show-settings blend :maxlength="codeLimit"
                word-wrap="on" :line-numbers="false" :options="{ readOnly: readonly, minimap: { enabled: false }, tabSize: 2 }"/>
        </div>
    </div>
</template>
