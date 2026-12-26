// Visual image editor - keyboard shortcuts, window events, open / close lifecycle.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';
import type { useEditorStage } from './stage';
import type { useEditorPreview } from './preview';
import type { useEditorGeometry } from './geometry';
import type { useEditorDragging } from './dragging';
import type { useEditorTheme } from './theme';

export type UseEditorLifecycleDeps = Pick<ReturnType<typeof createEditorBase>, 'props' | 'open' | 'themeStore' | 'infoOpen'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'images' | 'current' | 'formKey' | 'selectImage'> & Pick<ReturnType<typeof useEditorHistory>, 'initial' | 'clearHistory' | 'undo' | 'redo' | 'editStyle'> & Pick<ReturnType<typeof useEditorStage>, 'viewport' | 'stageHost' | 'updateViewport' | 'updateScale' | 'zoomBy' | 'resetView' | 'spaceHeld' | 'isPanning' | 'stopPan'> & Pick<ReturnType<typeof useEditorPreview>, 'previewReady' | 'previewSrc' | 'onPreviewMessage'> & Pick<ReturnType<typeof useEditorGeometry>, 'box' | 'measure' | 'normalizePosition'> & Pick<ReturnType<typeof useEditorDragging>, 'isDragActive' | 'stopDrag'> & Pick<ReturnType<typeof useEditorTheme>, 'themeName'>;

export function useEditorLifecycle(ctx: UseEditorLifecycleDeps) {
    const {
        props,
        open,
        themeStore,
        infoOpen,
        activeVariant,
        selected,
        images,
        current,
        formKey,
        selectImage,
        initial,
        clearHistory,
        undo,
        redo,
        editStyle,
        viewport,
        stageHost,
        updateViewport,
        updateScale,
        zoomBy,
        resetView,
        spaceHeld,
        isPanning,
        stopPan,
        previewReady,
        previewSrc,
        onPreviewMessage,
        box,
        measure,
        normalizePosition,
        isDragActive,
        stopDrag,
        themeName,
    } = ctx;

    const onKeydown = (event: KeyboardEvent) => {
        if (!open.value) return;

        // Esc deselects, a second Esc closes the editor (keeping the changes)
        if (event.key === 'Escape') {
            if (infoOpen.value) infoOpen.value = false;
            else if (selected.value !== -1) selectImage(-1);
            else open.value = false;
            return;
        }

        const target = event.target as HTMLElement | null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;

        // hold Space to pan
        if (event.key === ' ') {
            event.preventDefault();
            spaceHeld.value = true;
            return;
        }

        // zoom: + / - / 0 (fit)
        if (!event.ctrlKey && !event.metaKey && !event.altKey) {
            if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(1.25); return; }
            if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomBy(0.8); return; }
            if (event.key === '0') { event.preventDefault(); resetView(); return; }
        }

        // Ctrl+Z undo, Ctrl+Shift+Z / Ctrl+Y redo
        if ((event.ctrlKey || event.metaKey) && (event.key ?? '').toLowerCase() === 'z') {
            event.preventDefault();
            if (event.shiftKey) redo();
            else undo();
            return;
        }
        if ((event.ctrlKey || event.metaKey) && (event.key ?? '').toLowerCase() === 'y') {
            event.preventDefault();
            redo();
            return;
        }

        // arrow keys nudge the image by 0.1% (Shift: 1%) of the screen
        const arrows: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        };
        const arrow = arrows[event.key];
        if (arrow && box.value && !current.value?.locked) {
            event.preventDefault();
            const step = event.shiftKey ? 1 : 0.1;
            const { width: vw, height: vh } = viewport.value;
            editStyle((d) => normalizePosition(d, {
                ...box.value!,
                cx: box.value!.cx + arrow[0] * step / 100 * vw,
                cy: box.value!.cy + arrow[1] * step / 100 * vh,
            }), 'nudge');
        }
    };

    const onKeyup = (event: KeyboardEvent) => {
        if (event.key !== ' ') return;
        spaceHeld.value = false;
        // keep Space from "clicking" a focused button
        const target = event.target as HTMLElement | null;
        if (!target?.closest('input, textarea, select, [contenteditable="true"]')) event.preventDefault();
    };

    // releases Space if the window loses focus while it is held
    const onWindowBlur = () => { spaceHeld.value = false; };

    const onWindowResize = () => {
        updateViewport();
        updateScale();
    };

    let hostObserver: ResizeObserver | null = null;

    watch(open, async (isOpen) => {
        if (isOpen) {
            activeVariant.value = props.variant;
            // the app's light/dark mode follows the opened variant
            if (themeStore.isDarkMode !== (props.variant === 'dark')) themeStore.toggleTheme();
            selected.value = Math.max(0, Math.min(props.startIndex, images.value.length - 1));
            clearHistory();
            initial.images = JSONIFY(themeStore.selectedTheme.images);
            initial.colors = JSONIFY(themeStore.selectedTheme.colors);
            initial.name = themeStore.selectedTheme.name;
            themeName.value = themeStore.selectedTheme.name;
            formKey.value++;
            resetView();

            window.addEventListener('keydown', onKeydown);
            window.addEventListener('keyup', onKeyup);
            window.addEventListener('blur', onWindowBlur);
            window.addEventListener('resize', onWindowResize);
            window.addEventListener('message', onPreviewMessage);
            previewReady.value = false;
            const url = new URL(window.location.href);
            url.searchParams.set('theme-preview', '1');
            previewSrc.value = url.toString();
            await nextTick();
            updateViewport();
            updateScale();
            if (stageHost.value) {
                hostObserver = new ResizeObserver(updateScale);
                hostObserver.observe(stageHost.value);
            }
            nextTick(measure);
        } else {
            if (isDragActive()) stopDrag();
            if (isPanning.value) stopPan();
            spaceHeld.value = false;
            window.removeEventListener('keydown', onKeydown);
            window.removeEventListener('keyup', onKeyup);
            window.removeEventListener('blur', onWindowBlur);
            window.removeEventListener('resize', onWindowResize);
            window.removeEventListener('message', onPreviewMessage);
            hostObserver?.disconnect();
            hostObserver = null;
        }
    });

    onBeforeUnmount(() => {
        if (isDragActive()) stopDrag();
        if (isPanning.value) stopPan();
        window.removeEventListener('keyup', onKeyup);
        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('message', onPreviewMessage);
        window.removeEventListener('keydown', onKeydown);
        window.removeEventListener('resize', onWindowResize);
        hostObserver?.disconnect();
    });

    return {
        onKeydown,
        onKeyup,
        onWindowBlur,
        onWindowResize,
    };
}
