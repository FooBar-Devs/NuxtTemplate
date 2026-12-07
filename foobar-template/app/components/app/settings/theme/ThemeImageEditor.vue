<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    interface Props {
        selectedTheme: ColorTheme;
    }

    const props = defineProps<Props>();

    const themeStore = useThemeStore();

    // visual editor state
    const editorOpen = ref(false);
    const editorVariant = ref<'light' | 'dark'>('light');
    const editorIndex = ref(0);

    // Opens the visual editor for a theme variant, optionally with an image selected.
    // The settings panel and the quick actions get out of the way (the editor is teleported, so it stays open).
    const openEditor = (variant: 'light' | 'dark', index = 0) => {
        themeStore.settingsOpen = false;
        themeStore.quickActionsCollapsed = true;
        editorVariant.value = variant;
        editorIndex.value = index;
        editorOpen.value = true;
    };
</script>

<template>
    <div class="flex flex-col gap-2">
        <p class="font-bold text-lg uppercase mt-4 -mb-2">{{ $t('settings.sections.images') }}:</p>

        <!-- VISUAL EDITOR -->
        <ButtonsButton id="tutorial-visual-editor" slim class="h-9! px-4! text-sm!" type="button" @click="openEditor(themeStore.isDarkMode ? 'dark' : 'light')">
            <span class="flex-center gap-1.5">
                <Icon name="tabler:photo-edit" class="text-xl"/> {{ $t('settings.images.editVisually') }}
            </span>
        </ButtonsButton>

        <div class="flex w-full justify-around gap-2">
            <div v-for="variant, j in (['light', 'dark'] as const)" :key="variant"
                class="flex flex-col w-1/2">

                <p class="font-bold mb-2 sticky top-8 z-1 py-1 text-center bg-UI-bg-light dark:bg-UI-bg-dark rounded border border-UI-bg-dark/25 dark:border-UI-bg-light/25">
                    {{ variant === 'light' ? $t('common.lightTheme') : $t('common.darkTheme') }}
                </p>

                <div v-for="image, i in selectedTheme.images[variant]"
                    class="flex flex-col gap-1 items-center px-1 pt-1 pb-3 border dark:border-UI-bg-light/25 rounded-lg mt-2">

                    <div class="flex w-full gap-1">
                        <InputsText class="w-full" v-model="image.url" slim
                            :name="themeStore.defaultTheme.name+'_'+variant+'_imageURL_'+i"
                            :placeholder="$t('settings.images.url')" :maxlength="300"/>

                        <ButtonsButton @mouseenter="setTooltip($t('settings.images.editVisually'))" @mouseleave="setTooltip()"
                            @click="openEditor(variant, i); setTooltip();"
                            slim class="px-0! min-w-7 aspect-square" outline type="button">
                            <div class="flex-center">
                                <Icon class="text-xl" name="tabler:photo-edit"/>
                            </div>
                        </ButtonsButton>

                        <ButtonsButton @mouseenter="setTooltip($t('settings.images.remove'))" @mouseleave="setTooltip()"
                            @click="themeStore.deleteImage(variant, i); setTooltip();"
                            slim class="px-0! min-w-7 aspect-square" outline color-outline="error" type="button">
                            <div class="flex-center">
                                <Icon class="text-xl" name="tabler:trash"/>
                            </div>
                        </ButtonsButton>
                    </div>

                    <div class="flex w-full gap-1 -mb-4">
                        <ContainersImagePreview class="aspect-square max-h-24 min-w-24 mb-2 cursor-pointer" :image="themeStore.getImagePreview(image)"
                            @click="openEditor(variant, i)"/>
                        <InputsTextArea class="grow w-0!" :height="96" v-model="image.style"
                            slim name="imageStyle" :placeholder="$t('settings.images.style')"/>
                    </div>
                </div>

                <ButtonsButton slim class="min-h-fit py-1 mt-2" type="button"
                    :disabled="selectedTheme.images[variant].length >= 10"
                    @click="themeStore.addImage(variant)">
                    <span v-if="selectedTheme.images[variant].length < 10">{{ $t('settings.images.add') }}</span>
                    <span v-else>{{ $t('settings.images.max', { max: 10 }) }}</span>
                </ButtonsButton>
            </div>
        </div>

        <AppSettingsVisualImageEditor v-model:open="editorOpen" :variant="editorVariant" :start-index="editorIndex"/>
    </div>
</template>
