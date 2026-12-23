<!-- @version-of InputsMarkdownEditor -->
<script setup lang="ts">
    // Visual Markdown editing (Milkdown Crepe): text, lists, tables and images are edited where they are shown, the value
    // stays Markdown. preserveSource keeps the author's own Markdown (and raw HTML) for the blocks that were not edited.
    // Added to Crepe: text colours (theme colours, in the selection toolbar) and raw HTML shown as it renders.
    import { Crepe, CrepeFeature } from '@milkdown/crepe';
    import '@milkdown/crepe/theme/common/style.css';
    import type { MarkdownTextColor } from '~/utils/inputs/markdownColors';
    import type { Ctx as CrepeCtx } from '@milkdown/kit/ctx';
    import type { ToolbarFeatureConfig } from '@milkdown/crepe/feature/toolbar';
    import { editorViewCtx, serializerCtx } from '@milkdown/kit/core';
    import { Plugin, PluginKey, TextSelection } from '@milkdown/kit/prose/state';
    import { $prose } from '@milkdown/kit/utils';

    type ToolbarBuilder = Parameters<NonNullable<ToolbarFeatureConfig['buildToolbar']>>[0];

    const props = defineProps({
        modelValue:  { type: String,  default: '',    required: false }, // Markdown (images as data URLs)
        placeholder: { type: String,  default: '',    required: false }, // shown in an empty editor
        readonly:    { type: Boolean, default: false, required: false }, // visible, not editable
        // turns a dropped / pasted / chosen image file into the URL written into the Markdown (rejects to refuse it)
        onImage:     { type: Function as PropType<(file: File) => Promise<string>>, default: null, required: false },
        maxlength:   { type: Number,  default: -1,    required: false }, // the Markdown's most characters (images included); -1 = no limit
    });

    const emit = defineEmits<{
        (e: 'update:modelValue', value: string): void;
        (e: 'limit'): void; // an edit was refused: the Markdown would be longer than maxlength
    }>();

    const { t } = useI18n();
    const themeStore = useThemeStore();

    const rootRef = ref<HTMLElement | null>(null);
    let crepe: Crepe | null = null;
    let lastMarkdown = props.modelValue; // the last value either side knows, so echoes are not set back
    let settingOutside = false;          // a value from outside is being set: it is not refused

    // Refuses an edit that would make the Markdown longer than maxlength; a text already past it can still get shorter
    const lengthGuard = $prose((ctx) => new Plugin({
        key: new PluginKey('markdown-length'),
        filterTransaction: (tr) => {
            if (!tr.docChanged || props.maxlength < 0 || settingOutside) return true;
            const length = ctx.get(serializerCtx)(tr.doc).length;
            if (length <= props.maxlength || length <= lastMarkdown.length) return true;
            emit('limit');
            return false;
        },
    }));

    // a colour swatch for the selection toolbar (an SVG string, the way Crepe takes icons)
    const swatch = (color: MarkdownTextColor) =>
        `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="6" class="md-swatch md-swatch-${color}"/></svg>`;
    // Tabler circle-off; fill="none" on the shapes, because Crepe fills the toolbar's svgs
    const NO_COLOR_ICON = '<svg viewBox="0 0 24 24" width="24" height="24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        + '<path d="M20.042 16.045a9 9 0 0 0 -12.087 -12.087m-2.318 1.677a9 9 0 1 0 12.725 12.73"/><path d="M3 3l18 18"/></g></svg>';

    // Uploads an image through onImage (a file the editor can not take stays out)
    async function uploadImage(file: File): Promise<string> {
        if (!props.onImage) throw new Error('images are not enabled');
        return props.onImage(file);
    }

    // Crepe's texts in the app language (Latex, AI and the top bar are off, so their texts are not needed)
    function crepeTexts() {
        const label = (key: string) => ({ label: t(`ui.markdownEditor.visual.${key}`) });
        return {
            [CrepeFeature.Placeholder]: { text: props.placeholder || t('ui.markdownEditor.visual.placeholder'), mode: 'doc' as const },
            [CrepeFeature.LinkTooltip]: { inputPlaceholder: t('ui.markdownEditor.visual.linkPlaceholder') },
            [CrepeFeature.ImageBlock]: {
                onUpload: uploadImage,
                inlineUploadButton: t('ui.markdownEditor.visual.upload'),
                inlineUploadPlaceholderText: t('ui.markdownEditor.visual.orPasteLink'),
                blockUploadButton: t('ui.markdownEditor.visual.uploadFile'),
                blockUploadPlaceholderText: t('ui.markdownEditor.visual.orPasteLink'),
                blockConfirmButton: t('ui.markdownEditor.visual.confirm'),
                blockCaptionPlaceholderText: t('ui.markdownEditor.visual.caption'),
            },
            [CrepeFeature.Toolbar]: {
                boldLabel: t('ui.markdownEditor.bold'),
                italicLabel: t('ui.markdownEditor.italic'),
                strikethroughLabel: t('ui.markdownEditor.strikethrough'),
                codeLabel: t('ui.markdownEditor.code'),
                linkLabel: t('ui.markdownEditor.link'),
                // a swatch per theme colour, and one that removes the colour
                buildToolbar: (builder: ToolbarBuilder) => {
                    const group = builder.addGroup('color', t('ui.markdownEditor.color'));
                    for (const color of MARKDOWN_TEXT_COLORS) {
                        group.addItem(`color-${color}`, {
                            icon: swatch(color),
                            label: t(`ui.markdownEditor.colors.${color}`),
                            active: () => false,
                            onRun: (ctx: CrepeCtx) => setTextColor(ctx, color),
                        });
                    }
                    group.addItem('color-none', {
                        icon: NO_COLOR_ICON,
                        label: t('ui.markdownEditor.noColor'),
                        active: () => false,
                        onRun: (ctx: CrepeCtx) => setTextColor(ctx, null),
                    });
                },
            },
            [CrepeFeature.BlockEdit]: {
                // fixed: the menu is not clipped by the scrolling panel around the editor
                slashMenu: { floatingUIOptions: { strategy: 'fixed' as const } },
                // close to the text, so the handle stays inside the panel
                blockHandle: { floatingUIOptions: { strategy: 'fixed' as const }, getOffset: () => 6 },
                textGroup: {
                    ...label('textGroup'),
                    text: label('paragraph'), h1: label('h1'), h2: label('h2'), h3: label('h3'),
                    h4: null, h5: null, h6: null,
                    quote: label('quote'), divider: label('divider'),
                },
                listGroup: { ...label('listGroup'), bulletList: label('bulletList'), orderedList: label('orderedList'), taskList: null },
                advancedGroup: { ...label('advancedGroup'), image: label('image'), codeBlock: label('codeBlock'), table: label('table'), math: null },
            },
        };
    }

    // Creates the editor with the current value
    async function createEditor() {
        if (!rootRef.value) return;
        crepe = new Crepe({
            root: rootRef.value,
            defaultValue: props.modelValue,
            preserveSource: true,
            features: {
                [CrepeFeature.Latex]: false,
                [CrepeFeature.AI]: false,
                [CrepeFeature.TopBar]: false,
                [CrepeFeature.CodeMirror]: false, // code blocks stay plain (CodeMirror with every language is heavy)
            },
            featureConfigs: crepeTexts(),
        });
        crepe.editor.use(remarkTextColor).use(textColorSchema).use(htmlView).use(codeHighlight).use(lengthGuard);
        crepe.on((listener) => {
            listener.markdownUpdated((_ctx, markdown) => {
                if (markdown === lastMarkdown) return;
                lastMarkdown = markdown;
                emit('update:modelValue', markdown);
            });
        });
        await crepe.create();
        crepe.setReadonly(props.readonly);
    }

    // Leaving the editor collapses its selection, so the selection toolbar closes (Crepe only follows the selection)
    function onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        if (!crepe || (next && rootRef.value?.contains(next))) return;
        crepe.editor.action((ctx) => {
            const view = ctx.get(editorViewCtx);
            const { selection, doc } = view.state;
            if (selection.empty) return;
            view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, selection.to)));
        });
    }

    // Recreates the editor (new texts after a language change)
    async function recreateEditor() {
        crepe?.destroy();
        crepe = null;
        await createEditor();
    }

    // outside changes (undo in the store, the code tab) go into the editor; its own echoes do not
    // (Crepe may write the same text slightly differently: what it would send back is not an edit, so it is not sent)
    watch(() => props.modelValue, (value) => {
        if (value === lastMarkdown || !crepe) return;
        settingOutside = true;
        try {
            crepe.setMarkdown(value);
        } finally {
            settingOutside = false;
        }
        lastMarkdown = crepe.getMarkdown();
    });
    watch(() => props.readonly, (value) => crepe?.setReadonly(value));
    watch([() => t('ui.markdownEditor.visual.placeholder'), () => props.placeholder], recreateEditor);

    onMounted(createEditor);
    onBeforeUnmount(() => {
        crepe?.destroy();
        crepe = null;
    });
