// Visual image editor state & logic (components/app/settings/visual-image-editor/*), shared through provide / inject.
// The root (index.vue) calls createVisualImageEditor() once and provides it; its children call useVisualImageEditor().
// The logic is split by topic into composables/visual-image-editor/*.ts; each part receives the bindings of the
// parts before it and returns its own. (Not inside components/: Nuxt would register .ts files there as components.)
import type { InjectionKey, Ref } from 'vue';
import { createEditorBase, type VisualImageEditorProps } from './visual-image-editor/base';
import { useEditorSelection } from './visual-image-editor/selection';
import { useEditorHistory } from './visual-image-editor/history';
import { useEditorStage } from './visual-image-editor/stage';
import { useEditorPreview } from './visual-image-editor/preview';
import { useEditorGeometry } from './visual-image-editor/geometry';
import { useEditorDragging } from './visual-image-editor/dragging';
import { useEditorProperties } from './visual-image-editor/properties';
import { useEditorPlacement } from './visual-image-editor/placement';
import { useEditorLayers } from './visual-image-editor/layers';
import { useEditorTheme } from './visual-image-editor/theme';
import { useEditorActions } from './visual-image-editor/actions';
import { useEditorLifecycle } from './visual-image-editor/lifecycle';

export type { EditorVariant, EditorDragMode, VisualImageEditorProps } from './visual-image-editor/base';

export function createVisualImageEditor(props: Readonly<VisualImageEditorProps>, open: Ref<boolean>) {
    // each part gets everything defined before it and adds its own bindings
    const base = createEditorBase(props, open);
    const selection = { ...base, ...useEditorSelection(base) };
    const history = { ...selection, ...useEditorHistory(selection) };
    const stage = { ...history, ...useEditorStage(history) };
    const preview = { ...stage, ...useEditorPreview(stage) };
    const geometry = { ...preview, ...useEditorGeometry(preview) };
    const dragging = { ...geometry, ...useEditorDragging(geometry) };
    const properties = { ...dragging, ...useEditorProperties(dragging) };
    const placement = { ...properties, ...useEditorPlacement(properties) };
    const layers = { ...placement, ...useEditorLayers(placement) };
    const theme = { ...layers, ...useEditorTheme(layers) };
    const actions = { ...theme, ...useEditorActions(theme) };
    const lifecycle = { ...actions, ...useEditorLifecycle(actions) };

    return lifecycle;
}

export type VisualImageEditor = ReturnType<typeof createVisualImageEditor>;

const EDITOR_KEY: InjectionKey<VisualImageEditor> = Symbol('visual-image-editor');

export const provideVisualImageEditor = (editor: VisualImageEditor) => provide(EDITOR_KEY, editor);

export function useVisualImageEditor(): VisualImageEditor {
    const editor = inject(EDITOR_KEY);
    if (!editor) throw new Error('useVisualImageEditor() must be used inside AppSettingsVisualImageEditor');
    return editor;
}
