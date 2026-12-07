<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Canvas: pan/zoom stage with the scaled app preview, images, snap guides, selection box and readout.
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        isPanning,
        spaceHeld,
        zoom,
        pan,
        onHostPointerDown,
        onWheel,
        stageOrigin,
        viewport,
        scale,
        activeVariant,
        variantColors,
        images,
        setImageEl,
        imageSrc,
        isDragging,
        selected,
        measure,
        onImagePointerDown,
        previewSrc,
        previewReady,
        guides,
        box,
        current,
        startDrag,
        HANDLES,
        readout,
        viewInsets,
        freeArea,
        rotation,
        stageHost,
        stage,
        previewFrame,
    } = useVisualImageEditor();
</script>

<template>
    <!-- STAGE -->
    <div ref="stageHost" class="absolute inset-0 overflow-hidden touch-none select-none bg-UI-bg-light dark:bg-UI-bg-dark"
        :class="isPanning ? 'cursor-grabbing' : spaceHeld ? 'cursor-grab' : ''"
        :style="{
            backgroundImage: 'repeating-conic-gradient(rgb(128 128 128 / .12) 0 25%, transparent 0 50%)',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
        }"
        @pointerdown="onHostPointerDown"
        @wheel.prevent="onWheel"
        @auxclick.prevent>

        <div class="absolute"
            :class="{ '*:pointer-events-none': spaceHeld || isPanning }"
            :style="{
                left: stageOrigin.x + 'px',
                top: stageOrigin.y + 'px',
                width: viewport.width * scale + 'px',
                height: viewport.height * scale + 'px',
            }">

            <!-- scaled copy of the screen (overflow stays visible, so parts outside can be grabbed) -->
            <div ref="stage" class="absolute top-0 left-0 isolate origin-top-left"
                :class="activeVariant === 'dark' ? 'dark bg-dark-radial' : 'light bg-light-radial'"
                :style="{
                    ...variantColors,
                    width: viewport.width + 'px',
                    height: viewport.height + 'px',
                    transform: `scale(${scale})`,
                }">

                <img v-for="(image, i) in images" :key="i" v-show="!image.hidden"
                    :ref="(el) => setImageEl(el, i)"
                    :src="imageSrc(image)" alt="" draggable="false"
                    class="absolute select-none"
                    :class="image.locked ? 'pointer-events-none' : isDragging ? 'cursor-grabbing' : 'cursor-grab'"
                    :style="image.style"
                    @load="i === selected && measure()"
                    @pointerdown="onImagePointerDown($event, i)"/>

                <!-- the app itself, non-interactive: images with z-index < 0 sit behind it, > 0 in front -->
                <iframe v-if="previewSrc" ref="previewFrame" :src="previewSrc"
                    class="absolute inset-0 z-0 wh-full border-0 bg-transparent pointer-events-none transition-opacity duration-500"
                    :class="previewReady ? 'opacity-100' : 'opacity-0'"
                    tabindex="-1" aria-hidden="true" :title="$t('editor.stage.preview')"/>

                <!-- dims everything outside the screen -->
                <div class="absolute inset-0 pointer-events-none ring-1 ring-UI-primary-light/50 dark:ring-UI-primary-dark/50"
                    style="z-index: 2147483647; box-shadow: 0 0 0 100000px rgb(0 0 0 / 0.55);"/>
            </div>

            <!-- snap guides -->
            <div v-for="x in guides.x" :key="'gx' + x"
                class="absolute top-[-200%] h-[500%] w-px z-20 bg-UI-secondary-light dark:bg-UI-secondary-dark pointer-events-none"
                :style="{ left: x * scale + 'px' }"/>
            <div v-for="y in guides.y" :key="'gy' + y"
                class="absolute left-[-200%] w-[500%] h-px z-20 bg-UI-secondary-light dark:bg-UI-secondary-dark pointer-events-none"
                :style="{ top: y * scale + 'px' }"/>

            <!-- SELECTION BOX -->
            <div v-if="box" class="absolute pointer-events-none z-10"
                :style="{
                    left: box.cx * scale + 'px',
                    top: box.cy * scale + 'px',
                    width: box.w * scale + 'px',
                    height: box.h * scale + 'px',
                    transform: `translate(-50%, -50%) rotate(${box.rot}deg)`,
                }">
                <div class="absolute inset-0 border-2 border-dashed border-UI-primary-light dark:border-UI-primary-dark"/>

                <!-- locked badge -->
                <div v-if="current?.locked" class="absolute -top-3 -right-3 flex-center size-6 rounded-full
                    bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark">
                    <Icon class="text-sm" name="tabler:lock"/>
                </div>

                <template v-else>
                <!-- rotate knob -->
                <div class="absolute left-1/2 -top-7 h-7 w-px bg-UI-primary-light dark:bg-UI-primary-dark"/>
                <div class="absolute left-1/2 -top-9 size-4 -translate-x-1/2 rounded-full pointer-events-auto cursor-grab
                    bg-UI-bg-light dark:bg-UI-bg-dark border-2 border-UI-primary-light dark:border-UI-primary-dark"
                    v-tip="$t('editor.stage.rotate')"
                    @pointerdown="startDrag($event, 'rotate')"/>

                <!-- resize handles -->
                <div v-for="[hx, hy, cursor] in HANDLES" :key="`${hx}${hy}`"
                    class="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm pointer-events-auto
                        bg-UI-bg-light dark:bg-UI-bg-dark border-2 border-UI-primary-light dark:border-UI-primary-dark
                        hover:scale-125 transition-transform"
                    :style="{ left: (hx + 1) * 50 + '%', top: (hy + 1) * 50 + '%', cursor }"
                    @pointerdown="startDrag($event, 'resize', hx, hy)"/>
                </template>
            </div>
        </div>

        <!-- readout -->
        <div v-if="readout" class="absolute bottom-3 px-3 py-1 rounded-full text-xs font-mono whitespace-nowrap -translate-x-1/2
            bg-UI-bg-light/90 dark:bg-UI-bg-dark/90 shadow-dark dark:shadow-light pointer-events-none"
            :style="{ left: viewInsets.left + freeArea.width / 2 + 'px' }">
            {{ $t('editor.stage.readout', { x: readout.x, y: readout.y, w: readout.w, h: readout.h, rotation }) }}
        </div>
    </div>
</template>
