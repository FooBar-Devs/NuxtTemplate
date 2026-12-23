<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Right sidebar: properties of the selected image (position, size, opacity, blur, fit, blend, raw CSS).
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        current,
        formKey,
        currentUrl,
        posX,
        posY,
        sizeW,
        lockAspect,
        sizeH,
        centerImage,
        fillScreen,
        naturalSize,
        hasTransform,
        toggleTransform,
        removeImage,
        opacity,
        blur,
        zIndex,
        rotation,
        FIT_MODES,
        objectFit,
        FIT_PREVIEW_IMAGE,
        pixelated,
        fitApplies,
        blendMode,
        BLEND_MODES,
        currentStyle,
        images,
        rightPanelEl,
    } = useVisualImageEditor();
</script>

<template>
    <!-- RIGHT SIDEBAR: properties -->
    <div ref="rightPanelEl" class="absolute right-2 top-14 bottom-2 z-20 flex">
        <ContainersBlock collapsable flip no-padding expanded-class="min-w-76 p-3! pr-5! bg-UI-bg-light/75 dark:bg-UI-bg-dark/75">
            <div class="flex-col-full gap-0">
                <div class="flex flex-col gap-3 grow min-h-0 min-w-64 overflow-y-auto overflow-x-hidden">
                    <template v-if="current">
                        <div :key="formKey" class="flex flex-col gap-3 grow">

                            <InputsText slim v-model="currentUrl" name="visualImageEditorUrl" :label="$t('editor.props.url')"
                                :placeholder="$t('editor.props.urlPlaceholder')" :maxlength="500"/>

                            <!-- position & size -->
                            <div class="flex flex-col gap-2">
                                <div class="grid grid-cols-2 gap-2">
                                    <InputsNumber slim v-model="posX" name="visualImageEditorX" :label="$t('editor.props.x')"
                                        :round="2" :increment="0.5" :prevent-null="false"/>
                                    <InputsNumber slim v-model="posY" name="visualImageEditorY" :label="$t('editor.props.y')"
                                        :round="2" :increment="0.5" :prevent-null="false"/>
                                </div>
                                <div class="flex items-end gap-1">
                                    <InputsNumber slim v-model="sizeW" name="visualImageEditorW" :label="$t('editor.props.width')" class="grow w-0"
                                        :round="2" :increment="0.5" :min="0.1" :prevent-null="false"/>
                                    <button type="button" class="flex-center size-7 shrink-0 rounded-md cursor-pointer transition-300"
                                        :class="lockAspect
                                            ? 'text-UI-primary-light dark:text-UI-primary-dark bg-UI-primary-light/10 dark:bg-UI-primary-dark/10'
                                            : 'opacity-60 hover:opacity-100'"
                                         v-tip="lockAspect ? $t('editor.props.aspectLocked') : $t('editor.props.aspectUnlocked')"
                                        @click="lockAspect = !lockAspect">
                                        <Icon class="text-lg" :name="lockAspect ? 'tabler:lock' : 'tabler:lock-open'"/>
                                    </button>
                                    <InputsNumber slim v-model="sizeH" name="visualImageEditorH" :label="$t('editor.props.height')" class="grow w-0"
                                        :round="2" :increment="0.5" :min="0.1" :prevent-null="false"/>
                                </div>
                            </div>

                            <!-- quick layout actions -->
                            <div class="grid grid-cols-3 gap-1">
                                <ButtonsButton slim outline class="h-8! px-2!" @click="centerImage" v-tip="$t('editor.props.centerTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:focus-centered"/> {{ $t('editor.props.center') }}</span>
                                </ButtonsButton>
                                <ButtonsButton slim outline class="h-8! px-2!" @click="fillScreen" v-tip="$t('editor.props.fillTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:maximize"/> {{ $t('editor.props.fill') }}</span>
                                </ButtonsButton>
                                <ButtonsButton slim outline class="h-8! px-2!" @click="naturalSize" v-tip="$t('editor.props.naturalTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:aspect-ratio"/> {{ $t('editor.props.natural') }}</span>
                                </ButtonsButton>
                                <ButtonsButton slim :outline="!hasTransform('scaleX(-1)')" class="h-8! px-2!"
                                    @click="toggleTransform('scaleX(-1)')" v-tip="$t('editor.props.flipXTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:flip-vertical"/> {{ $t('editor.props.flipX') }}</span>
                                </ButtonsButton>
                                <ButtonsButton slim :outline="!hasTransform('scaleY(-1)')" class="h-8! px-2!"
                                    @click="toggleTransform('scaleY(-1)')" v-tip="$t('editor.props.flipYTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:flip-horizontal"/> {{ $t('editor.props.flipY') }}</span>
                                </ButtonsButton>
                                <ButtonsButton slim outline color="error" class="h-8! px-2!" @click="removeImage" v-tip="$t('editor.props.removeTip')">
                                    <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:trash"/> {{ $t('editor.props.remove') }}</span>
                                </ButtonsButton>
                            </div>

                            <!-- opacity -->
                            <label class="flex flex-col gap-1 text-xs font-semibold">
                                <span class="flex justify-between">{{ $t('editor.props.opacity') }} <span class="opacity-60">{{ opacity }}%</span></span>
                                <input type="range" min="0" max="100" :value="opacity"
                                    class="accent-UI-primary-light dark:accent-UI-primary-dark cursor-pointer"
                                    @input="opacity = Number(($event.target as HTMLInputElement).value)"/>
                            </label>

                            <!-- blur -->
                            <label class="flex flex-col gap-1 text-xs font-semibold">
                                <span class="flex justify-between">{{ $t('editor.props.blur') }} <span class="opacity-60">{{ blur }}px</span></span>
                                <input type="range" min="0" max="32" :value="blur"
                                    class="accent-UI-primary-light dark:accent-UI-primary-dark cursor-pointer"
                                    @input="blur = Number(($event.target as HTMLInputElement).value)"/>
                            </label>

                            <div class="grid grid-cols-2 gap-2">
                                <InputsNumber slim v-model="zIndex" name="visualImageEditorZ" :label="$t('editor.props.zIndex')"
                                    :round="0" :prevent-null="false"/>
                                <InputsNumber slim v-model="rotation" name="visualImageEditorRotation" :label="$t('editor.props.rotation')"
                                    :min="-180" :max="180" :round="0" :prevent-null="false"/>
                            </div>

                            <!-- object-fit previews -->
                            <div class="flex flex-col gap-1.5">
                                <p class="text-xs font-semibold">{{ $t('editor.props.objectFit') }}</p>
                                <div class="grid grid-cols-3 gap-1.5">
                                    <button v-for="mode in FIT_MODES" :key="mode.value" type="button"
                                        class="flex flex-col items-center gap-1 p-1 rounded-lg border-2 cursor-pointer transition-300"
                                        :class="objectFit === mode.value
                                            ? 'border-UI-primary-light dark:border-UI-primary-dark bg-UI-primary-light/10 dark:bg-UI-primary-dark/10'
                                            : 'border-transparent hover:border-UI-bg-dark/20 dark:hover:border-UI-bg-light/20'"
                                        v-tip="`object-fit: ${mode.value}`"
                                        @click="objectFit = mode.value">
                                        <!-- frame with the image box proportions -->
                                        <div class="relative w-full overflow-hidden rounded ring-1 ring-UI-bg-dark/20 dark:ring-UI-bg-light/20"
                                            :style="{
                                                aspectRatio: '4 / 3',
                                                background: 'repeating-conic-gradient(rgb(128 128 128 / .15) 0 25%, transparent 0 50%) 0 0 / 8px 8px',
                                            }">
                                            <img :src="FIT_PREVIEW_IMAGE" alt="" draggable="false"
                                                class="absolute inset-0 wh-full"
                                                :style="{
                                                    objectFit: mode.value as any,
                                                    imageRendering: pixelated ? 'pixelated' : undefined,
                                                }"/>
                                        </div>
                                        <span class="text-2xs leading-tight" :class="objectFit === mode.value ? 'font-bold' : 'opacity-70'">
                                            {{ mode.label }}
                                        </span>
                                    </button>
                                </div>
                                <p v-if="!fitApplies" class="text-2xs opacity-60">
                                    {{ $t('editor.props.fitHint') }}
                                </p>
                            </div>
                            <div class="flex items-end gap-3">
                                <InputsDropdown slim v-model="blendMode" :list="BLEND_MODES" name="visualImageEditorBlend"
                                    :label="$t('editor.props.blend')" :show-items-amount="6" class="grow w-0"/>
                                <InputsCheckBox slim v-model="pixelated" name="visualImageEditorPixelated"
                                    :label="$t('editor.props.pixelated')" class="shrink-0 whitespace-nowrap mb-2.5"/>
                            </div>

                            <!-- raw CSS -->
                            <InputsTextArea class="grow h-full" slim v-model="currentStyle" name="visualImageEditorCss"
                                label="CSS" :maxlength="2000" :height="140"
                                :show-counter="true" placeholder="width: 20%;"/>
                        </div>
                    </template>

                    <p v-else class="text-sm opacity-60 text-center py-8">
                        {{ images.length ? $t('editor.props.selectHint') : $t('editor.props.addHint') }}
                    </p>
                </div>
            </div>
        </ContainersBlock>
    </div>
</template>
