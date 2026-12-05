// Visual image editor - layer list: order, flags, drag reorder.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';
import type { useEditorGeometry } from './geometry';

export type UseEditorLayersDeps = Pick<ReturnType<typeof createEditorBase>, 'themeStore'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'images' | 'current' | 'formKey'> & Pick<ReturnType<typeof useEditorHistory>, 'pushHistory'> & Pick<ReturnType<typeof useEditorGeometry>, 'measure'>;

export function useEditorLayers(ctx: UseEditorLayersDeps) {
    const {
        themeStore,
        activeVariant,
        selected,
        images,
        current,
        formKey,
        pushHistory,
        measure,
    } = ctx;

    // z-index of an image (auto counts as 0)
    const zOf = (image: ThemeImage) => {
        const n = parseInt(getCssValue(parseCssStyle(image.style), 'z-index'));
        return Number.isFinite(n) ? n : 0;
    };

    // list entries from front to back, split by the app content (z > 0 in front of it, z <= 0 behind it)
    type LayerEntry = { kind: 'image'; index: number; image: ThemeImage } | { kind: 'content' };
    const layerEntries = computed<LayerEntry[]>(() => {
        const sorted = images.value
            .map((image, index) => ({ image, index, z: zOf(image) }))
            .sort((a, b) => b.z - a.z || b.index - a.index);
        const toEntry = ({ image, index }: { image: ThemeImage; index: number }): LayerEntry => ({ kind: 'image', index, image });
        return [
            ...sorted.filter((e) => e.z > 0).map(toEntry),
            { kind: 'content' },
            ...sorted.filter((e) => e.z <= 0).map(toEntry),
        ];
    });

    // Short description of an image for the list
    const imageInfo = (image: ThemeImage) => {
        const d = parseCssStyle(image.style);
        const tags: string[] = [];
        const opacityValue = getCssValue(d, 'opacity');
        const rotateValue = getCssValue(d, 'rotate');
        const blurMatch = getCssValue(d, 'filter').match(/blur\(\s*([\d.]+px)\s*\)/);
        const blendValue = getCssValue(d, 'mix-blend-mode');
        if (opacityValue) tags.push(translate('editor.list.opacityTag', { value: opacityValue }));
        if (rotateValue) tags.push(`↻ ${rotateValue}`);
        if (blurMatch) tags.push(`blur ${blurMatch[1]}`);
        if (blendValue) tags.push(blendValue);
        if (image.url === 'transparent' || /url\(/.test(getCssValue(d, 'background'))) tags.push(translate('editor.list.backgroundTag'));
        return {
            z: getCssValue(d, 'z-index') || 'auto',
            size: `${getCssValue(d, 'width') || 'auto'} × ${getCssValue(d, 'height') || 'auto'}`,
            tags,
        };
    };

    // Sets a boolean flag on an image (removed when false to keep the theme JSON clean)
    const toggleFlag = (image: ThemeImage, flag: 'hidden' | 'locked') => {
        pushHistory();
        if (image[flag]) delete image[flag];
        else image[flag] = true;
        if (image === current.value) nextTick(measure);
    };

    // drag & drop reordering in the list
    const draggedLayer = ref<number | null>(null);
    const dropPosition = ref<number | null>(null);

    const onLayerDragStart = (event: DragEvent, index: number) => {
        draggedLayer.value = index;
        event.dataTransfer?.setData('text/plain', String(index));
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    };

    const layerListEl = ref<HTMLElement | null>(null);

    // Handles dragover for the whole list: the drop position is the insertion index before the first
    // row whose middle is below the cursor, so gaps between rows work too. dropEffect must match
    // effectAllowed ('move'), otherwise Firefox refuses the drop.
    const onLayerListDragOver = (event: DragEvent) => {
        if (draggedLayer.value === null) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

        const rows = layerListEl.value?.querySelectorAll<HTMLElement>('[data-layer-position]') ?? [];
        let position = layerEntries.value.length;
        for (const row of rows) {
            const rect = row.getBoundingClientRect();
            if (event.clientY < rect.top + rect.height / 2) {
                position = Number(row.dataset.layerPosition);
                break;
            }
        }
        dropPosition.value = position;
    };

    const onLayerDragEnd = () => {
        draggedLayer.value = null;
        dropPosition.value = null;
    };

    // Moves the dragged image and renumbers z-index: front images get n…1, back images -1…-n
    const onLayerDrop = () => {
        const dragged = draggedLayer.value;
        const position = dropPosition.value;
        onLayerDragEnd();
        if (dragged === null || position === null) return;

        // -1 marks the app content divider
        const order = layerEntries.value.map((entry) => entry.kind === 'content' ? -1 : entry.index);
        const from = order.indexOf(dragged);
        const to = position > from ? position - 1 : position;
        if (from === -1 || to === from) return;
        order.splice(from, 1);
        order.splice(to, 0, dragged);

        const divider = order.indexOf(-1);
        const front = order.slice(0, divider);
        const back = order.slice(divider + 1);

        pushHistory();
        const list = images.value;
        const selectedImage = current.value;
        const setZ = (image: ThemeImage | undefined, z: number) => {
            if (!image) return;
            const d = parseCssStyle(image.style);
            setCssValue(d, 'z-index', `${z}`);
            image.style = serializeCssStyle(d);
        };
        front.forEach((index, i) => setZ(list[index], front.length - i));
        back.forEach((index, i) => setZ(list[index], -(i + 1)));

        // keep the array (DOM) order back ⇒ front as well
        const reordered = [...back].reverse().concat([...front].reverse())
            .map((index) => list[index])
            .filter((image): image is ThemeImage => !!image);
        themeStore.selectedTheme.images[activeVariant.value] = reordered;
        selected.value = selectedImage ? reordered.indexOf(selectedImage) : -1;
        formKey.value++;
    };

    return {
        zOf,
        layerEntries,
        imageInfo,
        toggleFlag,
        draggedLayer,
        dropPosition,
        onLayerDragStart,
        layerListEl,
        onLayerListDragOver,
        onLayerDragEnd,
        onLayerDrop,
    };
}
