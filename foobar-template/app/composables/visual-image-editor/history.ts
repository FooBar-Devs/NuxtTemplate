// Visual image editor - undo / redo / cancel snapshots.
// Part of composables/useVisualImageEditor.ts (see there).
import type { EditorVariant, createEditorBase } from './base';
import type { useEditorSelection } from './selection';

export type UseEditorHistoryDeps = Pick<ReturnType<typeof createEditorBase>, 'open' | 'themeStore'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'current' | 'formKey'>;

export function useEditorHistory(ctx: UseEditorHistoryDeps) {
    const {
        open,
        themeStore,
        activeVariant,
        selected,
        current,
        formKey,
    } = ctx;

    interface Snapshot { variant: EditorVariant; images: ThemeImage[] }
    const undoStack: Snapshot[] = [];
    const redoStack: Snapshot[] = [];
    const canUndo = ref(false);
    const canRedo = ref(false);
    let lastHistoryKey = '';
    let lastHistoryTime = 0;

    // theme state when the editor was opened (restored by "Odustani")
    // theme state when the editor opened (cancel restores it; theme actions update it)
    const initial = { images: null as ThemeImages | null, colors: null as RootColors | null, name: '' };

    const takeSnapshot = (variant: EditorVariant): Snapshot =>
        ({ variant, images: JSONIFY(themeStore.selectedTheme.images[variant]) });

    const syncHistoryFlags = () => {
        canUndo.value = undoStack.length > 0;
        canRedo.value = redoStack.length > 0;
    };

    const clearHistory = () => {
        undoStack.length = 0;
        redoStack.length = 0;
        lastHistoryKey = '';
        syncHistoryFlags();
    };

    // Saves the current images before a change; repeated changes with the same key are merged
    const pushHistory = (key = '') => {
        const now = Date.now();
        if (key && key === lastHistoryKey && now - lastHistoryTime < 800) {
            lastHistoryTime = now;
            return;
        }
        lastHistoryKey = key;
        lastHistoryTime = now;
        undoStack.push(takeSnapshot(activeVariant.value));
        if (undoStack.length > 100) undoStack.shift();
        redoStack.length = 0;
        syncHistoryFlags();
    };

    const restoreSnapshot = (snapshot: Snapshot) => {
        themeStore.selectedTheme.images[snapshot.variant] = JSONIFY(snapshot.images);
        activeVariant.value = snapshot.variant;
        selected.value = Math.min(selected.value, snapshot.images.length - 1);
        lastHistoryKey = '';
        formKey.value++;
    };

    const undo = () => {
        const snapshot = undoStack.pop();
        if (!snapshot) return;
        redoStack.push(takeSnapshot(snapshot.variant));
        restoreSnapshot(snapshot);
        syncHistoryFlags();
    };

    const redo = () => {
        const snapshot = redoStack.pop();
        if (!snapshot) return;
        undoStack.push(takeSnapshot(snapshot.variant));
        restoreSnapshot(snapshot);
        syncHistoryFlags();
    };

    // Discards every change made since the editor was opened and closes it
    const cancel = () => {
        if (initial.images) {
            themeStore.selectedTheme.images.light = JSONIFY(initial.images.light);
            themeStore.selectedTheme.images.dark = JSONIFY(initial.images.dark);
        }
        if (initial.colors) themeStore.selectedTheme.colors = JSONIFY(initial.colors);
        if (initial.name) themeStore.selectedTheme.name = initial.name;
        open.value = false;
    };

    // Edits the selected image's CSS while keeping unknown declarations
    const editStyle = (mutate: (d: CssDeclarations) => void, historyKey?: string) => {
        const image = current.value;
        if (!image) return;
        if (historyKey !== undefined) pushHistory(historyKey);
        const d = parseCssStyle(image.style);
        mutate(d);
        image.style = serializeCssStyle(d);
    };

    return {
        undoStack,
        redoStack,
        canUndo,
        canRedo,
        initial,
        takeSnapshot,
        syncHistoryFlags,
        clearHistory,
        pushHistory,
        restoreSnapshot,
        undo,
        redo,
        cancel,
        editStyle,
    };
}
