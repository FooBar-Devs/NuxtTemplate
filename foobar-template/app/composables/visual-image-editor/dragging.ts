// Visual image editor - mouse editing: move, resize, rotate, snapping.
// Part of composables/useVisualImageEditor.ts (see there).
import type { EditorDragMode, createEditorBase } from './base';
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';
import type { useEditorStage } from './stage';
import type { useEditorGeometry, EditorBox } from './geometry';

export type UseEditorDraggingDeps = Pick<ReturnType<typeof createEditorBase>, 'MIN_SIZE' | 'lockAspect'> & Pick<ReturnType<typeof useEditorSelection>, 'selected' | 'images' | 'current' | 'selectImage'> & Pick<ReturnType<typeof useEditorHistory>, 'pushHistory' | 'editStyle'> & Pick<ReturnType<typeof useEditorStage>, 'viewport' | 'stage' | 'scale' | 'wantsPan' | 'imageEls'> & Pick<ReturnType<typeof useEditorGeometry>, 'box' | 'readScale' | 'measure' | 'percent' | 'normalizePosition'>;

export function useEditorDragging(ctx: UseEditorDraggingDeps) {
    const {
        MIN_SIZE,
        lockAspect,
        selected,
        images,
        current,
        selectImage,
        pushHistory,
        editStyle,
        viewport,
        stage,
        scale,
        wantsPan,
        imageEls,
        box,
        readScale,
        measure,
        percent,
        normalizePosition,
    } = ctx;

    interface DragState {
        mode: EditorDragMode;
        start: { x: number; y: number };
        box: EditorBox;
        hx: number;
        hy: number;
        widthAuto: boolean;
        heightAuto: boolean;
        scale: { x: number; y: number };
        // half of the on-screen bounding box (includes rotation), used for snapping while moving
        half: { x: number; y: number };
        // snap targets: canvas edges/center and the edges/centers of the other images
        targets: { x: number[]; y: number[] };
    }

    let drag: DragState | null = null;
    let latestPointer: PointerEvent | null = null;
    let dragFrame = 0;

    // whether a mouse edit is running (for the lifecycle handlers)
    const isDragActive = () => drag !== null;
    const isDragging = ref(false);
    // guide lines (stage px) shown where the selection snapped
    const guides = ref<{ x: number[]; y: number[] }>({ x: [], y: [] });

    // snapping distance in screen px
    const SNAP_DISTANCE = 6;

    // snapping on/off (header toggle); holding Alt temporarily disables it
    const snapping = ref(true);
    const snapActive = (event: PointerEvent) => snapping.value && !event.altKey;

    // Collects snap targets: canvas edges & center, plus edges & centers of the other images
    const collectSnapTargets = () => {
        const { width: vw, height: vh } = viewport.value;
        const targets = { x: [0, vw / 2, vw], y: [0, vh / 2, vh] };
        const stageRect = stage.value?.getBoundingClientRect();
        if (!stageRect) return targets;
        const k = scale.value;

        imageEls.forEach((el, index) => {
            if (!el || index === selected.value || index >= images.value.length || images.value[index]?.hidden) return;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const left = (r.left - stageRect.left) / k;
            const top = (r.top - stageRect.top) / k;
            const width = r.width / k;
            const height = r.height / k;
            targets.x.push(left, left + width / 2, left + width);
            targets.y.push(top, top + height / 2, top + height);
        });
        return targets;
    };

    // Finds the closest target for any of the given points; returns the shift to apply and the target
    const findSnap = (points: number[], targets: number[], threshold: number) => {
        let best: { shift: number; target: number } | null = null;
        for (const point of points) {
            for (const target of targets) {
                const shift = target - point;
                if (Math.abs(shift) <= threshold && (!best || Math.abs(shift) < Math.abs(best.shift)))
                    best = { shift, target };
            }
        }
        return best;
    };

    // Converts a pointer position to stage px
    const toStage = (event: PointerEvent) => {
        const rect = stage.value!.getBoundingClientRect();
        return { x: (event.clientX - rect.left) / scale.value, y: (event.clientY - rect.top) / scale.value };
    };

    const isAuto = (value: string) => !value || value === 'auto';

    // Starts moving, resizing (hx/hy = handle side) or rotating the selected image
    const startDrag = (event: PointerEvent, mode: EditorDragMode, hx = 0, hy = 0) => {
        if (wantsPan(event)) return; // let the event reach the stage host
        if (event.button !== 0 || !box.value || !current.value || !stage.value) return;
        if (current.value.locked || current.value.hidden) return;
        event.preventDefault();
        event.stopPropagation();

        pushHistory();
        const b = { ...box.value };
        const d = parseCssStyle(current.value.style);
        normalizePosition(d, b);
        current.value.style = serializeCssStyle(d);

        const selectedRect = imageEls[selected.value]?.getBoundingClientRect();
        drag = {
            mode, hx, hy,
            start: toStage(event),
            box: b,
            half: {
                x: (selectedRect?.width ?? b.w * scale.value) / 2 / scale.value,
                y: (selectedRect?.height ?? b.h * scale.value) / 2 / scale.value,
            },
            targets: collectSnapTargets(),
            widthAuto: isAuto(getCssValue(d, 'width')),
            heightAuto: isAuto(getCssValue(d, 'height')),
            scale: readScale(d),
        };
        latestPointer = event;
        isDragging.value = true;

        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', onDragMove, { passive: true });
        window.addEventListener('pointerup', stopDrag);
        window.addEventListener('pointercancel', stopDrag);
    };

    const onDragMove = (event: PointerEvent) => {
        latestPointer = event;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
    };

    // Applies the latest pointer position (once per frame)
    const applyDrag = () => {
        dragFrame = 0;
        if (!drag || !latestPointer) return;

        const event = latestPointer;
        const pointer = toStage(event);
        const dx = pointer.x - drag.start.x;
        const dy = pointer.y - drag.start.y;
        const { width: vw, height: vh } = viewport.value;
        const b = drag.box;

        if (drag.mode === 'move') {
            let cx = b.cx + dx;
            let cy = b.cy + dy;

            // snap edges and center to the canvas and other images (hold Alt to disable)
            guides.value = { x: [], y: [] };
            if (snapActive(event)) {
                const threshold = SNAP_DISTANCE / scale.value;
                const { half, targets } = drag;
                const snapX = findSnap([cx - half.x, cx, cx + half.x], targets.x, threshold);
                const snapY = findSnap([cy - half.y, cy, cy + half.y], targets.y, threshold);
                if (snapX) { cx += snapX.shift; guides.value.x = [snapX.target]; }
                if (snapY) { cy += snapY.shift; guides.value.y = [snapY.target]; }
            }

            editStyle((d) => {
                setCssValue(d, 'left', percent(cx, vw));
                setCssValue(d, 'top', percent(cy, vh));
            });
            return;
        }

        if (drag.mode === 'rotate') {
            let deg = Math.atan2(pointer.y - b.cy, pointer.x - b.cx) * 180 / Math.PI + 90;
            if (event.shiftKey) deg = Math.round(deg / 15) * 15;
            deg = Math.round(((((deg + 180) % 360) + 360) % 360 - 180) * 10) / 10;
            editStyle((d) => setCssValue(d, 'rotate', deg ? `${deg}deg` : null));
            return;
        }

        // resize in the image's rotated frame, keeping the opposite side in place
        const { hx, hy } = drag;
        const rad = b.rot * Math.PI / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;
        // the lock button keeps the aspect ratio; holding Shift temporarily inverts it
        const keepAspect = lockAspect.value !== event.shiftKey;

        let w = b.w;
        let h = b.h;
        const unrotated = Math.abs(b.rot % 360) < 0.01;
        const threshold = SNAP_DISTANCE / scale.value;
        guides.value = { x: [], y: [] };

        if (keepAspect) {
            const factorX = hx ? (b.w + hx * localX) / b.w : 0;
            const factorY = hy ? (b.h + hy * localY) / b.h : 0;
            const factor = hx && hy ? (factorX + factorY) / 2 : (factorX || factorY);
            const minFactor = Math.max(MIN_SIZE / b.w, MIN_SIZE / b.h);
            let f = Math.max(minFactor, factor);

            // snap the dragged edge(s) and scale the other side along (unrotated images only)
            if (snapActive(event) && unrotated) {
                let best: { shift: number; factor: number; axis: 'x' | 'y'; target: number } | null = null;
                if (hx) {
                    const fixed = b.cx - hx * b.w / 2;
                    const snap = findSnap([fixed + hx * b.w * f], drag.targets.x, threshold);
                    if (snap) best = { shift: snap.shift, factor: Math.abs(snap.target - fixed) / b.w, axis: 'x', target: snap.target };
                }
                if (hy) {
                    const fixed = b.cy - hy * b.h / 2;
                    const snap = findSnap([fixed + hy * b.h * f], drag.targets.y, threshold);
                    if (snap && (!best || Math.abs(snap.shift) < Math.abs(best.shift)))
                        best = { shift: snap.shift, factor: Math.abs(snap.target - fixed) / b.h, axis: 'y', target: snap.target };
                }
                if (best && best.factor >= minFactor) {
                    f = best.factor;
                    guides.value[best.axis] = [best.target];
                }
            }

            w = b.w * f;
            h = b.h * f;
        } else {
            if (hx) w = Math.max(MIN_SIZE, b.w + hx * localX);
            if (hy) h = Math.max(MIN_SIZE, b.h + hy * localY);

            // snap the dragged edge (unrotated images only)
            if (snapActive(event) && unrotated) {
                if (hx) {
                    const fixed = b.cx - hx * b.w / 2;
                    const snap = findSnap([fixed + hx * w], drag.targets.x, threshold);
                    if (snap && Math.abs(snap.target - fixed) >= MIN_SIZE) {
                        w = Math.abs(snap.target - fixed);
                        guides.value.x = [snap.target];
                    }
                }
                if (hy) {
                    const fixed = b.cy - hy * b.h / 2;
                    const snap = findSnap([fixed + hy * h], drag.targets.y, threshold);
                    if (snap && Math.abs(snap.target - fixed) >= MIN_SIZE) {
                        h = Math.abs(snap.target - fixed);
                        guides.value.y = [snap.target];
                    }
                }
            }
        }

        const offsetX = hx * (w - b.w) / 2;
        const offsetY = hy * (h - b.h) / 2;
        const cx = b.cx + offsetX * cos - offsetY * sin;
        const cy = b.cy + offsetX * sin + offsetY * cos;

        // with the aspect ratio kept, height: auto stays auto so the image never distorts
        const writeWidth = keepAspect || hx !== 0;
        const writeHeight = keepAspect ? !drag.heightAuto : hy !== 0;
        const s = drag.scale;

        editStyle((d) => {
            if (writeWidth) setCssValue(d, 'width', percent(w / Math.abs(s.x), vw));
            if (writeHeight) setCssValue(d, 'height', percent(h / Math.abs(s.y), vh));
            setCssValue(d, 'left', percent(cx, vw));
            setCssValue(d, 'top', percent(cy, vh));
        });
    };

    const stopDrag = () => {
        if (dragFrame) {
            cancelAnimationFrame(dragFrame);
            applyDrag();
        }
        drag = null;
        latestPointer = null;
        isDragging.value = false;
        guides.value = { x: [], y: [] };
        window.removeEventListener('pointermove', onDragMove);
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);
    };

    // Is a stage point inside the (rotated) selection box?
    const isInsideBox = (point: { x: number; y: number }, b: EditorBox) => {
        const rad = -b.rot * Math.PI / 180;
        const dx = point.x - b.cx;
        const dy = point.y - b.cy;
        const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
        const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
        return Math.abs(localX) <= b.w / 2 && Math.abs(localY) <= b.h / 2;
    };

    // Clicking an image selects it and dragging moves it right away. When images overlap,
    // a click inside the already selected image keeps it selected instead of picking the one on top.
    const onImagePointerDown = (event: PointerEvent, index: number) => {
        if (event.button !== 0 || wantsPan(event)) return;
        const keepSelected = current.value && !current.value.locked && box.value && isInsideBox(toStage(event), box.value);
        if (!keepSelected && index !== selected.value) {
            selectImage(index);
            measure();
        }
        startDrag(event, 'move');
    };

    // resize handles: [hx, hy, cursor]
    const HANDLES: Array<[number, number, string]> = [
        [-1, -1, 'nwse-resize'], [0, -1, 'ns-resize'], [1, -1, 'nesw-resize'],
        [-1,  0, 'ew-resize'],                         [1,  0, 'ew-resize'],
        [-1,  1, 'nesw-resize'], [0,  1, 'ns-resize'], [1,  1, 'nwse-resize'],
    ];

    return {
        isDragActive,
        isDragging,
        guides,
        SNAP_DISTANCE,
        snapping,
        snapActive,
        collectSnapTargets,
        findSnap,
        toStage,
        isAuto,
        startDrag,
        onDragMove,
        applyDrag,
        stopDrag,
        isInsideBox,
        onImagePointerDown,
        HANDLES,
    };
}