</script>

<template>
    <!-- EDITOR (Crepe renders into this element) -->
    <div ref="rootRef" class="markdown-visual relative min-w-0 text-sm" :class="[themeStore.isDarkMode ? 'dark' : 'light', { 'opacity-50': readonly }]"
        @focusout="onFocusOut"/>
</template>

<style scoped>
    /* Crepe's theme variables from the app's UI tokens (light, then dark) */
    .markdown-visual :deep(.milkdown) {
        --crepe-color-background: transparent;
        --crepe-color-on-background: var(--color-UI-text-dark);
        --crepe-color-surface: var(--color-UI-bg-light);
        --crepe-color-surface-low: color-mix(in srgb, var(--color-UI-bg-dark) 5%, var(--color-UI-bg-light));
        --crepe-color-on-surface: var(--color-UI-text-dark);
        --crepe-color-on-surface-variant: color-mix(in srgb, var(--color-UI-text-dark) 70%, transparent);
        --crepe-color-outline: color-mix(in srgb, var(--color-UI-bg-dark) 25%, transparent);
        --crepe-color-primary: var(--color-UI-primary-light);
        --crepe-color-secondary: color-mix(in srgb, var(--color-UI-primary-light) 20%, transparent);
        --crepe-color-on-secondary: var(--color-UI-text-dark);
        --crepe-color-inverse: var(--color-UI-bg-dark);
        --crepe-color-on-inverse: var(--color-UI-text-light);
        --crepe-color-inline-code: var(--color-UI-secondary-light);
        --crepe-color-error: var(--color-UI-error-light);
        --crepe-color-hover: color-mix(in srgb, var(--color-UI-bg-dark) 8%, transparent);
        --crepe-color-selected: color-mix(in srgb, var(--color-UI-primary-light) 15%, transparent);
        --crepe-color-inline-area: color-mix(in srgb, var(--color-UI-bg-dark) 10%, transparent);
        --crepe-base-font-size: 1rem;
        --crepe-font-title: inherit;
        --crepe-font-default: inherit;
        --crepe-shadow-1: 0 1px 3px rgb(0 0 0 / 0.15);
        --crepe-shadow-2: 0 2px 8px rgb(0 0 0 / 0.2);
    }

    .markdown-visual.dark :deep(.milkdown) {
        --crepe-color-on-background: var(--color-UI-text-light);
        --crepe-color-surface: var(--color-UI-bg-dark);
        --crepe-color-surface-low: color-mix(in srgb, var(--color-UI-bg-light) 5%, var(--color-UI-bg-dark));
        --crepe-color-on-surface: var(--color-UI-text-light);
        --crepe-color-on-surface-variant: color-mix(in srgb, var(--color-UI-text-light) 70%, transparent);
        --crepe-color-outline: color-mix(in srgb, var(--color-UI-bg-light) 25%, transparent);
        --crepe-color-primary: var(--color-UI-primary-dark);
        --crepe-color-secondary: color-mix(in srgb, var(--color-UI-primary-dark) 20%, transparent);
        --crepe-color-on-secondary: var(--color-UI-text-light);
        --crepe-color-inverse: var(--color-UI-bg-light);
        --crepe-color-on-inverse: var(--color-UI-text-dark);
        --crepe-color-inline-code: var(--color-UI-secondary-dark);
        --crepe-color-error: var(--color-UI-error-dark);
        --crepe-color-hover: color-mix(in srgb, var(--color-UI-bg-light) 8%, transparent);
        --crepe-color-selected: color-mix(in srgb, var(--color-UI-primary-dark) 15%, transparent);
        --crepe-color-inline-area: color-mix(in srgb, var(--color-UI-bg-light) 10%, transparent);
    }

    /* COMPACT: Crepe is sized for a full page; in a form field it follows the app's text scale and spacing */
    .markdown-visual :deep(.milkdown) {
        --crepe-base-font-size: 0.875rem;
    }
    .markdown-visual :deep(.milkdown .ProseMirror) {
        padding: 0.5rem 0.75rem 0.5rem 3.5rem; /* left: room for the block handle (+ and drag) */
        min-height: 100%;
        line-height: 1.5;
    }
    .markdown-visual :deep(.milkdown .ProseMirror p) { padding: 1px 0; }
    .markdown-visual :deep(.milkdown .ProseMirror h1) { font-size: 1.5em; line-height: 1.3; margin-top: 0.75em; }
    .markdown-visual :deep(.milkdown .ProseMirror h2) { font-size: 1.3em; line-height: 1.3; margin-top: 0.75em; }
    .markdown-visual :deep(.milkdown .ProseMirror h3) { font-size: 1.15em; line-height: 1.35; margin-top: 0.6em; }
    .markdown-visual :deep(.milkdown .ProseMirror > :first-child) { margin-top: 0; }
    .markdown-visual :deep(.milkdown .ProseMirror :is(h1, h2, h3)) { font-weight: 700; }
    .markdown-visual :deep(.milkdown .ProseMirror blockquote) { padding-left: 1rem; }
    /* CODE: inline code and code blocks like the preview's (monospace on a light tint, the language in the corner) */
    .markdown-visual :deep(.milkdown .ProseMirror code) {
        display: inline;
        padding: 0 4px;
        border-radius: var(--radius-sm, 0.25rem);
        font-family: ui-monospace, monospace;
        font-size: 0.85em;
        line-height: inherit;
        color: inherit;
        background: color-mix(in srgb, var(--crepe-color-on-surface) 12%, transparent);
    }
    .markdown-visual :deep(.milkdown .ProseMirror pre) {
        position: relative;
        margin: 6px 0;
        padding: 8px 12px;
        overflow-x: auto;
        border-radius: var(--radius-md, 0.375rem);
        font-size: 0.75rem;
        line-height: 1.5;
        background: color-mix(in srgb, var(--crepe-color-on-surface) 6%, transparent);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--crepe-color-on-surface) 10%, transparent);
    }
    .markdown-visual :deep(.milkdown .ProseMirror pre code) { padding: 0; font-size: inherit; white-space: pre; background: transparent; }
    .markdown-visual :deep(.milkdown .ProseMirror pre[data-language]:not([data-language=''])::before) {
        content: attr(data-language);
        position: absolute;
        top: 4px;
        right: 8px;
        font-size: 0.625rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        opacity: 0.5;
        pointer-events: none;
    }

    /* layers: the block handle below the floating surfaces (toolbar, link tooltips), the slash menu above them */
    .markdown-visual :deep(.milkdown :is(.milkdown-slash-menu, .milkdown-block-handle)) { position: fixed; }
    .markdown-visual :deep(.milkdown .milkdown-block-handle) { z-index: 5; }
    .markdown-visual :deep(.milkdown :is(.milkdown-toolbar, .milkdown-link-preview, .milkdown-link-edit)) { z-index: 30; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu) { z-index: 40; }

    /* block handle (+ and drag): small muted icon buttons, like the app's icon buttons */
    .markdown-visual :deep(.milkdown .milkdown-block-handle) { gap: 0; }
    .markdown-visual :deep(.milkdown .milkdown-block-handle .operation-item) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border-radius: var(--radius-md, 0.375rem);
        transition: background-color 150ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-block-handle .operation-item svg) {
        width: 16px;
        height: 16px;
        fill: var(--crepe-color-on-surface-variant);
        opacity: 0.6;
        transition: opacity 150ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-block-handle .operation-item:hover) { background: var(--crepe-color-hover); }
    .markdown-visual :deep(.milkdown .milkdown-block-handle .operation-item:hover svg) { opacity: 1; }
    .markdown-visual :deep(.milkdown .milkdown-block-handle .operation-item.active) { background: var(--crepe-color-selected); }

    /* floating surfaces (slash menu, selection toolbar, link tooltips): the app's context menu look */
    .markdown-visual :deep(.milkdown :is(.milkdown-slash-menu, .milkdown-toolbar, .link-preview, .link-edit)) {
        border: 0;
        border-radius: var(--radius-lg, 0.5rem);
        background: var(--color-UI-bg-light);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-UI-text-dark) 10%, transparent), var(--shadow-dark);
    }
    .markdown-visual.dark :deep(.milkdown :is(.milkdown-slash-menu, .milkdown-toolbar, .link-preview, .link-edit)) {
        background: var(--color-UI-bg-dark);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-UI-text-light) 10%, transparent), var(--shadow-light);
    }

    /* slash menu: tabs like slim segmented tabs, items like context menu items */
    .markdown-visual :deep(.milkdown .milkdown-slash-menu) { padding: 4px; font-family: inherit; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .tab-group) { padding: 0 0 4px; margin-bottom: 4px; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .tab-group ul) { padding: 0; gap: 2px; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .tab-group li) {
        padding: 0 8px;
        border-radius: var(--radius-md, 0.375rem);
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 24px;
        transition: background-color 100ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .tab-group li.selected) {
        background: var(--crepe-color-selected);
        color: var(--crepe-color-primary);
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-groups) { padding: 0; max-height: 280px; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group h6) {
        padding: 6px 8px 4px;
        font-size: 0.625rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        line-height: 1;
        opacity: 0.6;
        color: inherit;
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group + .menu-group::before) { margin: 4px; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group li) {
        min-width: 176px;
        height: 28px;
        padding: 0 8px;
        gap: 8px;
        border-radius: var(--radius-md, 0.375rem);
        transition: background-color 100ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group li svg) {
        width: 16px;
        height: 16px;
        fill: currentColor;
        color: inherit;
        opacity: 0.7;
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group li > span) { font-size: 0.75rem; font-weight: 400; line-height: 1; }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group li:is(.hover, .active)) {
        background: var(--crepe-color-selected);
        color: var(--crepe-color-primary);
    }
    .markdown-visual :deep(.milkdown .milkdown-slash-menu .menu-group li:is(.hover, .active) svg) { opacity: 1; }

    /* LINK TOOLTIPS: preview (link + buttons) and edit (input + confirm), like the selection toolbar */
    .markdown-visual :deep(.milkdown :is(.link-preview, .link-edit)) {
        height: auto;
        align-items: center;
        gap: 2px;
        padding: 3px;
    }
    .markdown-visual :deep(.milkdown .link-preview > .link-display) {
        width: auto;
        max-width: 240px;
        padding: 0 6px;
        font-size: 0.75rem;
        line-height: 28px;
        color: var(--crepe-color-primary);
    }
    .markdown-visual :deep(.milkdown :is(.link-preview, .link-edit) > :is(.button, .link-icon)) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: var(--radius-md, 0.375rem);
        line-height: 1;
        transition: background-color 150ms;
    }
    .markdown-visual :deep(.milkdown :is(.link-preview, .link-edit) > :is(.button, .link-icon):hover) { background: var(--crepe-color-hover); }
    .markdown-visual :deep(.milkdown :is(.link-preview, .link-edit) > :is(.button, .link-icon) svg) {
        width: 16px;
        height: 16px;
        color: var(--crepe-color-on-surface-variant);
        fill: var(--crepe-color-on-surface-variant);
    }
    /* the link input: a slim app input */
    .markdown-visual :deep(.milkdown .link-edit > .input-area) {
        width: 220px;
        height: 28px;
        padding: 0 8px;
        border-radius: var(--radius-md, 0.375rem);
        font-size: 0.75rem;
        background: color-mix(in srgb, var(--crepe-color-on-surface) 5%, transparent);
        box-shadow: inset 0 0 0 1px var(--crepe-color-outline);
        transition: box-shadow 150ms;
    }
    .markdown-visual :deep(.milkdown .link-edit > .input-area:focus) { box-shadow: inset 0 0 0 2px var(--crepe-color-primary); }

    /* IMAGES: the empty block / inline image looks like an app input with a link field and an upload action */
    .markdown-visual :deep(.milkdown :is(.milkdown-image-block > .image-edit, .milkdown-image-inline .empty-image-inline)) {
        height: auto;
        min-height: 36px;
        padding: 4px 4px 4px 10px;
        gap: 8px;
        border-radius: var(--radius-md, 0.375rem);
        font-size: 0.75rem;
        background: color-mix(in srgb, var(--crepe-color-on-surface) 5%, transparent);
        box-shadow: inset 0 0 0 1px var(--crepe-color-outline);
    }
    .markdown-visual :deep(.milkdown .milkdown-image-block:has(input:focus) > .image-edit) { box-shadow: inset 0 0 0 2px var(--crepe-color-primary); }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .image-icon) { display: flex; width: auto; height: auto; padding: 0; }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .image-icon svg) {
        width: 18px;
        height: 18px;
        fill: var(--crepe-color-on-surface-variant);
    }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .link-importer) { height: 28px; }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .link-importer .link-input-area) { line-height: 28px; font-size: 0.75rem; }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .placeholder .uploader) {
        gap: 6px;
        font-weight: 600;
        color: var(--crepe-color-primary);
    }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .placeholder .uploader svg) { width: 16px; height: 16px; fill: currentColor; }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .placeholder .uploader:hover) { text-decoration: underline; }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .placeholder .text) { margin-left: 6px; }
    /* confirm: a slim filled primary button */
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .confirm) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: auto;
        min-width: 28px;
        height: 28px;
        padding: 0 10px;
        border-radius: var(--radius-md, 0.375rem);
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1;
        color: var(--color-UI-text-light);
        background: var(--crepe-color-primary);
        transition: filter 150ms;
    }
    .markdown-visual.dark :deep(.milkdown :is(.image-edit, .empty-image-inline) .confirm) { color: var(--color-UI-text-dark); }
    .markdown-visual :deep(.milkdown :is(.image-edit, .empty-image-inline) .confirm:hover) { background: var(--crepe-color-primary); filter: brightness(1.1); }
    .markdown-visual :deep(.milkdown .empty-image-inline .confirm svg) { width: 16px; height: 16px; fill: currentColor; }
    /* an image's buttons (on hover) and its resize handle */
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper .operation) { gap: 4px; top: 6px; right: 6px; }
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper .operation > .operation-item) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: var(--radius-md, 0.375rem);
        opacity: 0.85;
        transition: opacity 150ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper .operation > .operation-item:hover) { opacity: 1; }
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper .operation > .operation-item svg) { width: 16px; height: 16px; }
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper .image-resize-handle) { background: var(--crepe-color-primary); }
    .markdown-visual :deep(.milkdown .milkdown-image-block .image-wrapper img) { border-radius: var(--radius-md, 0.375rem); }
    .markdown-visual :deep(.milkdown .milkdown-image-block > .caption-input) { font-size: 0.75rem; }

    /* selection toolbar: like the app's slim outline buttons */
    /* (display stays Crepe's: it hides the toolbar with data-show and while a link tooltip is open) */
    .markdown-visual :deep(.milkdown .milkdown-toolbar) {
        align-items: center;
        gap: 2px;
        padding: 3px;
    }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .divider) {
        width: 1px;
        height: 18px;
        margin: 0 4px;
        background: var(--crepe-color-outline);
    }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin: 0;
        padding: 0;
        border-radius: var(--radius-md, 0.375rem);
        transition: background-color 150ms, color 150ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item:hover) { background: var(--crepe-color-hover); }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item:focus-visible) {
        outline: 2px solid var(--crepe-color-primary);
        outline-offset: -2px;
    }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item svg) {
        width: 18px;
        height: 18px;
        color: var(--crepe-color-on-surface-variant);
        fill: var(--crepe-color-on-surface-variant);
    }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item.active) { background: var(--crepe-color-selected); }
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item.active svg) {
        color: var(--crepe-color-primary);
        fill: var(--crepe-color-primary);
    }
    /* the swatches keep their own colour */
    .markdown-visual :deep(.milkdown .milkdown-toolbar .toolbar-item svg .md-swatch) { stroke: none; }

    /* TABLES: like the app's tables (thin text-coloured lines, a tinted header), handles like slim app buttons */
    .markdown-visual :deep(.milkdown .milkdown-table-block) { margin: 6px 0; }
    .markdown-visual :deep(.milkdown .milkdown-table-block :is(td, th)) {
        padding: 4px 8px;
        border-color: color-mix(in srgb, var(--crepe-color-on-surface) 12%, transparent);
    }
    .markdown-visual :deep(.milkdown .milkdown-table-block th) {
        font-weight: 600;
        background: color-mix(in srgb, var(--crepe-color-on-surface) 5%, transparent);
    }
    .markdown-visual :deep(.milkdown .milkdown-table-block .selectedCell::after) { background-color: var(--crepe-color-primary); opacity: 0.12; }
    /* drag handles of a row / column: small pills with the menu ring */
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle) {
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md, 0.375rem);
        background-color: var(--color-UI-bg-light);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--crepe-color-on-surface) 12%, transparent), var(--shadow-dark);
    }
    .markdown-visual.dark :deep(.milkdown .milkdown-table-block .cell-handle) { background-color: var(--color-UI-bg-dark); }
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle:hover) { background-color: var(--crepe-color-selected); }
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle svg) { width: 14px; height: 14px; fill: var(--crepe-color-on-surface-variant); }
    /* the row / column menu (align, delete…): like the selection toolbar */
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle .button-group) {
        top: -40px;
        gap: 2px;
        padding: 3px;
        border-radius: var(--radius-lg, 0.5rem);
        background-color: var(--color-UI-bg-light);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-UI-text-dark) 10%, transparent), var(--shadow-dark);
    }
    .markdown-visual.dark :deep(.milkdown .milkdown-table-block .cell-handle .button-group) {
        background-color: var(--color-UI-bg-dark);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-UI-text-light) 10%, transparent), var(--shadow-light);
    }
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle .button-group button) {
        width: 28px;
        height: 28px;
        margin: 0;
        padding: 0;
        border-radius: var(--radius-md, 0.375rem);
        transition: background-color 150ms;
    }
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle .button-group button:hover) {
        border-radius: var(--radius-md, 0.375rem);
        background-color: var(--crepe-color-hover);
    }
    .markdown-visual :deep(.milkdown .milkdown-table-block .cell-handle .button-group button svg) { width: 16px; height: 16px; }
    /* the + between rows / columns */
    .markdown-visual :deep(.milkdown .milkdown-table-block .line-handle .add-button) {
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md, 0.375rem);
        color: var(--crepe-color-primary);
        background-color: var(--color-UI-bg-light);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--crepe-color-primary) 40%, transparent), var(--shadow-dark);
    }
    .markdown-visual.dark :deep(.milkdown .milkdown-table-block .line-handle .add-button) { background-color: var(--color-UI-bg-dark); }
    .markdown-visual :deep(.milkdown .milkdown-table-block .line-handle .add-button:hover) { background-color: var(--crepe-color-selected); }
    .markdown-visual :deep(.milkdown .milkdown-table-block .line-handle .add-button svg) { width: 14px; height: 14px; fill: currentColor; }

    /* colour swatches in the selection toolbar */
    .markdown-visual :deep(.md-swatch-primary)   { fill: var(--color-UI-primary-light); }
    .markdown-visual :deep(.md-swatch-secondary) { fill: var(--color-UI-secondary-light); }
    .markdown-visual :deep(.md-swatch-confirm)   { fill: var(--color-UI-confirm-light); }
    .markdown-visual :deep(.md-swatch-warning)   { fill: var(--color-UI-warning-light); }
    .markdown-visual :deep(.md-swatch-error)     { fill: var(--color-UI-error-light); }
    .markdown-visual.dark :deep(.md-swatch-primary)   { fill: var(--color-UI-primary-dark); }
    .markdown-visual.dark :deep(.md-swatch-secondary) { fill: var(--color-UI-secondary-dark); }
    .markdown-visual.dark :deep(.md-swatch-confirm)   { fill: var(--color-UI-confirm-dark); }
    .markdown-visual.dark :deep(.md-swatch-warning)   { fill: var(--color-UI-warning-dark); }
    .markdown-visual.dark :deep(.md-swatch-error)     { fill: var(--color-UI-error-dark); }

    /* raw HTML: its rendered result (a block one on its own line), a lone tag as a small source chip */
    .markdown-visual :deep(.md-html) { cursor: default; }
    .markdown-visual :deep(.md-html-block) { display: block; }
    .markdown-visual :deep(.md-html-tag) {
        padding: 0 4px;
        border-radius: var(--radius-sm, 0.25rem);
        font-family: var(--crepe-font-code);
        font-size: 0.75em;
        background: var(--crepe-color-inline-area);
        opacity: 0.7;
    }
</style>
