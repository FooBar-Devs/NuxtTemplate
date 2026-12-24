<!-- @version 1.2.0 (InputsMarkdownEditor, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Markdown field with three panels (ContainersPanels) over the same text: Visual (edit where it is shown: text, tables,
    // images; Milkdown) and Code (Markdown and raw HTML in Monaco, with a formatting toolbar) as tabs on top, and Preview
    // (rendered and sanitized through InputsMarkdown) below, or beside them with previewSide. Panels can be resized, moved
    // and maximized.
    // codeOnly leaves only the code, without panels (for a place that has its own preview).
    // The value is Markdown; images are embedded as compressed base64 data URLs.
    import type { ImageCompression } from '~/utils/inputs/markdownImages';

    type EditMode = 'visual' | 'code';

    const props = defineProps({
        // form field props
        name:        { type: String,  default: '',    required: false }, // field name (vee-validate key)
        label:       { type: String,  default: '',    required: false }, // label text
        description: { type: String,  default: '',    required: false }, // helper text under the label
        placeholder: { type: String,  default: '',    required: false }, // shown in the empty visual editor
        required:    { type: Boolean, default: false, required: false }, // marks the field as required

        // state & size
        readonly:    { type: Boolean, default: false, required: false }, // visible, not changeable (toolbar hidden)
        slim:        { type: Boolean, default: false, required: false }, // compact size
        maxlength:   { type: Number,  default: 1_000_000, required: false }, // max text length with embedded images, -1 = no limit
        height:      { type: Number,  default: 520,   required: false }, // starting height of the panels in px (the user can resize it)
        fill:        { type: Boolean, default: false, required: false }, // fills a flex column parent instead (no height, not resizable)

        // content
        codeOnly:    { type: Boolean, default: false, required: false }, // only the code view, without a frame (no panels)
        defaultMode: { type: String as PropType<EditMode>, default: 'visual', required: false }, // editing tab shown first
        previewSide: { type: Boolean, default: false, required: false }, // the preview in a column on the right instead of below
        images:      { type: Boolean, default: true,  required: false }, // images can be added (embedded as base64)
        imageCompression: { type: Object as PropType<ImageCompression>, default: () => DEFAULT_IMAGE_COMPRESSION, required: false }, // size limits of an added image
    });

    const model = defineModel<string>({ default: '' });

    const { t } = useI18n();
    const fieldName = useFieldName(() => props.name, 'InputsMarkdownEditor');
    const { value: fieldValue, errorMessage } = useField<string>(fieldName, undefined, { initialValue: model.value });

    const PREVIEW_SHARE = 0.4; // share of the height the preview starts with (below)
    const PREVIEW_SIDE_SHARE = 0.5; // share of the width it starts with (beside)

    // editing tabs on top and the preview below, or the two side by side
    const layout = ref<PanelsNode | null>(props.previewSide
        ? panelsSplit('row', [panelsGroup(['visual', 'code'], props.defaultMode), panelsGroup(['preview'])], [1 - PREVIEW_SIDE_SHARE, PREVIEW_SIDE_SHARE])
        : panelsSplit('column', [panelsGroup(['visual', 'code'], props.defaultMode), panelsGroup(['preview'])], [1 - PREVIEW_SHARE, PREVIEW_SHARE]));
    const imageError = ref('');
    // an edit in the visual view was just refused for the length (the message shows for a moment)
    const refused = ref(false);
    let refusedTimer: ReturnType<typeof setTimeout> | null = null;

    // the panels (titles in a computed, so they follow the language)
    const panels = computed<PanelDefinition[]>(() => [
        { id: 'visual', title: t('ui.markdownEditor.visualMode'), icon: 'tabler:pencil' },
        { id: 'code', title: t('ui.markdownEditor.codeMode'), icon: 'tabler:code' },
        { id: 'preview', title: t('ui.markdownEditor.preview'), icon: 'tabler:eye' },
    ]);

    const length = computed(() => (model.value ?? '').length);
    const overLimit = computed(() => props.maxlength >= 0 && length.value > props.maxlength);
    const shownError = computed(() => imageError.value
        || (overLimit.value || refused.value ? t('ui.markdownEditor.tooLong', { max: props.maxlength.toLocaleString(intlLocale()) }) : '')
        || errorMessage.value
        || '');

    // Compresses an added image into a data URL; refuses it when it does not fit (the reason shows under the field)
    async function embedImage(file: File): Promise<string> {
        imageError.value = '';
        if (!file.type.startsWith('image/')) {
            imageError.value = t('ui.markdownEditor.notAnImage');
            throw new Error('not an image');
        }
        try {
            const data = await compressImageToDataUrl(file, props.imageCompression);
            if (props.maxlength >= 0 && length.value + data.length > props.maxlength) throw new ImageTooLargeError(data.length, props.maxlength - length.value);
            return data;
        } catch (error) {
            imageError.value = error instanceof ImageTooLargeError
                ? t('ui.markdownEditor.imageTooLarge', { size: Math.ceil(props.imageCompression.maxBytes / 1000) })
                : t('ui.markdownEditor.imageFailed');
            throw error;
        }
    }

    // Says for a moment that an edit in the visual view did not fit
    function onLimit(): void {
        refused.value = true;
        if (refusedTimer) clearTimeout(refusedTimer);
        refusedTimer = setTimeout(() => { refused.value = false; refusedTimer = null; }, 3000);
    }

    onBeforeUnmount(() => { if (refusedTimer) clearTimeout(refusedTimer); });

    // the form field follows the value; an image error clears with the next change
    watch(model, (value) => {
        fieldValue.value = value;
        if (imageError.value) imageError.value = '';
    });
</script>

<template>
    <div class="flex min-w-0 flex-col" :class="[slim ? 'gap-2' : 'gap-4', { 'flex-1 min-h-0' : fill }]">
        <!-- HEADER -->
        <InputsHelpersLabel :label="label" :description="description" :required="required" :slim="slim" as="span"/>

        <!-- PANELS: Visual / Code on top, Preview below (the box can be resized, unless it fills its parent) -->
        <div v-if="codeOnly" class="min-w-0" :class="{ 'flex-1 min-h-0' : fill }" :style="fill ? undefined : { height: `${height}px` }">
            <InputsMarkdownEditorCode v-model="model" :readonly="readonly" :maxlength="maxlength" :on-image="images ? embedImage : undefined"/>
        </div>
        <div v-else class="relative isolate min-w-0 overflow-hidden rounded-md input-bg border"
            :class="[
                shownError ? 'border-UI-error-dark/10 dark:border-UI-error-light/10' : 'border-UI-bg-dark/10 dark:border-UI-bg-light/10',
                fill ? 'flex-1 min-h-0' : 'min-h-48 resize-y',
            ]"
            :style="fill ? undefined : { height: `${height}px` }">
            <ContainersPanels v-model:layout="layout" :panels="panels" slim :min-size="-1" :name="`${fieldName}-panels`"
                :label="label || $t('ui.markdownEditor.mode')">

                <!-- VISUAL -->
                <template #visual>
                    <InputsMarkdownEditorVisual v-model="model" :placeholder="placeholder" :readonly="readonly" :maxlength="maxlength" @limit="onLimit"
                        :on-image="images ? embedImage : undefined" class="min-h-full"/>
                </template>

                <!-- CODE: toolbar + Monaco (Markdown and HTML) -->
                <template #code>
                    <InputsMarkdownEditorCode v-model="model" :readonly="readonly" :maxlength="maxlength" :on-image="images ? embedImage : undefined"/>
                </template>

                <!-- PREVIEW (sanitized, as participants see it) -->
                <template #preview>
                    <InputsMarkdown v-if="model.trim()" :content="model" class="[&_.mdSize]:px-3! [&_.mdSize]:py-2!"/>
                    <p v-else class="px-3 py-2 text-sm italic opacity-60">{{ $t('ui.markdownEditor.empty') }}</p>
                </template>
            </ContainersPanels>
        </div>

        <!-- MESSAGES: error + length -->
        <div class="flex items-start justify-between gap-2 text-2xs">
            <p class="font-bold text-UI-error-light dark:text-UI-error-dark" role="alert">{{ shownError }}</p>
            <span v-if="maxlength >= 0" class="shrink-0 tabular-nums" :class="overLimit ? 'font-bold text-UI-error-light dark:text-UI-error-dark' : 'opacity-50'">
                {{ length.toLocaleString(intlLocale()) }} / {{ maxlength.toLocaleString(intlLocale()) }}
            </span>
        </div>
    </div>
</template>
