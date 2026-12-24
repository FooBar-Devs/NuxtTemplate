<!-- @version 1.1.0 (InputsFile, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';

    // attributes (capture, aria-*, ...) go to the native <input type="file">; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value: always an array (one file at most without multiple), [] when empty
        modelValue:  { type: Array as PropType<File[]>, default: () => [], required: false },

        // form field props
        name:        { type: String,  default: "",    required: false }, // input name/id (also used for form + validation)
        accept:      { type: String,  default: "",    required: false }, // allowed types, as the native attribute: ".md,.zip,image/*,application/json"
        multiple:    { type: Boolean, default: false, required: false }, // allows several files; new picks are added to the list
        maxFiles:    { type: Number,  default: -1,    required: false }, // most files with multiple, -1 = no limit
        maxSize:     { type: Number,  default: -1,    required: false }, // largest file in bytes, -1 = no limit

        // dropzone content
        icon:        { type: String,  default: "tabler:upload", required: false }, // Iconify icon in the dropzone
        placeholder: { type: String,  default: "",    required: false }, // dropzone text (default: "Choose or drop files")
        list:        { type: Boolean, default: true,  required: false }, // shows the chosen files under the dropzone
        dropzoneClass: { type: String, default: "",   required: false }, // extra classes of the dropzone (e.g. aspect-video to fill a picture's place)
    });

    const emit = defineEmits<{
        (e: 'update:modelValue', value: File[]): void;
        (e: 'reject', rejections: FileRejection[]): void; // files left out by accept / maxSize / maxFiles
    }>();

    const { t, locale } = useI18n();

    // split fallthrough attributes between the root and the native input
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const inputAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsFile'); // given name or a unique fallback

    // Optional form field integration (vee-validate useField)
    const {
        value: files,  // reactive list of files
        errorMessage,  // validation error message
        handleBlur,    // blur handler for validation trigger
        setErrors,     // shows why dropped files were rejected
    } = useField<File[]>(name, undefined, {
        initialValue: [...props.modelValue],
    });

    const fileInput = ref<HTMLInputElement | null>(null); // hidden native input (opens the picker)
    const dropzone = ref<HTMLButtonElement | null>(null);  // the focusable dropzone

    // ids used to link the label, description and error to the dropzone
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

    const locked = computed(() => props.disabled || props.readonly);
    const fileList = computed(() => files.value ?? []);

    // Formats a byte count for people (1.2 MB), in the current language
    const formatSize = (bytes: number) => {
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unit = 0;
        while (size >= 1024 && unit < units.length - 1) {
            size /= 1024;
            unit++;
        }
        const value = new Intl.NumberFormat(locale.value, { maximumFractionDigits: unit && size < 10 ? 1 : 0 }).format(size);
        return `${value} ${units[unit]}`;
    };

    // accepted types and the size limit, shown under the dropzone text (".md; .zip; up to 1 MB")
    const limitsText = computed(() => [
        ...props.accept.split(',').map((rule) => rule.trim()).filter(Boolean),
        props.maxSize >= 0 ? t('ui.file.maxSize', { max: formatSize(props.maxSize) }) : '',
    ].filter(Boolean).join('; '));

    // Whether a file matches the accept list (extensions, exact MIME types and wildcards such as image/*)
    const matchesAccept = (file: File) => {
        const rules = props.accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
        if (!rules.length) return true;
        const fileName = file.name.toLowerCase();
        const type = (file.type || '').toLowerCase();
        return rules.some((rule) => {
            if (rule.startsWith('.')) return fileName.endsWith(rule);
            if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
            return type === rule;
        });
    };

    // the same file picked twice is not added twice
    const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

    // Central update function (syncs local + parent state, setting the field value also validates)
    const update = (value: File[]) => {
        files.value = value;
        emit('update:modelValue', value);
    };

    // Adds picked or dropped files: filters by type, size and count, reports the rest
    const addFiles = (incoming: File[]) => {
        if (locked.value || !incoming.length) return;
        const rejections: FileRejection[] = [];
        const accepted: File[] = [];

        for (const file of incoming) {
            if (!matchesAccept(file)) rejections.push({ file, reason: 'type' });
            else if (props.maxSize >= 0 && file.size > props.maxSize) rejections.push({ file, reason: 'size' });
            else accepted.push(file);
        }

        // single mode replaces the file; multiple adds to the list (without duplicates) up to maxFiles
        let next = props.multiple
            ? [...fileList.value, ...accepted.filter((file) => !fileList.value.some((old) => sameFile(old, file)))]
            : accepted.slice(0, 1);
        if (!props.multiple && accepted.length > 1) accepted.slice(1).forEach((file) => rejections.push({ file, reason: 'count' }));
        if (props.multiple && props.maxFiles >= 0 && next.length > props.maxFiles) {
            next.slice(props.maxFiles).forEach((file) => rejections.push({ file, reason: 'count' }));
            next = next.slice(0, props.maxFiles);
        }

        if (accepted.length) update(next);
        if (rejections.length) {
            emit('reject', rejections);
            const first = rejections[0]!;
            setErrors(first.reason === 'type' ? t('ui.file.wrongType', { name: first.file.name })
                : first.reason === 'size' ? t('ui.file.tooBig', { name: first.file.name, max: formatSize(props.maxSize) })
                : t('ui.file.tooMany', { max: props.multiple ? props.maxFiles : 1 }, props.multiple ? props.maxFiles : 1));
        }
    };

    // Removes one file and keeps focus in the field
    const remove = (index: number) => {
        update(fileList.value.filter((_, i) => i !== index));
        dropzone.value?.focus();
    };

    // Clears every file
    const clear = () => update([]);

    // Opens the system file picker
    const open = () => {
        if (locked.value) return;
        fileInput.value?.click();
    };

    // native input change: add the picked files, then reset the input so the same file can be picked again
    const handleChange = (event: Event) => {
        const input = event.target as HTMLInputElement;
        addFiles(Array.from(input.files ?? []));
        input.value = '';
    };

    // drag state: a counter, because dragenter / dragleave also fire for every child element
    const dragDepth = ref(0);
    const dragging = computed(() => dragDepth.value > 0);
    const hasFiles = (event: DragEvent) => !!event.dataTransfer && Array.from(event.dataTransfer.types).includes('Files');

    // Highlights the dropzone while files are dragged over it
    const handleDragEnter = (event: DragEvent) => {
        if (locked.value || !hasFiles(event)) return;
        dragDepth.value++;
    };
    // Allows the drop and shows the copy cursor
    const handleDragOver = (event: DragEvent) => {
        if (locked.value || !hasFiles(event)) return;
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    };
    // Removes the highlight when the pointer leaves the dropzone
    const handleDragLeave = () => {
        if (dragDepth.value > 0) dragDepth.value--;
    };
    // Adds the dropped files
    const handleDrop = (event: DragEvent) => {
        dragDepth.value = 0;
        if (locked.value) return;
        addFiles(Array.from(event.dataTransfer?.files ?? []));
    };

    // Keep internal value in sync if parent changes modelValue externally
    watch(() => props.modelValue, (newValue) => {
        if (newValue !== files.value) files.value = [...(newValue ?? [])];
    });

    defineExpose({ update, clear, open, focus: () => dropzone.value?.focus() });
