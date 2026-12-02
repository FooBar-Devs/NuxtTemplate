// Visual image editor - quick properties of the selected image (opacity, blur, fit, blend, ...).
// Part of composables/useVisualImageEditor.ts (see there).
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';
import type { useEditorStage } from './stage';
import type { useEditorGeometry } from './geometry';
import type { useEditorDragging } from './dragging';

export type UseEditorPropertiesDeps = Pick<ReturnType<typeof useEditorSelection>, 'declarations'> & Pick<ReturnType<typeof useEditorHistory>, 'editStyle'> & Pick<ReturnType<typeof useEditorStage>, 'viewport'> & Pick<ReturnType<typeof useEditorGeometry>, 'box' | 'readRotation' | 'normalizePosition'> & Pick<ReturnType<typeof useEditorDragging>, 'isAuto'>;

export function useEditorProperties(ctx: UseEditorPropertiesDeps) {
    const {
        declarations,
        editStyle,
        viewport,
        box,
        readRotation,
        normalizePosition,
        isAuto,
    } = ctx;

    // setters skip unchanged values (inputs emit their value on mount)
    const opacity = computed({
        get: () => {
            const value = getCssValue(declarations.value, 'opacity');
            if (!value) return 100;
            const n = parseFloat(value);
            return Math.round(value.endsWith('%') ? n : n * 100);
        },
        set: (value: number) => value !== opacity.value && editStyle((d) => setCssValue(d, 'opacity', value >= 100 ? null : `${value}%`), 'opacity'),
    });

    const blur = computed({
        get: () => {
            const match = getCssValue(declarations.value, 'filter').match(/blur\(\s*([\d.]+)px\s*\)/);
            return match ? parseFloat(match[1] ?? '0') : 0;
        },
        set: (value: number) => value !== blur.value && editStyle((d) => {
            const filters = splitCssFunctions(getCssValue(d, 'filter')).filter((f) => !/^blur\(/i.test(f));
            if (value > 0) filters.push(`blur(${value}px)`);
            setCssValue(d, 'filter', filters.join(' ') || null);
        }, 'blur'),
    });

    const zIndex = computed({
        get: () => {
            const n = parseInt(getCssValue(declarations.value, 'z-index'));
            return Number.isFinite(n) ? n : 0;
        },
        set: (value: number | null) => (value ?? 0) !== zIndex.value && editStyle((d) => setCssValue(d, 'z-index', value == null ? null : `${Math.round(value)}`), 'z-index'),
    });

    const rotation = computed({
        get: () => Math.round(readRotation(declarations.value) * 10) / 10,
        set: (value: number | null) => (value ?? 0) !== rotation.value && editStyle((d) => {
            // centered position first, so the rotation happens around the image center
            if (box.value) normalizePosition(d, box.value);
            setCssValue(d, 'rotate', value ? `${value}deg` : null);
        }, 'rotate'),
    });

    // no object-fit means the browser default, fill
    const objectFit = computed({
        get: () => getCssValue(declarations.value, 'object-fit') || 'fill',
        set: (value: string) => value !== objectFit.value && editStyle((d) => setCssValue(d, 'object-fit', value === 'fill' ? null : value), 'object-fit'),
    });

    // object-fit only has a visible effect when both width and height are set
    const fitApplies = computed(() =>
        !isAuto(getCssValue(declarations.value, 'width')) && !isAuto(getCssValue(declarations.value, 'height')));

    const blendMode = computed({
        get: () => getCssValue(declarations.value, 'mix-blend-mode') || 'normal',
        set: (value: string) => value !== blendMode.value && editStyle((d) => setCssValue(d, 'mix-blend-mode', value === 'normal' ? null : value), 'blend'),
    });

    const pixelated = computed({
        get: () => getCssValue(declarations.value, 'image-rendering') === 'pixelated',
        set: (value: boolean) => value !== pixelated.value && editStyle((d) => setCssValue(d, 'image-rendering', value ? 'pixelated' : null), 'pixelated'),
    });

    // Toggles a transform function such as scaleX(-1)
    const hasTransform = (fn: string) => splitCssFunctions(getCssValue(declarations.value, 'transform')).includes(fn);
    const toggleTransform = (fn: string) => editStyle((d) => {
        const list = splitCssFunctions(getCssValue(d, 'transform'));
        const next = list.includes(fn) ? list.filter((f) => f !== fn) : [...list, fn];
        setCssValue(d, 'transform', next.join(' ') || null);
    }, '');

    // Places the image in the screen center
    const centerImage = () => {
        if (!box.value) return;
        const { width: vw, height: vh } = viewport.value;
        editStyle((d) => normalizePosition(d, { ...box.value!, cx: vw / 2, cy: vh / 2 }), '');
    };

    // Stretches the image over the whole screen
    const fillScreen = () => editStyle((d) => {
        normalizePosition(d, { cx: viewport.value.width / 2, cy: viewport.value.height / 2, w: 0, h: 0, rot: 0 });
        setCssValue(d, 'width', '100%');
        setCssValue(d, 'height', '100%');
        setCssValue(d, 'object-fit', getCssValue(d, 'object-fit') || 'cover');
        setCssValue(d, 'scale', null);
        setCssValue(d, 'rotate', null);
    }, '');

    // Returns the image to its natural size
    const naturalSize = () => editStyle((d) => {
        setCssValue(d, 'width', 'auto');
        setCssValue(d, 'height', 'auto');
        setCssValue(d, 'scale', null);
    }, '');

    return {
        opacity,
        blur,
        zIndex,
        rotation,
        objectFit,
        fitApplies,
        blendMode,
        pixelated,
        hasTransform,
        toggleTransform,
        centerImage,
        fillScreen,
        naturalSize,
    };
}
