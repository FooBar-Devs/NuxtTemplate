<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Floating header: title, variant tabs, help, snapping, zoom, undo/redo, cancel/close.
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        activeVariant,
        selectVariant,
        infoOpen,
        snapping,
        zoomBy,
        resetView,
        zoomPercent,
        canUndo,
        undo,
        canRedo,
        redo,
        cancel,
        open,
        headerEl,
        infoRef,
    } = useVisualImageEditor();
</script>

<template>
    <!-- HEADER -->
    <div ref="headerEl" class="absolute top-0 w-full px-2.5 z-30">
        <ContainersBlock no-padding class="absolute top-1.5 px-3 py-1.5 bg-UI-bg-light/75 dark:bg-UI-bg-dark/75">
            <div class="flex items-center gap-3">

                <p class="font-bold text-sm whitespace-nowrap">{{ $t('editor.title') }}</p>

                <!-- variant tabs -->
                <ButtonsTabs :model-value="activeVariant" @update:model-value="(variant) => selectVariant(variant as 'light' | 'dark')"
                    slim name="visualEditorVariant" :label="$t('editor.variant')"
                    :tabs="[
                        { value: 'light', label: $t('common.lightTheme'), icon: 'tabler:sun', tip: $t('editor.editLight') },
                        { value: 'dark', label: $t('common.darkTheme'), icon: 'tabler:moon', tip: $t('editor.editDark') },
                    ]"/>

                <!-- help popover -->
                <div ref="infoRef" class="relative">
                    <ButtonsButton slim icon :outline="!infoOpen" :color="infoOpen ? 'primary' : 'neutral'"
                        :aria-label="$t('editor.help')" :aria-expanded="infoOpen" v-tip="$t('editor.help')" @click="infoOpen = !infoOpen">
                        <Icon class="text-lg" name="tabler:info-circle"/>
                    </ButtonsButton>

                </div>

                <div class="grow"/>

                <!-- snapping toggle -->
                <label class="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    v-tip="snapping ? $t('editor.snappingOn') : $t('editor.snappingOff')">
                    <ButtonsToggleButton class="rounded! size-7" v-model="snapping" slim alt-animation :label="$t('editor.snapping')"
                        on-icon="tabler:magnet" off-icon="tabler:magnet-off"/>
                    {{ $t('editor.snapping') }}
                </label>

                <!-- zoom -->
                <div class="flex items-center gap-1">
                    <ButtonsButton slim icon outline color="neutral" :aria-label="$t('editor.zoomOut')" v-tip="`${$t('editor.zoomOut')} (-)`" @click="zoomBy(0.8)">
                        <Icon class="text-base" name="tabler:minus"/>
                    </ButtonsButton>
                    <ButtonsButton slim outline color="neutral" class="min-w-14 px-2! font-mono" :aria-label="$t('editor.fit')" v-tip="`${$t('editor.fit')} (0)`" @click="resetView">
                        {{ zoomPercent }}%
                    </ButtonsButton>
                    <ButtonsButton slim icon outline color="neutral" :aria-label="$t('editor.zoomIn')" v-tip="`${$t('editor.zoomIn')} (+)`" @click="zoomBy(1.25)">
                        <Icon class="text-base" name="tabler:plus"/>
                    </ButtonsButton>
                    <ButtonsButton slim icon outline color="neutral" :aria-label="$t('editor.fit')" v-tip="`${$t('editor.fit')} (0)`" @click="resetView">
                        <Icon class="text-base" name="tabler:focus-2"/>
                    </ButtonsButton>
                </div>

                <div class="flex gap-1.5 shrink-0">
                    <ButtonsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canUndo" v-tip="`${$t('editor.undo')} (Ctrl+Z)`" @click="undo">
                        <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-back-up"/> {{ $t('editor.undo') }}</span>
                    </ButtonsButton>
                    <ButtonsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canRedo" v-tip="`${$t('editor.redo')} (Ctrl+Shift+Z / Ctrl+Y)`" @click="redo">
                        <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-forward-up"/> {{ $t('editor.redo') }}</span>
                    </ButtonsButton>
                    <ButtonsButton slim outline color="error" class="h-7! px-4! text-xs!" v-tip="$t('editor.cancelTip')" @click="cancel">
                        <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:x"/> {{ $t('common.cancel') }}</span>
                    </ButtonsButton>
                    <ButtonsButton slim class="h-7! px-4! text-xs!" v-tip="$t('editor.doneTip')" @click="open = false">
                        <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:check"/> {{ $t('editor.done') }}</span>
                    </ButtonsButton>
                </div>
            </div>
        </ContainersBlock>

        <AppSettingsVisualImageEditorHelpPopover/>
    </div>
</template>
