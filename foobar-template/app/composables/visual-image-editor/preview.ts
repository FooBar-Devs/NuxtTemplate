// Visual image editor - live app preview iframe and its theme colours.
// Part of composables/useVisualImageEditor.ts (see there).
import type { EditorVariant, createEditorBase } from './base';
import type { useEditorSelection } from './selection';

export type UseEditorPreviewDeps = Pick<ReturnType<typeof createEditorBase>, 'themeStore'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant'>;

export function useEditorPreview(ctx: UseEditorPreviewDeps) {
    const {
        themeStore,
        activeVariant,
    } = ctx;

    // the real app, loaded non-interactively behind/in front of the images to test z-index
    const previewFrame = ref<HTMLIFrameElement | null>(null);
    const previewReady = ref(false);
    const previewSrc = ref('');

    // hides the frame's own background, theme images and settings panel
    const PREVIEW_CSS = `
        html, body { background: transparent !important; }
        [data-app-root] { background: none !important; }
        [data-theme-images], [data-theme-editor-hide] { display: none !important; }
    `;

    // theme colors of the edited variant, as CSS variables
    const variantColors = computed(() => {
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[activeVariant.value].forEach((color) => {
            vars[color.property] = color.value;
            vars[`${color.property}-rgb`] = color.value.replace(/[^\d,]/g, '');
        });
        return vars;
    });

    // Applies the preview styles and the edited variant (light/dark) inside the frame
    const applyPreview = () => {
        const doc = previewFrame.value?.contentDocument;
        if (!doc?.head || !doc.body) return;

        let style = doc.getElementById('theme-preview-style');
        if (!style) {
            style = doc.createElement('style');
            style.id = 'theme-preview-style';
            doc.head.appendChild(style);
        }
        style.textContent = PREVIEW_CSS;

        // the frame switches its own store (so every element follows) and applies these colors:
        // the other variant underneath, the edited variant on top, like the app root
        const other: EditorVariant = activeVariant.value === 'dark' ? 'light' : 'dark';
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[other].forEach((color) => {
            vars[color.property] = color.value;
            vars[`${color.property}-rgb`] = color.value.replace(/[^\d,]/g, '');
        });
        Object.assign(vars, variantColors.value);

        previewFrame.value?.contentWindow?.postMessage(
            { type: 'theme-preview', dark: activeVariant.value === 'dark', vars },
            window.location.origin,
        );
        previewReady.value = true;
    };

    const onPreviewMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.source !== previewFrame.value?.contentWindow) return;
        if (event.data?.type === 'theme-preview-ready') applyPreview();
    };

    watch([activeVariant, variantColors], applyPreview, { deep: true });

    return {
        previewFrame,
        previewReady,
        previewSrc,
        PREVIEW_CSS,
        variantColors,
        applyPreview,
        onPreviewMessage,
    };
}
