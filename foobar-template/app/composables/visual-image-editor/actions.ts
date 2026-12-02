// Visual image editor - add / remove images.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';

export type UseEditorActionsDeps = Pick<ReturnType<typeof createEditorBase>, 'themeStore' | 'MAX_IMAGES'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'images' | 'current' | 'formKey' | 'selectImage'> & Pick<ReturnType<typeof useEditorHistory>, 'pushHistory'>;

export function useEditorActions(ctx: UseEditorActionsDeps) {
    const {
        themeStore,
        MAX_IMAGES,
        activeVariant,
        selected,
        images,
        current,
        formKey,
        selectImage,
        pushHistory,
    } = ctx;

    // Deletes an image from the list, keeping the selection on the same image when possible
    const deleteImageAt = (index: number) => {
        pushHistory();
        themeStore.deleteImage(activeVariant.value, index);
        if (selected.value === index) selected.value = -1;
        else if (selected.value > index) selected.value--;
        formKey.value++;
    };

    const addImage = () => {
        if (images.value.length >= MAX_IMAGES) return;
        pushHistory();
        themeStore.addImage(activeVariant.value);
        selectImage(images.value.length - 1);
    };

    const removeImage = () => {
        if (!current.value) return;
        pushHistory();
        themeStore.deleteImage(activeVariant.value, selected.value);
        selected.value = Math.min(selected.value, images.value.length - 1);
        formKey.value++;
    };

    return {
        deleteImageAt,
        addImage,
        removeImage,
    };
}
