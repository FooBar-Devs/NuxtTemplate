<!-- @version 1.3.0 (InputsFile, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';

    // attributes (capture, aria-*, ...) go to the native <input type="file">; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value: always an array (one file at most without multiple), [] when empty
        modelValue:    { type: Array as PropType<File[]>, default: () => [], required: false },

        // form field props
        name:          { type: String,  default: "",    required: false }, // input name/id (also used for form + validation)
        accept:        { type: String,  default: "",    required: false }, // allowed types, as the native attribute: ".md,.zip,image/*,application/json"
        multiple:      { type: Boolean, default: false, required: false }, // allows several files; new picks are added to the list
        maxFiles:      { type: Number,  default: -1,    required: false }, // most files with multiple, -1 = no limit
        maxSize:       { type: Number,  default: -1,    required: false }, // largest file in bytes, -1 = no limit
        maxTotalSize:  { type: Number,  default: -1,    required: false }, // largest sum of all file sizes in bytes, -1 = no limit
        paste:         { type: Boolean, default: true,  required: false }, // files and images on the clipboard are added with Ctrl+V while the field has focus

        // dropzone and list content
        icon:          { type: String,  default: "tabler:upload", required: false }, // Iconify icon in the dropzone
        placeholder:   { type: String,  default: "",    required: false }, // dropzone text (default: "Choose or drop files")
        list:          { type: Boolean, default: true,  required: false }, // shows the chosen files under the dropzone
        thumbnails:    { type: Boolean, default: true,  required: false }, // images in the list show a thumbnail instead of their type icon
        summary:       { type: Boolean, default: true,  required: false }, // with multiple: the count and total size under the list (and Remove all)
        dropzoneClass: { type: String,  default: "",    required: false }, // extra classes of the dropzone (e.g. aspect-video to fill a picture's place)
    });

    const emit = defineEmits<{
        (e: 'update:modelValue', value: File[]): void;
        (e: 'reject', rejections: FileRejection[]): void; // files left out by accept / maxSize / maxTotalSize / maxFiles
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
        setValue,      // sets the files, with or without validating them
        setErrors,     // shows why dropped files were rejected
    } = useField<File[]>(name, undefined, {
        initialValue: [...props.modelValue],
    });

    // #region CONSTANTS

        // the list icon of a file, by MIME type first and then by extension (literal names: icons are bundled from a scan)
        const TYPE_ICONS: { test: (type: string, ext: string) => boolean; icon: string }[] = [
            { test: (type) => type.startsWith('image/'), icon: 'tabler:photo' },
            { test: (type) => type.startsWith('video/'), icon: 'tabler:movie' },
            { test: (type) => type.startsWith('audio/'), icon: 'tabler:music' },
            { test: (type, ext) => type === 'application/pdf' || ext === 'pdf', icon: 'tabler:file-type-pdf' },
            { test: (_, ext) => ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz'].includes(ext), icon: 'tabler:file-zip' },
            { test: (_, ext) => ['xls', 'xlsx', 'ods', 'csv', 'tsv'].includes(ext), icon: 'tabler:file-spreadsheet' },
            { test: (_, ext) => ['doc', 'docx', 'odt', 'rtf'].includes(ext), icon: 'tabler:file-word' },
            { test: (_, ext) => ['ppt', 'pptx', 'odp', 'key'].includes(ext), icon: 'tabler:presentation' },
            { test: (_, ext) => ['js', 'mjs', 'ts', 'tsx', 'jsx', 'vue', 'py', 'java', 'c', 'h', 'cpp', 'cs', 'go', 'rs', 'php', 'rb', 'kt', 'swift',
                'html', 'css', 'scss', 'json', 'xml', 'yml', 'yaml', 'sql', 'sh'].includes(ext), icon: 'tabler:file-code' },
            { test: (type, ext) => type.startsWith('text/') || ['md', 'markdown', 'txt', 'log'].includes(ext), icon: 'tabler:file-text' },
        ];
        const ADDED_MS = 1600;      // how long the dropzone shows the check and "File added" after files are added
        const STAGGER_MS = 40;      // delay between the files of one pick / drop as they appear
        const STAGGER_MAX = 8;      // files after this one appear together
        const TOTAL_WARNING = 0.8;  // share of maxTotalSize from which the size bar turns to the warning colour

    // #endregion

    const fileInput = ref<HTMLInputElement | null>(null); // hidden native input (opens the picker)
    const dropzone = ref<HTMLButtonElement | null>(null);  // the focusable dropzone
    const field = ref<HTMLElement | null>(null);           // dropzone + list: a paste counts while focus is inside it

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

    // the accept list as separate rules (".md", "image/*"), parsed once
    const acceptRules = computed(() => props.accept.split(',').map((rule) => rule.trim()).filter(Boolean));

    // accepted types and the size limits, shown under the dropzone text (".md; .zip; up to 1 MB")
    const limitsText = computed(() => [
        ...acceptRules.value,
        props.maxSize >= 0 ? t('ui.file.maxSize', { max: formatSize(props.maxSize) }) : '',
        props.maxTotalSize >= 0 ? t('ui.file.maxTotalSize', { max: formatSize(props.maxTotalSize) }) : '',
    ].filter(Boolean).join('; '));

    // Whether a file matches the accept list (extensions, exact MIME types and wildcards such as image/*)
    const matchesAccept = (file: File) => {
        const rules = acceptRules.value;
        if (!rules.length) return true;
        const fileName = file.name.toLowerCase();
        const type = (file.type || '').toLowerCase();
        return rules.some((rule) => {
            const lower = rule.toLowerCase();
            if (lower.startsWith('.')) return fileName.endsWith(lower);
            if (lower.endsWith('/*')) return type.startsWith(lower.slice(0, -1));
            return type === lower;
        });
    };

    // the same file picked twice is not added twice
    const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
    const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

    // #region LIST: icons, thumbnails, summary

        // the type icon of a file in the list
        const fileIcon = (file: File) => {
            const type = (file.type || '').toLowerCase();
            const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
            return TYPE_ICONS.find((entry) => entry.test(type, ext))?.icon ?? 'tabler:file';
        };

        // object URLs of the image thumbnails (made for the files in the list, revoked when they leave it)
        const thumbs = shallowRef(new Map<File, string>());
        const thumbsLoaded = shallowRef(new Set<File>()); // thumbnails that finished loading (they fade in)
        const syncThumbs = () => {
            const next = new Map<File, string>();
            for (const file of props.thumbnails && props.list ? fileList.value : []) {
                if (!file.type.startsWith('image/')) continue;
                next.set(file, thumbs.value.get(file) ?? URL.createObjectURL(file));
            }
            for (const [file, url] of thumbs.value) if (!next.has(file)) URL.revokeObjectURL(url);
            thumbs.value = next;
        };
        // a thumbnail finished loading
        const markThumbLoaded = (file: File) => thumbsLoaded.value = new Set(thumbsLoaded.value).add(file);

        // the order in which the files of the latest pick / drop appear (their entering delay)
        const enterOrder = new WeakMap<File, number>();
        const itemStyle = (file: File) => ({ '--file-delay': `${Math.min(enterOrder.get(file) ?? 0, STAGGER_MAX) * STAGGER_MS}ms` });

        const totalSize = computed(() => fileList.value.reduce((sum, file) => sum + file.size, 0));
        const showSummary = computed(() => props.summary && props.multiple && props.list && fileList.value.length > 0);
        // "3 files" or "3 / 5 files" (the number is named files: vue-i18n would take a named n as the plural choice)
        const countText = computed(() => {
            const count = fileList.value.length;
            return props.maxFiles >= 0
                ? t('ui.file.countOf', props.maxFiles, { named: { files: count, max: props.maxFiles } })
                : t('ui.file.count', count, { named: { files: count } });
        });
        // "1.2 MB" or "1.2 MB / 5 MB"
        const sizeText = computed(() => props.maxTotalSize >= 0
            ? `${formatSize(totalSize.value)} / ${formatSize(props.maxTotalSize)}`
            : formatSize(totalSize.value));
        // how full maxTotalSize is (0–1), null without a limit
        const totalShare = computed(() => props.maxTotalSize > 0 ? Math.min(1, totalSize.value / props.maxTotalSize) : null);

    // #endregion

    // #region ADDING AND REMOVING

        // a short animation of the dropzone after files arrive: a pop when added, a shake when some were left out
        const feedback = ref<'accept' | 'reject' | null>(null);
        const playFeedback = async (kind: 'accept' | 'reject') => {
            feedback.value = null;
            await nextTick();
            feedback.value = kind;
        };

        // after files are added the dropzone shows a check and "N files added" in the confirm colour for ADDED_MS
        const addedCount = ref(0);
        let addedTimer: ReturnType<typeof setTimeout> | undefined;
        const showAdded = (count: number) => {
            clearTimeout(addedTimer);
            addedCount.value = count;
            addedTimer = setTimeout(() => addedCount.value = 0, ADDED_MS);
        };
        // what the dropzone shows: files dragged over it, files just added, or its normal text
        const zoneState = computed<'drop' | 'added' | 'choose'>(() => dragging.value ? 'drop' : addedCount.value ? 'added' : 'choose');

        // Central update function (syncs local + parent state). validate: false keeps the field's validation from running
        // (it would replace the message about rejected files that is set right after)
        const update = (value: File[], validate = true) => {
            setValue(value, validate);
            emit('update:modelValue', value);
        };

        // the message for a rejected file (the first one is shown)
        const rejectionMessage = ({ file, reason }: FileRejection) => {
            if (reason === 'type') return t('ui.file.wrongType', { name: file.name });
            if (reason === 'size') return t('ui.file.tooBig', { name: file.name, max: formatSize(props.maxSize) });
            if (reason === 'total') return t('ui.file.tooBigTotal', { name: file.name, max: formatSize(props.maxTotalSize) });
            const max = props.multiple ? props.maxFiles : 1;
            return t('ui.file.tooMany', max, { named: { max } });
        };

        // Adds picked, dropped or pasted files: filters by type, size, count and total size, reports the rest
        const addFiles = (incoming: File[]) => {
            if (locked.value || !incoming.length) return;
            const rejections: FileRejection[] = [];
            const accepted: File[] = [];

            for (const file of incoming) {
                if (!matchesAccept(file)) rejections.push({ file, reason: 'type' });
                else if (props.maxSize >= 0 && file.size > props.maxSize) rejections.push({ file, reason: 'size' });
                else accepted.push(file);
            }

            // single mode replaces the file; multiple adds the new ones (without duplicates) up to maxFiles
            const kept = props.multiple ? fileList.value : [];
            let fresh = props.multiple ? accepted.filter((file) => !kept.some((old) => sameFile(old, file))) : accepted.slice(0, 1);
            if (!props.multiple) accepted.slice(1).forEach((file) => rejections.push({ file, reason: 'count' }));
            if (props.multiple && props.maxFiles >= 0) {
                const room = Math.max(0, props.maxFiles - kept.length);
                fresh.slice(room).forEach((file) => rejections.push({ file, reason: 'count' }));
                fresh = fresh.slice(0, room);
            }

            // the total size: new files that would go over it are left out (the ones before them stay)
            if (props.maxTotalSize >= 0) {
                let sum = kept.reduce((total, file) => total + file.size, 0);
                fresh = fresh.filter((file) => {
                    if (sum + file.size > props.maxTotalSize) {
                        rejections.push({ file, reason: 'total' });
                        return false;
                    }
                    sum += file.size;
                    return true;
                });
            }

            fresh.forEach((file, index) => enterOrder.set(file, index));
            if (fresh.length) update([...kept, ...fresh], !rejections.length);
            if (rejections.length) {
                emit('reject', rejections);
                setErrors(rejectionMessage(rejections[0]!));
            }
            if (rejections.length) playFeedback('reject');
            else if (fresh.length) {
                playFeedback('accept');
                showAdded(fresh.length);
            }
        };

        // Removes one file and keeps focus in the field
        const remove = (index: number) => {
            update(fileList.value.filter((_, i) => i !== index));
            dropzone.value?.focus();
        };

        // Clears every file
        const clear = () => {
            update([]);
            dropzone.value?.focus();
        };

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

        // Ctrl+V while the field has focus: the clipboard's files (a copied file, a screenshot) are added
        const handlePaste = (event: ClipboardEvent) => {
            if (!props.paste || locked.value || !field.value?.contains(document.activeElement)) return;
            const pasted = Array.from(event.clipboardData?.files ?? []);
            if (!pasted.length) return;
            event.preventDefault();
            addFiles(pasted);
        };

    // #endregion

    // #region DRAG AND DROP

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

    // #endregion

    // Keep internal value in sync if parent changes modelValue externally
    watch(() => props.modelValue, (newValue) => {
        if (newValue !== files.value) files.value = [...(newValue ?? [])];
    });

    // thumbnails follow the list (and the thumbnails / list props)
    watch([fileList, () => props.thumbnails, () => props.list], syncThumbs, { immediate: true });

    useEventListener(document, 'paste', handlePaste);

    onBeforeUnmount(() => {
        for (const url of thumbs.value.values()) URL.revokeObjectURL(url);
        clearTimeout(addedTimer);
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
            <div ref="field" class="flex flex-col" :class="slim ? 'gap-1' : 'gap-2'">

                <!-- NATIVE INPUT (hidden; the dropzone opens it) -->
                <input v-bind="inputAttrs" ref="fileInput" type="file" class="hidden" tabindex="-1" aria-hidden="true"
                    :name="name" :accept="accept || undefined" :multiple="multiple" :disabled="disabled"
                    @change="handleChange"/>

                <!-- DROPZONE: click, Enter / Space, drop or paste files -->
                <button ref="dropzone" :id="name" type="button"
                    :aria-required="required || undefined"
                    :aria-invalid="!!errorMessage || undefined"
                    :aria-describedby="describedBy"
                    :aria-disabled="locked || undefined"
                    :disabled="disabled"
                    @click="open" @blur="handleBlur"
                    @dragenter.prevent="handleDragEnter" @dragover.prevent="handleDragOver"
                    @dragleave="handleDragLeave" @drop.prevent="handleDrop"
                    @animationend.self="feedback = null"
                    class="group relative flex-center w-full rounded-md border-2 border-transparent outline-none transition-300 backdrop-blur-sm
                        focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="[
                        slim ? 'gap-1.5 px-3 py-2' : 'gap-2 px-5 py-5',
                        dropzoneClass,

                        // error, just added (confirm) or normal colours: the text and the dashed border, drawn in currentColor
                        errorMessage
                            ? 'text-UI-error-light dark:text-UI-error-dark'
                            : zoneState === 'added'
                                ? 'text-UI-confirm-light dark:text-UI-confirm-dark'
                                : 'text-UI-primary-light dark:text-UI-primary-dark',

                        // dragging: a tint, a shadow and a slight lift
                        dragging
                            ? ['motion-safe:scale-[1.01] shadow-dark dark:shadow-light',
                                errorMessage ? 'bg-UI-error-light/10 dark:bg-UI-error-dark/10' : 'bg-UI-primary-light/10 dark:bg-UI-primary-dark/10']
                            : zoneState === 'added' && !errorMessage ? 'bg-UI-confirm-light/10 dark:bg-UI-confirm-dark/10' : 'input-bg',

                        // states
                        { 'cursor-pointer' : !locked },
                        { 'opacity-25 cursor-not-allowed' : disabled },
                        { 'opacity-50 cursor-default' : readonly && !disabled },

                        // after files arrive: a pop (added) or a shake (some left out)
                        { 'file-pop' : feedback === 'accept', 'file-shake' : feedback === 'reject' },
                    ]">

                    <!-- DASHED BORDER: an SVG outline (a CSS dashed border cannot move); its dashes run around while files are
                        dragged over. The stroke is twice the border width and the SVG clips its outer half. -->
                    <svg class="absolute top-[-2px] left-[-2px] size-[calc(100%+4px)] pointer-events-none" aria-hidden="true">
                        <rect width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4" class="file-border"
                            :class="{ 'file-border-run' : dragging }"/>
                    </svg>

                    <span class="flex flex-col items-center min-w-0" :class="slim ? '' : 'gap-0.5'">
                        <!-- icon and text of the state: the icon lifts on hover, bobs while files are dragged over, and after
                            adding a check pops in next to "File added" -->
                        <Transition name="file-fade" mode="out-in">
                            <span :key="zoneState" class="flex items-center" :class="slim ? 'gap-1.5' : 'gap-2'">
                                <Icon v-if="zoneState === 'added'" name="tabler:circle-check" aria-hidden="true"
                                    class="shrink-0 file-check" :class="slim ? 'text-base' : 'text-lg'"/>
                                <Icon v-else :name="icon" aria-hidden="true" class="shrink-0 transition-300"
                                    :class="[
                                        slim ? 'text-base' : 'text-lg',
                                        zoneState === 'drop' ? 'file-bob' : { 'motion-safe:group-hover:-translate-y-0.5' : !locked },
                                    ]"/>
                                <span :class="{ 'font-semibold' : zoneState === 'added' }">
                                    {{ zoneState === 'drop' ? t('ui.file.dropHere')
                                        : zoneState === 'added' ? t('ui.file.added', addedCount, { named: { files: addedCount } })
                                        : (placeholder || (multiple ? t('ui.file.chooseMany') : t('ui.file.choose'))) }}
                                </span>
                            </span>
                        </Transition>

                        <!-- accepted types / size, under the main text -->
                        <span v-if="limitsText" class="relative max-w-full opacity-60"
                            :class="slim ? 'top-0.75 text-2xs': 'top-1.75 text-xs'">{{ limitsText }}</span>
                    </span>
                </button>

                <!-- screen readers hear that files were added (the dropzone's own text is not announced) -->
                <span class="sr-only" aria-live="polite">{{ addedCount ? t('ui.file.added', addedCount, { named: { files: addedCount } }) : '' }}</span>

                <!-- CHOSEN FILES: they slide in one after another and slide out when removed (the others move up) -->
                <TransitionGroup v-if="list" tag="ul" name="file-item" :aria-label="t('ui.file.chosen')"
                    class="relative flex flex-col" :class="slim ? 'gap-0.5' : 'gap-1'">
                    <li v-for="(file, index) in fileList" :key="fileKey(file)" :style="itemStyle(file)"
                        class="group/file flex items-center w-full rounded-md input-bg input-ring input-text transition-300"
                        :class="slim ? 'gap-1.5 h-7 px-1.5' : 'gap-2 h-9 px-3'">
                        <slot name="file" :file="file" :index="index" :remove="() => remove(index)">
                            <!-- THUMBNAIL (images, fades in when loaded) or TYPE ICON -->
                            <span v-if="thumbs.get(file)" class="shrink-0 overflow-hidden rounded-sm" :class="slim ? 'size-5' : 'size-7'">
                                <img :src="thumbs.get(file)" alt="" class="wh-full object-cover transition-500"
                                    :class="thumbsLoaded.has(file) ? 'opacity-100 scale-100' : 'opacity-0 scale-75'"
                                    @load="markThumbLoaded(file)">
                            </span>
                            <Icon v-else :name="fileIcon(file)" aria-hidden="true"
                                class="shrink-0 opacity-60 transition-300 group-hover/file:opacity-100"
                                :class="slim ? 'text-sm' : 'text-base'"/>

                            <span class="truncate grow">{{ file.name }}</span>
                            <span class="shrink-0 tabular-nums opacity-60 text-xs">{{ formatSize(file.size) }}</span>

                            <!-- REMOVE: turns red and its cross turns on hover -->
                            <button v-if="!locked" type="button" :aria-label="t('ui.file.remove', { name: file.name })"
                                v-tip="t('ui.file.remove', { name: file.name })" @click="remove(index)"
                                class="group/remove flex-center shrink-0 opacity-50 transition-300 cursor-pointer rounded-sm outline-none
                                    hover:opacity-100 hover:text-UI-error-light dark:hover:text-UI-error-dark
                                    focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                :class="slim ? 'text-sm' : 'text-base'">
                                <Icon name="tabler:x" aria-hidden="true" class="transition-300 motion-safe:group-hover/remove:rotate-90"/>
                            </button>
                        </slot>
                    </li>
                </TransitionGroup>

                <!-- SUMMARY (multiple): count, total size with its bar, Remove all -->
                <Transition name="file-fade">
                    <div v-if="showSummary" class="flex flex-col gap-1 px-1 text-xs">
                        <div class="flex items-center gap-2">
                            <span class="tabular-nums opacity-60" aria-live="polite">{{ countText }} · {{ sizeText }}</span>
                            <Transition name="file-fade">
                                <button v-if="!locked && fileList.length > 1" type="button" @click="clear"
                                    class="group/clear ml-auto flex items-center gap-1 rounded-sm opacity-60 transition-300 cursor-pointer outline-none
                                        hover:opacity-100 hover:text-UI-error-light dark:hover:text-UI-error-dark
                                        focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark">
                                    <Icon name="tabler:trash" aria-hidden="true" class="transition-300 motion-safe:group-hover/clear:-rotate-12"/>
                                    {{ t('ui.file.clear') }}
                                </button>
                            </Transition>
                        </div>
                        <!-- how full maxTotalSize is: primary, warning from 80 %, error when full -->
                        <div v-if="totalShare !== null" class="h-1 rounded-full overflow-hidden bg-UI-text-dark/10 dark:bg-UI-text-light/10"
                            role="meter" :aria-label="t('ui.file.totalSize')" aria-valuemin="0" :aria-valuemax="maxTotalSize" :aria-valuenow="totalSize">
                            <div class="h-full rounded-full transition-500 ease-out"
                                :class="totalShare >= 1
                                    ? 'bg-UI-error-light dark:bg-UI-error-dark'
                                    : totalShare >= TOTAL_WARNING ? 'bg-UI-warning-light dark:bg-UI-warning-dark' : 'bg-UI-primary-light dark:bg-UI-primary-dark'"
                                :style="{ width: `${totalShare * 100}%` }"/>
                        </div>
                    </div>
                </Transition>
            </div>
        </template>

    </InputsHelpersInputWrapper>
</template>

<style scoped>
    /* list items: slide down into place one after another (--file-delay), slide out to the left; the rest move up */
    .file-item-enter-active { transition: opacity 300ms ease-out, transform 300ms ease-out; transition-delay: var(--file-delay, 0ms); }
    .file-item-leave-active { transition: opacity 250ms ease-in, transform 250ms ease-in; position: absolute; left: 0; right: 0; }
    .file-item-move { transition: transform 300ms ease-out; }
    .file-item-enter-from { opacity: 0; transform: translateY(-0.5rem) scale(0.97); }
    .file-item-leave-to { opacity: 0; transform: translateX(-1.5rem); }

    /* dropzone text (Choose ↔ Drop to add), the summary and Remove all: a short fade with a small rise */
    .file-fade-enter-active, .file-fade-leave-active { transition: opacity 150ms ease-out, transform 150ms ease-out; }
    .file-fade-enter-from { opacity: 0; transform: translateY(0.25rem); }
    .file-fade-leave-to { opacity: 0; transform: translateY(-0.25rem); }

    /* the dropzone's dashed border: dashes and gaps of 8 and 6 px with the dropzone's corner radius (rounded-md);
       moving the dash offset by one dash + gap loops without a jump */
    .file-border { stroke-dasharray: 8 6; rx: calc(0.375rem * var(--color-UI-radius-UI-scale, 1)); }
    .file-border-run { animation: file-march 400ms linear infinite; }
    @keyframes file-march {
        to { stroke-dashoffset: -14; }
    }

    /* the dropzone icon bobs while files are dragged over */
    .file-bob { animation: file-bob 900ms ease-in-out infinite; }
    @keyframes file-bob {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-0.25rem); }
    }

    /* the check after adding: pops in with a small turn */
    .file-check { animation: file-check 450ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    @keyframes file-check {
        0%   { transform: scale(0) rotate(-45deg); opacity: 0; }
        60%  { opacity: 1; }
        100% { transform: scale(1) rotate(0); }
    }

    /* after files arrive: a pop (added) or a shake (some left out) */
    .file-pop { animation: file-pop 350ms ease-out; }
    @keyframes file-pop {
        0%   { transform: scale(1); }
        40%  { transform: scale(1.02); }
        100% { transform: scale(1); }
    }
    .file-shake { animation: file-shake 400ms ease-in-out; }
    @keyframes file-shake {
        0%, 100% { transform: translateX(0); }
        20%      { transform: translateX(-0.375rem); }
        40%      { transform: translateX(0.375rem); }
        60%      { transform: translateX(-0.25rem); }
        80%      { transform: translateX(0.25rem); }
    }

    @media (prefers-reduced-motion: reduce) {
        .file-item-enter-active, .file-item-leave-active, .file-item-move,
        .file-fade-enter-active, .file-fade-leave-active { transition: none; }
        .file-bob, .file-pop, .file-shake,
        .file-border-run, .file-check { animation: none; }
    }
</style>
