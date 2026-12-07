<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Visual image editor: drag, resize and rotate theme images over a live, non-interactive copy of the app.
    // State and logic live in composables/useVisualImageEditor.ts (shared with the child components through provide / inject).
    import { createVisualImageEditor, provideVisualImageEditor } from '~/composables/useVisualImageEditor';
    import type { EditorVariant } from '~/composables/visual-image-editor/base';

    const props = defineProps({
        // theme variant opened first
        variant:    { type: String as PropType<EditorVariant>, default: 'light', required: false },

        // image selected when the editor opens
        startIndex: { type: Number, default: 0, required: false },
    });

    // editor visibility (v-model:open)
    const open = defineModel<boolean>('open', { default: false });

    provideVisualImageEditor(createVisualImageEditor(props, open));
</script>

<template>
    <Teleport to="#app-root">
        <Transition enter-from-class="opacity-0" leave-to-class="opacity-0"
            enter-active-class="transition-300" leave-active-class="transition-300">

            <!-- BACKDROP -->
            <!-- z-5: above the app root, below teleported dropdown lists (z-10) -->
            <div v-if="open" class="fixed wh-full z-1000 flex-center p-4 bg-black/50 backdrop-blur-sm"
                @pointerdown.self="open = false">

                <!-- EDITOR WINDOW: the canvas fills it, header and sidebars float above as glass panels -->
                <div class="relative wh-full overflow-hidden rounded-2xl shadow-dark dark:shadow-light
                    text-UI-text-dark dark:text-UI-text-light">

                    <AppSettingsVisualImageEditorStage/>
                    <AppSettingsVisualImageEditorHeader/>
                    <AppSettingsVisualImageEditorLeftPanel/>
                    <AppSettingsVisualImageEditorPropertiesPanel/>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
