// Visual image editor - selected image, variant tabs, current image and its CSS declarations.
// Part of composables/useVisualImageEditor.ts (see there).
import type { EditorVariant, createEditorBase } from './base';

export type UseEditorSelectionDeps = Pick<ReturnType<typeof createEditorBase>, 'props' | 'open' | 'themeStore' | 'TRANSPARENT_PIXEL' | 'zoom' | 'pan'>;

export function useEditorSelection(ctx: UseEditorSelectionDeps) {
    const {
        props,
        open,
        themeStore,
        TRANSPARENT_PIXEL,
        zoom,
        pan,
    } = ctx;

    const activeVariant = ref<EditorVariant>(props.variant);
    const selected = ref(0);

    const images = computed(() => themeStore.selectedTheme.images[activeVariant.value]);
    const current = computed<ThemeImage | undefined>(() => images.value[selected.value]);
    const declarations = computed(() => parseCssStyle(current.value?.style ?? ''));

    // v-model helpers for the selected image (always strings, write only when an image is selected)
    const currentUrl = computed({
        get: () => current.value?.url ?? '',
        set: (value: string) => { if (current.value) current.value.url = value; },
    });
    const currentStyle = computed({
        get: () => current.value?.style ?? '',
        set: (value: string) => { if (current.value) current.value.style = value; },
    });

    // remounts the property inputs when their source changes outside of them
    const formKey = ref(0);

    // selects an image by index; -1 deselects
    const selectImage = (index: number) => {
        if (index === selected.value) return;
        selected.value = index;
        formKey.value++;
    };

    // clicking the selected row in the list deselects it
    const toggleSelect = (index: number) => selectImage(index === selected.value ? -1 : index);

    const switchVariant = (variant: EditorVariant) => {
        if (variant === activeVariant.value) return;
        zoom.value = 1;
        pan.value = { x: 0, y: 0 };
        activeVariant.value = variant;
        selected.value = 0;
        formKey.value++;
    };

    // variant tab click: while the editor is open the variant follows the app's mode, so this switches the mode
    // (a quick reveal shaped like the clicked tab) and the isDarkMode watcher below switches the tab inside that
    // transition, so the editor's images change with the animation instead of before it
    const selectVariant = (variant: EditorVariant) => {
        if (variant === activeVariant.value) return;
        const dark = variant === 'dark';
        if (!open.value || themeStore.isDarkMode === dark) return switchVariant(variant);

        const tab = document.activeElement?.closest('[role="tab"]');
        themeStore.setDarkMode(dark, elementOrigin(tab) ?? { x: innerWidth / 2, y: innerHeight / 2 }, 'fast');
    };

    // the edited variant and the app's light/dark mode always match: the mode switches the tab (below), and a variant set
    // directly (not through selectVariant) switches the mode, revealed from the editor's centre
    watch(activeVariant, (variant) => {
        if (open.value && themeStore.isDarkMode !== (variant === 'dark')) {
            const tab = document.activeElement?.closest('[role="tab"]');
            themeStore.toggleTheme(elementOrigin(tab) ?? { x: innerWidth / 2, y: innerHeight / 2 }, 'fast');
        }
    });
    watch(() => themeStore.isDarkMode, (dark) => {
        if (open.value) {
            switchVariant(dark ? 'dark' : 'light')
        };
    });

    // Resolves the image source the same way the page background does
    const imageSrc = (image: ThemeImage) =>
        image.url === '' ? 'https://picsum.photos/200'
            : image.url === 'transparent' ? TRANSPARENT_PIXEL
                : image.url;

    // File name shown in the image list
    const imageLabel = (image: ThemeImage, index: number) => {
        const name = image.url.split(/[?#]/)[0]?.split('/').pop();
        return image.url && image.url !== 'transparent' && name ? decodeURIComponent(name) : translate('editor.list.image', { n: index + 1 });
    };

    return {
        activeVariant,
        selected,
        images,
        current,
        declarations,
        currentUrl,
        currentStyle,
        formKey,
        selectImage,
        toggleSelect,
        switchVariant,
        selectVariant,
        imageSrc,
        imageLabel,
    };
}
