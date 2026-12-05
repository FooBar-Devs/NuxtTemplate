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
        <ContainersBlock class="absolute top-1.5 flex items-center gap-3 px-3 py-1.5
            bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75">

            <p class="font-bold text-sm whitespace-nowrap">Vizualni uređivač</p>

            <!-- variant tabs -->
            <ButtonsTabs :model-value="activeVariant" @update:model-value="(variant) => selectVariant(variant as 'light' | 'dark')"
                slim name="visualEditorVariant" label="Varijanta teme"
                :tabs="[
                    { value: 'light', label: 'Svijetla tema', icon: 'tabler:sun', tip: 'Uređuj slike svijetle teme' },
                    { value: 'dark', label: 'Tamna tema', icon: 'tabler:moon', tip: 'Uređuj slike tamne teme' },
                ]"/>

            <!-- help popover -->
            <div ref="infoRef" class="relative">
                <ButtonsButton slim icon :outline="!infoOpen" :color="infoOpen ? 'primary' : 'neutral'"
                    aria-label="Upute i prečaci" :aria-expanded="infoOpen" v-tip="'Upute i prečaci'" @click="infoOpen = !infoOpen">
                    <Icon class="text-lg" name="tabler:info-circle"/>
                </ButtonsButton>

            </div>

            <div class="grow"/>

            <!-- snapping toggle -->
            <label class="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                v-tip="snapping ? 'Privlačenje uključeno (Alt ga privremeno isključuje)' : 'Privlačenje isključeno'">
                <ButtonsToggleButton class="rounded! size-7" v-model="snapping" slim alt-animation label="Privlačenje"
                    on-icon="tabler:magnet" off-icon="tabler:magnet-off"/>
                Privlačenje
            </label>

            <!-- zoom -->
            <div class="flex items-center gap-1">
                <ButtonsButton slim icon outline color="neutral" aria-label="Umanji" v-tip="'Umanji (-)'" @click="zoomBy(0.8)">
                    <Icon class="text-base" name="tabler:minus"/>
                </ButtonsButton>
                <ButtonsButton slim outline color="neutral" class="min-w-14 px-2! font-mono" aria-label="Prilagodi prikaz" v-tip="'Prilagodi prikaz (0)'" @click="resetView">
                    {{ zoomPercent }}%
                </ButtonsButton>
                <ButtonsButton slim icon outline color="neutral" aria-label="Uvećaj" v-tip="'Uvećaj (+)'" @click="zoomBy(1.25)">
                    <Icon class="text-base" name="tabler:plus"/>
                </ButtonsButton>
                <ButtonsButton slim icon outline color="neutral" aria-label="Prilagodi prikaz" v-tip="'Prilagodi prikaz (0)'" @click="resetView">
                    <Icon class="text-base" name="tabler:focus-2"/>
                </ButtonsButton>
            </div>

            <div class="flex gap-1.5 shrink-0">
                <ButtonsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canUndo" v-tip="'Poništi (Ctrl+Z)'" @click="undo">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-back-up"/> Poništi</span>
                </ButtonsButton>
                <ButtonsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canRedo" v-tip="'Ponovi (Ctrl+Shift+Z / Ctrl+Y)'" @click="redo">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-forward-up"/> Ponovi</span>
                </ButtonsButton>
                <ButtonsButton slim outline color="error" class="h-7! px-4! text-xs!" v-tip="'Odbaci sve promjene i zatvori'" @click="cancel">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:x"/> Odustani</span>
                </ButtonsButton>
                <ButtonsButton slim class="h-7! px-4! text-xs!" v-tip="'Spremi promjene i zatvori'" @click="open = false">
                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:check"/> Gotovo</span>
                </ButtonsButton>
            </div>
        </ContainersBlock>

        <AppSettingsVisualImageEditorHelpPopover/>
    </div>
</template>
