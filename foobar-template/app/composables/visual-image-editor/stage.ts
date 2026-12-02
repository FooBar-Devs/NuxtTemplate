// Visual image editor - stage viewport: fit scale, zoom, pan, insets of the floating panels.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorSelection } from './selection';

export type UseEditorStageDeps = Pick<ReturnType<typeof createEditorBase>, 'zoom' | 'pan'> & Pick<ReturnType<typeof useEditorSelection>, 'selectImage'>;

export function useEditorStage(ctx: UseEditorStageDeps) {
    const {
        zoom,
        pan,
        selectImage,
    } = ctx;

    // the stage is a scaled copy of the real viewport, so percentages and px match the page
    const viewport = ref({ width: 1920, height: 1080 });
    const stageHost = ref<HTMLElement | null>(null);
    const stage = ref<HTMLElement | null>(null);

    // view: the fitted scale times the zoom, plus a pan offset (host px) from the centered position
    const fitScale = ref(0.5);
    const hostSize = ref({ width: 0, height: 0 });

    // floating panels over the canvas; the "fit" view centers the screen in the space between them
    const headerEl = ref<HTMLElement | null>(null);
    const leftPanelEl = ref<HTMLElement | null>(null);
    const rightPanelEl = ref<HTMLElement | null>(null);
    const viewInsets = ref({ left: 0, right: 0, top: 0, bottom: 0 });
    const scale = computed(() => fitScale.value * zoom.value);

    const MIN_ZOOM = 0.1;
    const MAX_ZOOM = 10;

    const updateViewport = () => {
        viewport.value = {
            width: document.documentElement.clientWidth,
            height: document.documentElement.clientHeight,
        };
    };

    // Measures how much of the canvas the floating panels cover
    const measureInsets = () => {
        const host = stageHost.value;
        if (!host) return;
        const hostRect = host.getBoundingClientRect();
        const header = headerEl.value?.getBoundingClientRect();
        const left = leftPanelEl.value?.getBoundingClientRect();
        const right = rightPanelEl.value?.getBoundingClientRect();
        viewInsets.value = {
            top: header ? Math.max(0, header.bottom - hostRect.top) : 0,
            left: left ? Math.max(0, left.right - hostRect.left) : 0,
            right: right ? Math.max(0, hostRect.right - right.left) : 0,
            bottom: 0,
        };
    };

    // free canvas area between the panels
    const freeArea = computed(() => ({
        width: Math.max(1, hostSize.value.width - viewInsets.value.left - viewInsets.value.right),
        height: Math.max(1, hostSize.value.height - viewInsets.value.top - viewInsets.value.bottom),
    }));

    const updateScale = () => {
        const host = stageHost.value;
        if (!host) return;
        hostSize.value = { width: host.clientWidth, height: host.clientHeight };
        measureInsets();
        // "fit" view: the screen fills the full width or height of the free area
        const padding = 16;
        fitScale.value = Math.max(0.01, Math.min(
            (freeArea.value.width - padding) / viewport.value.width,
            (freeArea.value.height - padding) / viewport.value.height,
        ));
    };

    // top-left corner of the screen at a given scale, before panning (centered in the free area)
    const baseOrigin = (atScale: number) => ({
        x: viewInsets.value.left + (freeArea.value.width - viewport.value.width * atScale) / 2,
        y: viewInsets.value.top + (freeArea.value.height - viewport.value.height * atScale) / 2,
    });

    // top-left corner of the screen inside the host
    const stageOrigin = computed(() => {
        const base = baseOrigin(scale.value);
        return { x: base.x + pan.value.x, y: base.y + pan.value.y };
    });

    // Zooms to a new level while keeping the point under (clientX, clientY) in place
    const zoomTo = (value: number, clientX?: number, clientY?: number) => {
        const host = stageHost.value;
        if (!host) return;
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
        const rect = host.getBoundingClientRect();
        const anchorX = clientX !== undefined ? clientX - rect.left : hostSize.value.width / 2;
        const anchorY = clientY !== undefined ? clientY - rect.top : hostSize.value.height / 2;

        // stage point under the anchor, before zooming
        const stageX = (anchorX - stageOrigin.value.x) / scale.value;
        const stageY = (anchorY - stageOrigin.value.y) / scale.value;

        zoom.value = next;
        const newScale = scale.value;
        const base = baseOrigin(newScale);
        pan.value = {
            x: anchorX - stageX * newScale - base.x,
            y: anchorY - stageY * newScale - base.y,
        };
    };

    const zoomBy = (factor: number, clientX?: number, clientY?: number) => zoomTo(zoom.value * factor, clientX, clientY);

    // Fits the whole screen into the free area between the panels
    const resetView = () => {
        updateScale();
        zoom.value = 1;
        pan.value = { x: 0, y: 0 };
    };

    // zoom shown as % of the real size
    const zoomPercent = computed(() => Math.round(scale.value * 100));

    // Ctrl/⌘ + wheel (or touchpad pinch) zooms at the cursor, plain wheel / two-finger scroll pans
    const onWheel = (event: WheelEvent) => {
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? hostSize.value.height : 1;
        const dx = event.deltaX * unit;
        const dy = event.deltaY * unit;
        if (event.ctrlKey || event.metaKey) {
            zoomBy(Math.exp(-dy * 0.0025), event.clientX, event.clientY);
        } else if (event.shiftKey && !dx) {
            pan.value = { x: pan.value.x - dy, y: pan.value.y };
        } else {
            pan.value = { x: pan.value.x - dx, y: pan.value.y - dy };
        }
    };

    // panning by dragging empty space, with the middle mouse button, or while holding Space
    const spaceHeld = ref(false);
    const isPanning = ref(false);
    let panStart = { x: 0, y: 0, panX: 0, panY: 0 };
    let panMoved = false;
    let panCanDeselect = false;

    const onPanMove = (event: PointerEvent) => {
        if (Math.hypot(event.clientX - panStart.x, event.clientY - panStart.y) > 3) panMoved = true;
        pan.value = {
            x: panStart.panX + event.clientX - panStart.x,
            y: panStart.panY + event.clientY - panStart.y,
        };
    };

    const stopPan = () => {
        // a click (no drag) on empty canvas deselects
        if (isPanning.value && !panMoved && panCanDeselect) selectImage(-1);
        isPanning.value = false;
        window.removeEventListener('pointermove', onPanMove);
        window.removeEventListener('pointerup', stopPan);
        window.removeEventListener('pointercancel', stopPan);
    };

    // Starts panning; images and handles stop the event, so this only runs on empty space
    // (or anywhere with Space / the middle button)
    const onHostPointerDown = (event: PointerEvent) => {
        if (event.button !== 0 && event.button !== 1) return;
        event.preventDefault();
        isPanning.value = true;
        panMoved = false;
        panCanDeselect = event.button === 0 && !spaceHeld.value;
        panStart = { x: event.clientX, y: event.clientY, panX: pan.value.x, panY: pan.value.y };
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', onPanMove, { passive: true });
        window.addEventListener('pointerup', stopPan);
        window.addEventListener('pointercancel', stopPan);
    };

    // pan instead of editing while Space or the middle button is used
    const wantsPan = (event: PointerEvent) => spaceHeld.value || event.button === 1;

    // image elements on the stage, by index
    const imageEls: Array<HTMLImageElement | null> = [];
    const setImageEl = (el: unknown, index: number) => {
        imageEls[index] = (el as HTMLImageElement | null) ?? null;
    };

    return {
        viewport,
        stageHost,
        stage,
        fitScale,
        hostSize,
        headerEl,
        leftPanelEl,
        rightPanelEl,
        viewInsets,
        scale,
        MIN_ZOOM,
        MAX_ZOOM,
        updateViewport,
        measureInsets,
        freeArea,
        updateScale,
        baseOrigin,
        stageOrigin,
        zoomTo,
        zoomBy,
        resetView,
        zoomPercent,
        onWheel,
        spaceHeld,
        isPanning,
        onPanMove,
        stopPan,
        onHostPointerDown,
        wantsPan,
        imageEls,
        setImageEl,
    };
}
