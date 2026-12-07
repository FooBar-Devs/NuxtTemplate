<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Theme tab: theme name, save / new / reset, colours of the edited variant and the colour preview.
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        themeName,
        isUserTheme,
        canSaveTheme,
        saveTheme,
        saveThemeTip,
        canCreateTheme,
        createTheme,
        createThemeTip,
        themeChanged,
        resetTheme,
        activeVariant,
        variantColorList,
        isDefaultColor,
        themeStore,
        variantColors,
    } = useVisualImageEditor();
</script>

<template>
    <!-- THEME TAB: name, save/reset, colors and color preview -->
    <div class="flex flex-col gap-3 min-w-96 grow min-h-0 overflow-y-auto overflow-x-hidden pr-1">

        <!-- name & actions -->
        <div class="flex flex-col gap-2">
            <InputsText slim v-model="themeName" name="visualImageEditorThemeName" :label="$t('editor.theme.name')"
                :description="isUserTheme ? $t('editor.theme.userTheme') : $t('editor.theme.defaultTheme')"
                :placeholder="$t('editor.theme.namePlaceholder')" :maxlength="40"/>
            <div class="grid grid-cols-3 gap-1">
                <ButtonsButton slim class="h-8! px-2!" :disabled="!canSaveTheme" v-tip="saveThemeTip" @click="saveTheme">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:device-floppy"/> {{ $t('editor.theme.save') }}</span>
                </ButtonsButton>
                <ButtonsButton slim outline class="h-8! px-2!" :disabled="!canCreateTheme" v-tip="createThemeTip" @click="createTheme">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:copy-plus"/> {{ $t('editor.theme.create') }}</span>
                </ButtonsButton>
                <ButtonsButton slim outline color="warning" class="h-8! px-2!" :disabled="!themeChanged"
                    v-tip="$t('editor.theme.resetTip')" @click="resetTheme">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:restore"/> {{ $t('common.reset') }}</span>
                </ButtonsButton>
            </div>
        </div>

        <TextLine slim/>

        <!-- colors of the edited variant -->
        <div class="flex flex-col gap-1.5">
            <p class="text-xs font-bold uppercase tracking-ultrawide opacity-60 whitespace-nowrap">
                {{ $t('editor.theme.colors', { variant: activeVariant === 'light' ? $t('editor.theme.light') : $t('editor.theme.dark') }) }}
            </p>
            <div class="grid grid-cols-2 gap-x-3 gap-y-1.5">
                <div v-for="(color, i) in variantColorList" :key="activeVariant + color.property + i"
                    class="flex items-center gap-1 min-w-0">
                    <button type="button" class="flex-center shrink-0 cursor-pointer transition-150 hover:rotate-15 active:rotate-90"
                        :class="isDefaultColor(color) ? 'opacity-20 pointer-events-none' : 'opacity-70 hover:opacity-100'"
                        v-tip="$t('editor.theme.resetColor')"
                        @click="themeStore.resetColor(activeVariant, color.property)">
                        <Icon class="text-lg" name="tabler:refresh"/>
                    </button>
                    <InputsColor v-model="color.value" :name="`visualEditor_${activeVariant}_${color.property}_${i}`"
                        :show-picker-mode="false" :mode="i === 0 ? 'gradient' : 'solid'" :show-alpha="i === 0"
                        :label="colorLabel(color, activeVariant)"/>
                </div>
            </div>
        </div>

        <TextLine slim/>

        <!-- how the colors look in use -->
        <AppSettingsThemeColorPreview :variant="activeVariant" :colors="variantColors"/>
    </div>
</template>
