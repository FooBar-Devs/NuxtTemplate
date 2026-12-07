<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Images tab: layer list (front to back) with drag reorder, hide/lock/delete, and "add image".
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        onLayerListDragOver,
        onLayerDrop,
        images,
        MAX_IMAGES,
        layerEntries,
        dropPosition,
        selected,
        draggedLayer,
        toggleSelect,
        onLayerDragStart,
        onLayerDragEnd,
        themeStore,
        imageLabel,
        imageInfo,
        toggleFlag,
        deleteImageAt,
        addImage,
        layerListEl,
    } = useVisualImageEditor();
</script>

<template>
    <div ref="layerListEl" class="flex flex-col min-w-64 gap-1 grow min-h-0 overflow-y-auto overflow-x-hidden"
        @dragenter.prevent @dragover="onLayerListDragOver" @drop.prevent="onLayerDrop">
        <p class="text-xs font-bold uppercase tracking-ultrawide opacity-60 mb-1 whitespace-nowrap">
            Slike ({{ images.length }}/{{ MAX_IMAGES }})
        </p>

        <div v-for="(entry, position) in layerEntries" :key="entry.kind === 'content' ? 'content' : 'image-' + entry.index"
            class="relative" :data-layer-position="position">

            <!-- drop indicators (absolute, so the list never shifts while dragging) -->
            <div v-if="dropPosition === position"
                class="absolute -top-0.75 inset-x-0 h-0.5 rounded-full bg-UI-primary-light dark:bg-UI-primary-dark pointer-events-none"/>
            <div v-if="dropPosition === layerEntries.length && position === layerEntries.length - 1"
                class="absolute -bottom-0.75 inset-x-0 h-0.5 rounded-full bg-UI-primary-light dark:bg-UI-primary-dark pointer-events-none"/>

            <!-- app content divider -->
            <div v-if="entry.kind === 'content'"
                class="flex items-center gap-2 py-1.5 text-2xs font-bold uppercase opacity-60 select-none"
                v-tip="$t('editor.list.contentTip')">
                <div class="grow h-px bg-current"/>
                <span class="whitespace-nowrap">{{ $t('editor.list.content') }}</span>
                <div class="grow h-px bg-current"/>
            </div>

            <!-- image row -->
            <div v-else draggable="true"
                class="group flex items-center gap-2 p-1.5 rounded-lg border text-left transition-300 cursor-pointer"
                :class="[
                    entry.index === selected
                        ? 'border-UI-primary-light dark:border-UI-primary-dark bg-UI-primary-light/10 dark:bg-UI-primary-dark/10'
                        : 'border-transparent hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5',
                    { 'opacity-40': draggedLayer === entry.index },
                ]"
                @click="toggleSelect(entry.index)"
                @dragstart="onLayerDragStart($event, entry.index)"
                @dragend="onLayerDragEnd">

                <Icon class="text-base shrink-0 opacity-40 group-hover:opacity-80" name="tabler:grip-vertical"/>

                <img :src="themeStore.getImagePreview(entry.image)" alt="" draggable="false"
                    class="size-11 shrink-0 object-contain rounded bg-UI-bg-dark/10 dark:bg-UI-bg-light/10 pointer-events-none"
                    :class="{ 'opacity-40': entry.image.hidden }"/>

                <div class="flex flex-col min-w-0 grow" :class="{ 'opacity-50': entry.image.hidden }">
                    <span class="text-xs font-semibold truncate">{{ imageLabel(entry.image, entry.index) }}</span>
                    <span class="text-2xs opacity-70 truncate font-mono">
                        z {{ imageInfo(entry.image).z }} · {{ imageInfo(entry.image).size }}
                    </span>
                    <span v-if="imageInfo(entry.image).tags.length" class="text-2xs opacity-60 truncate">
                        {{ imageInfo(entry.image).tags.join(' · ') }}
                    </span>
                </div>

                <!-- hide / lock -->
                <div class="flex flex-col shrink-0">
                    <button type="button" class="flex-center size-6 rounded cursor-pointer hover:bg-UI-bg-dark/10 dark:hover:bg-UI-bg-light/10"
                        :class="entry.image.hidden ? 'text-UI-error-light dark:text-UI-error-dark' : 'opacity-50 hover:opacity-100'"
                        v-tip="entry.image.hidden ? $t('editor.list.show') : $t('editor.list.hide')"
                        @click.stop="toggleFlag(entry.image, 'hidden')">
                        <Icon class="text-base" :name="entry.image.hidden ? 'tabler:eye-off' : 'tabler:eye'"/>
                    </button>
                    <button type="button" class="flex-center size-6 rounded cursor-pointer hover:bg-UI-bg-dark/10 dark:hover:bg-UI-bg-light/10"
                        :class="entry.image.locked ? 'text-UI-primary-light dark:text-UI-primary-dark' : 'opacity-50 hover:opacity-100'"
                        v-tip="entry.image.locked ? $t('editor.list.unlock') : $t('editor.list.lock')"
                        @click.stop="toggleFlag(entry.image, 'locked')">
                        <Icon class="text-base" :name="entry.image.locked ? 'tabler:lock' : 'tabler:lock-open'"/>
                    </button>
                </div>

                <!-- delete -->
                <button type="button" class="flex-center size-6 shrink-0 rounded cursor-pointer opacity-50 transition-300
                    hover:opacity-100 hover:text-UI-error-light dark:hover:text-UI-error-dark hover:bg-UI-error-light/10 dark:hover:bg-UI-error-dark/10"
                    v-tip="$t('editor.list.remove')"
                    @click.stop="deleteImageAt(entry.index)">
                    <Icon class="text-base" name="tabler:trash"/>
                </button>
            </div>
        </div>

        <p v-if="!images.length" class="text-xs opacity-60 py-4 text-center">{{ $t('editor.list.empty') }}</p>

        <!-- empty space at the end is a drop target too -->
        <div class="min-h-4 grow"/>
    </div>

    <ButtonsButton slim class="mt-2 h-9! px-4! text-sm! shrink-0" :disabled="images.length >= MAX_IMAGES" @click="addImage">
        <span class="flex-center gap-1.5 whitespace-nowrap"><Icon class="text-xl" name="tabler:plus"/> {{ $t('editor.list.add') }}</span>
    </ButtonsButton>
</template>