</script>

<template>
    <InputsHelpersInputWrapper :hint="hint" v-bind="rootAttrs" :input-id="name" :label="label" :description="description" :required="required"
        :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :errorPosition="errorPosition" :errorStyle="errorStyle" :slim="slim">

        <!-- LABEL SLOT -->
        <template v-if="$slots.label" #label> <slot name="label"/> </template>
        <template v-if="$slots.description" #description> <slot name="description"/> </template>
        <template v-if="$slots.below" #below> <slot name="below"/> </template>

        <!-- INPUT SLOT -->
        <template #input>
            <div class="flex flex-col" :class="slim ? 'gap-1' : 'gap-2'">

                <!-- NATIVE INPUT (hidden; the dropzone opens it) -->
                <input v-bind="inputAttrs" ref="fileInput" type="file" class="hidden" tabindex="-1" aria-hidden="true"
                    :name="name" :accept="accept || undefined" :multiple="multiple" :disabled="disabled"
                    @change="handleChange"/>

                <!-- DROPZONE: click, Enter / Space or drop files -->
                <button ref="dropzone" :id="name" type="button"
                    :aria-required="required || undefined"
                    :aria-invalid="!!errorMessage || undefined"
                    :aria-describedby="describedBy"
                    :aria-disabled="locked || undefined"
                    :disabled="disabled"
                    @click="open" @blur="handleBlur"
                    @dragenter.prevent="handleDragEnter" @dragover.prevent="handleDragOver"
                    @dragleave="handleDragLeave" @drop.prevent="handleDrop"
                    class="group relative flex-center w-full rounded-md border-2 border-dashed outline-none transition-300 backdrop-blur-sm
                        focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="[
                        slim ? 'gap-1.5 px-3 py-2' : 'gap-2 px-5 py-5',
                        dropzoneClass,

                        // error vs normal colours; dragging tints the zone
                        errorMessage
                            ? 'border-UI-error-light dark:border-UI-error-dark text-UI-error-light dark:text-UI-error-dark'
                            : 'border-UI-primary-light dark:border-UI-primary-dark text-UI-primary-light dark:text-UI-primary-dark',
                        dragging
                            ? (errorMessage ? 'bg-UI-error-light/10 dark:bg-UI-error-dark/10' : 'bg-UI-primary-light/10 dark:bg-UI-primary-dark/10')
                            : 'input-bg',

                        // states
                        { 'cursor-pointer hover:bg-UI-primary-light/5 dark:hover:bg-UI-primary-dark/5' : !locked },
                        { 'opacity-25 cursor-not-allowed' : disabled },
                        { 'opacity-50 cursor-default' : readonly && !disabled },
                    ]">

                    <span class="flex flex-col items-center min-w-0" :class="slim ? '' : 'gap-0.5'">
                        <span class="flex items-center" :class="slim ? 'gap-1.5' : 'gap-2'">
                            <Icon :name="icon" aria-hidden="true" class="shrink-0 transition-300"
                                :class="[slim ? 'text-base' : 'text-lg', { 'motion-safe:-translate-y-0.5' : dragging }]"/>
                            <span>
                                {{ dragging ? t('ui.file.dropHere') : (placeholder || (multiple ? t('ui.file.chooseMany') : t('ui.file.choose'))) }}
                            </span>
                        </span>

                        <!-- accepted types / size, under the main text -->
                        <span v-if="limitsText" class="relative max-w-full opacity-60"
                            :class="slim ? 'top-0.75 text-2xs': 'top-1.75 text-xs'">{{ limitsText }}</span>
                    </span>
                </button>

                <!-- CHOSEN FILES -->
                <TransitionGroup v-if="list && fileList.length" tag="ul" name="fade" :aria-label="t('ui.file.chosen')"
                    class="flex flex-col" :class="slim ? 'gap-0.5' : 'gap-1'">
                    <li v-for="(file, index) in fileList" :key="`${file.name}-${file.size}-${file.lastModified}`"
                        class="flex items-center rounded-md input-bg input-ring input-text"
                        :class="slim ? 'gap-1.5 h-7 px-1.5' : 'gap-2 h-9 px-3'">
                        <slot name="file" :file="file" :index="index" :remove="() => remove(index)">
                            <Icon name="tabler:file" aria-hidden="true" class="shrink-0 opacity-60" :class="slim ? 'text-sm' : 'text-base'"/>
                            <span class="truncate grow">{{ file.name }}</span>
                            <span class="shrink-0 tabular-nums opacity-60 text-xs">{{ formatSize(file.size) }}</span>
                            <button v-if="!locked" type="button" :aria-label="t('ui.file.remove', { name: file.name })"
                                @click="remove(index)"
                                class="flex-center shrink-0 opacity-50 hover:opacity-100 transition-300 cursor-pointer rounded-sm outline-none
                                    focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                :class="slim ? 'text-sm' : 'text-base'">
                                <Icon name="tabler:x" aria-hidden="true"/>
                            </button>
                        </slot>
                    </li>
                </TransitionGroup>
            </div>
        </template>

    </InputsHelpersInputWrapper>
</template>
