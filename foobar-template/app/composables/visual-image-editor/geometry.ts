// Visual image editor - measuring image boxes (stage px and % of the screen).
// Part of composables/useVisualImageEditor.ts (see there).
import type { useEditorSelection } from './selection';
import type { useEditorStage } from './stage';

export interface EditorBox { cx: number; cy: number; w: number; h: number; rot: number }

export type UseEditorGeometryDeps = Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'current'> & Pick<ReturnType<typeof useEditorStage>, 'viewport' | 'stage' | 'scale' | 'imageEls'>;

export function useEditorGeometry(ctx: UseEditorGeometryDeps) {
    const {
        activeVariant,
        selected,
        current,
        viewport,
        stage,
        scale,
        imageEls,
    } = ctx;

    // selected image box in stage px: center, visual size (incl. scale) and rotation
    const box = ref<EditorBox | null>(null);

    const toNumber = (value: string | undefined) => {
        if (!value) return NaN;
        return value.trim().endsWith('%') ? parseFloat(value) / 100 : parseFloat(value);
    };

    // Reads the individual `scale` property ("2", "200%", "1.5 2")
    const readScale = (d: CssDeclarations) => {
        const value = getCssValue(d, 'scale');
        if (!value || value === 'none') return { x: 1, y: 1 };
        const [first, second] = value.split(/\s+/);
        const x = Number.isFinite(toNumber(first)) ? toNumber(first) : 1;
        const y = Number.isFinite(toNumber(second)) ? toNumber(second) : x;
        return { x: x || 1, y: y || 1 };
    };

    // Reads the individual `rotate` property in degrees
    const readRotation = (d: CssDeclarations) => {
        const match = getCssValue(d, 'rotate').match(/^(-?[\d.]+)\s*(deg|turn|rad)?$/);
        if (!match) return 0;
        const value = parseFloat(match[1] ?? '0');
        if (match[2] === 'turn') return value * 360;
        if (match[2] === 'rad') return value * 180 / Math.PI;
        return value;
    };

    // Measures the selected image on the stage
    const measure = () => {
        const el = imageEls[selected.value];
        const stageEl = stage.value;
        if (!el || !stageEl || !current.value || current.value.hidden) {
            box.value = null;
            return;
        }
        const d = parseCssStyle(current.value.style);
        const s = readScale(d);
        const rect = el.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const k = scale.value;
        box.value = {
            cx: (rect.left + rect.width / 2 - stageRect.left) / k,
            cy: (rect.top + rect.height / 2 - stageRect.top) / k,
            w: el.offsetWidth * Math.abs(s.x),
            h: el.offsetHeight * Math.abs(s.y),
            rot: readRotation(d),
        };
    };

    watch(
        () => [current.value?.style, current.value?.url, current.value?.hidden, selected.value, activeVariant.value, scale.value,
               viewport.value.width, viewport.value.height],
        () => nextTick(measure),
    );

    const percent = (value: number, total: number) => `${Math.round(value / total * 10000) / 100}%`;

    // Rewrites the position as a centered percentage (left/top + translate: -50% -50%),
    // keeping the image exactly where it is. The individual `translate` property is applied
    // before `rotate` / `scale`, so rotating and scaling always happen around the image center.
    // Other transforms (flip, etc.) are kept.
    const normalizePosition = (d: CssDeclarations, b: EditorBox) => {
        ['top', 'right', 'bottom', 'left', 'inset'].forEach((p) => setCssValue(d, p, null));
        const rest = splitCssFunctions(getCssValue(d, 'transform')).filter((f) => !/^translate/i.test(f));
        setCssValue(d, 'transform', rest.join(' ') || null);
        setCssValue(d, 'translate', '-50% -50%');
        setCssValue(d, 'left', percent(b.cx, viewport.value.width));
        setCssValue(d, 'top', percent(b.cy, viewport.value.height));
    };

    return {
        box,
        toNumber,
        readScale,
        readRotation,
        measure,
        percent,
        normalizePosition,
    };
}
