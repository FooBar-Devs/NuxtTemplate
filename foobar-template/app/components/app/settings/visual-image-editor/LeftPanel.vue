<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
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
        <ContainersBlock collapsable no-padding
            :expanded-class="(leftTab === 'theme' ? 'min-w-104' : 'min-w-72') + ' p-3! pl-5! bg-UI-bg-light/75 dark:bg-UI-bg-dark/75'">
            <div class="flex-col-full gap-0">

                <!-- tabs with their panels -->
                <ButtonsTabs v-model="leftTab" slim stretch name="visualEditorLeft" :label="$t('editor.sidePanel')" class="grow min-h-0"
                    :tabs="[{ value: 'images', label: $t('editor.tabImages'), icon: 'tabler:photo' }, { value: 'theme', label: $t('editor.tabTheme'), icon: 'tabler:palette' }]">
                    <template #images>
                        <div class="flex flex-col grow min-h-0"><AppSettingsVisualImageEditorImageList/></div>
                    </template>
                    <template #theme>
                        <AppSettingsVisualImageEditorThemePanel/>
                    </template>
                </ButtonsTabs>
            </div>
        </ContainersBlock>
    </div>
</template>
