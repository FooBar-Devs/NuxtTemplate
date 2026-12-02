<script setup lang="ts">
    // Left sidebar: tabs between the image list and the theme panel.
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        leftTab,
        leftPanelEl,
    } = useVisualImageEditor();
</script>

<template>
    <!-- LEFT SIDEBAR: image list (layers, front to back) -->
    <div ref="leftPanelEl" class="absolute left-2 top-14 bottom-2 z-20 flex">
        <ContainersBlock collapsable
            :expanded-class="(leftTab === 'theme' ? 'min-w-104' : 'min-w-72') + ' p-3! pl-5! bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75'">

            <!-- tabs with their panels -->
            <ButtonsTabs v-model="leftTab" slim stretch name="visualEditorLeft" label="Bočna ploča" class="grow min-h-0"
                :tabs="[{ value: 'images', label: 'Slike', icon: 'tabler:photo' }, { value: 'theme', label: 'Tema', icon: 'tabler:palette' }]">
                <template #images>
                    <div class="flex flex-col grow min-h-0"><AppSettingsVisualImageEditorImageList/></div>
                </template>
                <template #theme>
                    <AppSettingsVisualImageEditorThemePanel/>
                </template>
            </ButtonsTabs>
        </ContainersBlock>
    </div>
</template>
