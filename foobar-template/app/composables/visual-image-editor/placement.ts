// Visual image editor - position & size inputs in % of the screen.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorHistory } from './history';
import type { useEditorStage } from './stage';
import type { useEditorGeometry } from './geometry';
import type { useEditorDragging } from './dragging';

export type UseEditorPlacementDeps = Pick<ReturnType<typeof createEditorBase>, 'lockAspect'> & Pick<ReturnType<typeof useEditorHistory>, 'editStyle'> & Pick<ReturnType<typeof useEditorStage>, 'viewport'> & Pick<ReturnType<typeof useEditorGeometry>, 'box' | 'readScale' | 'percent' | 'normalizePosition'> & Pick<ReturnType<typeof useEditorDragging>, 'isAuto'>;

export function useEditorPlacement(ctx: UseEditorPlacementDeps) {
    const {
        lockAspect,
        editStyle,
        viewport,
        box,
        readScale,
        percent,
        normalizePosition,
        isAuto,
    } = ctx;

    const round2 = (n: number) => Math.round(n * 100) / 100;
    const changed = (value: number | null, previous: number) => value != null && Math.abs(value - previous) >= 0.005;

    const posX = computed({
        get: () => box.value ? round2(box.value.cx / viewport.value.width * 100) : 0,
        set: (value: number | null) => {
            if (!box.value || !changed(value, posX.value)) return;
            editStyle((d) => normalizePosition(d, { ...box.value!, cx: value! / 100 * viewport.value.width }), 'pos-x');
        },
    });

    const posY = computed({
        get: () => box.value ? round2(box.value.cy / viewport.value.height * 100) : 0,
        set: (value: number | null) => {
            if (!box.value || !changed(value, posY.value)) return;
            editStyle((d) => normalizePosition(d, { ...box.value!, cy: value! / 100 * viewport.value.height }), 'pos-y');
        },
    });

    const sizeW = computed({
        get: () => box.value ? round2(box.value.w / viewport.value.width * 100) : 0,
        set: (value: number | null) => {
            const b = box.value;
            if (!b || !changed(value, sizeW.value) || value! <= 0) return;
            const { width: vw, height: vh } = viewport.value;
            const w = value! / 100 * vw;
            editStyle((d) => {
                normalizePosition(d, b);
                const s = readScale(d);
                setCssValue(d, 'width', percent(w / Math.abs(s.x), vw));
                if (lockAspect.value && !isAuto(getCssValue(d, 'height')))
                    setCssValue(d, 'height', percent(b.h * (w / b.w) / Math.abs(s.y), vh));
            }, 'size-w');
        },
    });

    const sizeH = computed({
        get: () => box.value ? round2(box.value.h / viewport.value.height * 100) : 0,
        set: (value: number | null) => {
            const b = box.value;
            if (!b || !changed(value, sizeH.value) || value! <= 0) return;
            const { width: vw, height: vh } = viewport.value;
            const h = value! / 100 * vh;
            editStyle((d) => {
                normalizePosition(d, b);
                const s = readScale(d);
                setCssValue(d, 'height', percent(h / Math.abs(s.y), vh));
                if (lockAspect.value && !isAuto(getCssValue(d, 'width')))
                    setCssValue(d, 'width', percent(b.w * (h / b.h) / Math.abs(s.x), vw));
            }, 'size-h');
        },
    });

    // position/size readout in % of the screen
    const readout = computed(() => {
        if (!box.value) return null;
        const { width: vw, height: vh } = viewport.value;
        const round = (n: number) => Math.round(n * 10) / 10;
        return {
            x: round(box.value.cx / vw * 100),
            y: round(box.value.cy / vh * 100),
            w: round(box.value.w / vw * 100),
            h: round(box.value.h / vh * 100),
        };
    });

    return {
        round2,
        changed,
        posX,
        posY,
        sizeW,
        sizeH,
        readout,
    };
}
