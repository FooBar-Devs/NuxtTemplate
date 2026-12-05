// Visual image editor - base: props, visibility, constants, view zoom/pan, aspect lock, info popover.
// Part of composables/useVisualImageEditor.ts (see there).
import type { Ref } from 'vue';

export type EditorVariant = 'light' | 'dark';
export type EditorDragMode = 'move' | 'resize' | 'rotate';

export interface VisualImageEditorProps {
    variant: EditorVariant; // theme variant opened first
    startIndex: number;     // image selected when the editor opens
}

export function createEditorBase(props: Readonly<VisualImageEditorProps>, open: Ref<boolean>) {
    const themeStore = useThemeStore();

    // v-tip directive: global (plugins/tooltip.ts)

    // max images per theme variant
    const MAX_IMAGES = 10;

    // smallest size an image can be resized to (stage px)
    const MIN_SIZE = 8;

    // 1x1 transparent pixel used for url: 'transparent' images (background-only images)
    const TRANSPARENT_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    const BLEND_MODES = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge',
        'color-burn', 'soft-light', 'hard-light', 'difference', 'exclusion', 'luminosity'];
    // example image for the object-fit previews (portrait, so every mode looks different in a 4:3 frame)
    const FIT_PREVIEW_IMAGE = 'https://upload.wikimedia.org/wikipedia/sco/7/70/Bob_at_Easel.jpg?utm_source=sco.wikipedia.org&utm_campaign=imageinfo&utm_content=original';

    // object-fit options shown as previews (fill is the browser default); label is a getter, so it is translated
    // (and tracked) when the panel renders
    const FIT_MODES = (['cover', 'contain', 'fill'] as const).map((value) => ({
        value,
        get label() { return translate(`editor.props.fitModes.${value}`); },
    }));

    // view zoom & pan and the aspect lock (shared by selection, stage, dragging and the size inputs)
    const zoom = ref(1);
    const pan = ref({ x: 0, y: 0 });
    // keep the aspect ratio when typing a width or height
    const lockAspect = ref(true);

    // info popover
    const infoOpen = ref(false);
    const infoRef = ref<HTMLElement | null>(null);
    const infoPopoverRef = ref<HTMLElement | null>(null);
    onClickOutside(infoRef, () => { infoOpen.value = false; }, { ignore: [infoPopoverRef] });

    return {
        props,
        open,
        themeStore,
        MAX_IMAGES,
        MIN_SIZE,
        TRANSPARENT_PIXEL,
        BLEND_MODES,
        FIT_PREVIEW_IMAGE,
        FIT_MODES,
        zoom,
        pan,
        lockAspect,
        infoOpen,
        infoRef,
        infoPopoverRef,
    };
}
