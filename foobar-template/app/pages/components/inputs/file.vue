<script lang="ts" setup>
    import * as Yup from 'yup';

    // #region EXAMPLES

        const basicValue = ref<File[]>([]);

        // limits
        const limitsValue = ref<File[]>([]);
        const onReject = (rejections: FileRejection[]) => pushPopup({
            type: 'info',
            message: `Left out: [${rejections.map((rejection) => `${rejection.file.name} (${rejection.reason})`).join(', ')}]`,
        });

        // custom file row
        const customValue = ref<File[]>([]);

        // thumbnails, paste, summary
        const galleryValue = ref<File[]>([]);

        // validation
        const validationValue = ref<File[]>([]);
        const validationSchema = Yup.object({
            attachmentsPreview: Yup.array().min(1, 'Attach at least one file.'),
        });
        const onSubmit = () => pushPopup({ type: 'success', message: `Form submitted with [${validationValue.value.length}] file(s)` });
        const onInvalidSubmit = () => pushPopup({ type: 'error', message: 'Form has validation errors.' });

    // #endregion

    // #region PLAYGROUND

        const playValue = ref<File[]>([]);
        const label = ref('Attachments');
        const description = ref('Notes, archives or exported settings.');
        const hint = ref('Drop files or click to browse.');
        const placeholder = ref('');
        const accept = ref('.md,.markdown,.zip,.json,text/markdown,application/json');
        const multiple = ref(true);
        const list = ref(true);
        const thumbnails = ref(true);
        const paste = ref(true);
        const summary = ref(true);
        const maxFiles = ref(-1);
        const maxTotalKb = ref(-1);
        const required = ref(false);
        const disabled = ref(false);
        const readonly = ref(false);
        const slim = ref(false);
        const errorAbsolute = ref(false);
        const hintAbsolute = ref(false);
        const messagesAbsolute = ref(false);
        const errorPosition = ref<ErrorPosition>('right');
        const playSchema = Yup.object({
            filePlayground: Yup.array().min(1, 'Attach at least one file.'),
        });

    // #endregion

    // #region CODE

        const basicExample =
`<script setup lang="ts">
    const files = ref<File[]>([]);
<\/script>

<template>
    <InputsFile v-model="files" name="attachment" label="Attachment"/>
</template>`;

        const limitsExample =
`<!-- several files: only Markdown, ZIP and JSON, at most 3, each up to 1 MB -->
<InputsFile v-model="files" name="imports" label="Import" multiple
    accept=".md,.markdown,.zip,.json,text/markdown,application/json"
    :max-files="3" :max-size="1024 * 1024" :max-total-size="2 * 1024 * 1024"
    @reject="onReject"/>

<script setup lang="ts">
    // files left out by accept / maxSize / maxFiles / maxTotalSize; the field also shows the first reason as its error
    const onReject = (rejections: FileRejection[]) => { /* { file, reason: 'type' | 'size' | 'count' | 'total' }[] */ };
<\/script>`;

        const galleryExample =
`<!-- images get thumbnails; Ctrl+V pastes a copied file or a screenshot while the field has focus;
     the summary under the list counts the files, adds up their size (with a bar for maxTotalSize) and has Remove all -->
<InputsFile v-model="images" name="images" label="Pictures" multiple accept="image/*" icon="tabler:photo-up"
    :max-files="6" :max-total-size="5 * 1024 * 1024"/>

<!-- each of these can be turned off -->
<InputsFile v-model="files" name="files" multiple :thumbnails="false" :paste="false" :summary="false"/>`;

        const slotExample =
`<InputsFile v-model="images" name="images" label="Images" multiple accept="image/*" icon="tabler:photo-up">
    <template #file="{ file, remove }">
        <Icon name="tabler:photo" class="opacity-60"/>
        <span class="truncate grow">{{ file.name }}</span>
        <span class="text-xs opacity-60">{{ file.type || 'unknown' }}</span>
        <ButtonsButton slim outline color="error" @click="remove">Remove</ButtonsButton>
    </template>
</InputsFile>`;

        const validationExample =
`<script setup lang="ts">
    import * as Yup from 'yup';

    const attachments = ref<File[]>([]);
    const schema = Yup.object({
        attachments: Yup.array().min(1, 'Attach at least one file.'),
    });
<\/script>

<template>
    <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
        <InputsFile v-model="attachments" name="attachments" label="Attachments" multiple required/>
        <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
    </Form>
</template>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model / modelValue', description: 'The chosen files. Always an array: [] when empty, one file at most without multiple.', type: 'File[]', default: '[]', required: false },
            { property: 'name', description: 'Input name and id used for the label, form registration and validation. Without it a unique id is generated (and a dev warning is logged).', type: 'string', default: '', required: false },
            { property: 'accept', description: 'Allowed types, as the native attribute: extensions (.md), MIME types (application/json) and wildcards (image/*). Checked for dropped files too.', type: 'string', default: '', required: false },
            { property: 'multiple', description: 'Allows several files. New picks and drops are added to the list (the same file is not added twice); without it a new file replaces the old one.', type: 'boolean', default: false, required: false },
            { property: 'maxFiles', description: 'Most files with multiple; extra files are rejected. -1 = no limit.', type: 'number', default: -1, required: false },
            { property: 'maxSize', description: 'Largest file in bytes; bigger files are rejected. -1 = no limit.', type: 'number', default: -1, required: false },
            { property: 'icon', description: 'Iconify icon in the dropzone.', type: 'string', default: '"tabler:upload"', required: false },
            { property: 'placeholder', description: 'Dropzone text. Default: "Choose or drop a file" / "Choose or drop files" (translated).', type: 'string', default: '', required: false },
            { property: 'dropzoneClass', description: 'Extra classes of the dropzone, e.g. aspect-video to fill the place of a picture.', type: 'string', default: '', required: false },
            { property: 'maxTotalSize', description: 'Largest sum of all file sizes in bytes; new files that would go over it are rejected (reason total). With multiple, the summary shows a bar of how full it is. -1 = no limit.', type: 'number', default: -1, required: false },
            { property: 'paste', description: 'Files on the clipboard (a copied file, a screenshot) are added with Ctrl+V while the dropzone or the list has focus, with the same checks as picked files.', type: 'boolean', default: true, required: false },
            { property: 'thumbnails', description: 'Images in the list show a thumbnail (an object URL, released when the file leaves the list) instead of their type icon.', type: 'boolean', default: true, required: false },
            { property: 'summary', description: 'With multiple: the count (of maxFiles) and the total size (of maxTotalSize) under the list, and Remove all when there are two files or more.', type: 'boolean', default: true, required: false },
            { property: 'list', description: 'Shows the chosen files under the dropzone, each with its size and a remove button.', type: 'boolean', default: true, required: false },
            { property: 'label', description: 'Label text above the dropzone.', type: 'string', default: '', required: false },
            { property: 'description', description: 'Helper text under the label.', type: 'string', default: '', required: false },
            { property: 'hint', description: 'Helper text under the field, on the same line as the error message (opposite side). Custom content: #below slot.', type: 'string', default: '', required: false },
            { property: 'required', description: 'Shows the required marker next to the label (aria-required on the dropzone).', type: 'boolean', default: false, required: false },
            { property: 'disabled', description: 'Disables the dropzone, the picker and removing files.', type: 'boolean', default: false, required: false },
            { property: 'readonly', description: 'Shows the chosen files but blocks adding and removing them.', type: 'boolean', default: false, required: false },
            { property: 'slim', description: 'Compact sizing and spacing.', type: 'boolean', default: false, required: false },
            { property: 'errorAbsolute', description: 'Error overlays below the field instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'hintAbsolute', description: 'Hint overlays below the field instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'messagesAbsolute', description: 'Hint and error both overlay (same as hintAbsolute + errorAbsolute).', type: 'boolean', default: false, required: false },
            { property: 'errorPosition', description: 'Side of the error message; the hint takes the other side.', type: '"left" | "right"', default: '"right"', required: false },
            { property: 'errorStyle', description: 'Optional style override for the error message container.', type: 'string', default: '', required: false },
        ];

        const documentedEvents = [
            { name: 'update:modelValue', description: 'The chosen files changed (picked, dropped, removed or cleared).', payload: 'File[]' },
            { name: 'reject', description: 'Some picked or dropped files were left out. reason: type (accept), size (maxSize), count (maxFiles / single mode) or total (maxTotalSize).', payload: 'FileRejection[] ({ file, reason })' },
        ];

        const documentedSlots = [
            { name: 'file', description: 'Replaces the content of each row in the file list. Props: file (File), index (number), remove (() => void).' },
            { name: 'label', description: 'Custom content rendered after the label text.' },
            { name: 'description', description: 'Custom content rendered after the description text.' },
            { name: 'below', description: 'Custom hint content under the field, on the same line as the error message.' },
        ];

        const documentedMethods = [
            { method: 'open()', description: 'Opens the system file picker (ignored when disabled or readonly).', parameters: [], returns: 'void' },
            { method: 'clear()', description: 'Removes every chosen file.', parameters: [], returns: 'void' },
            { method: 'update(files)', description: 'Sets the files and syncs v-model and the vee-validate field (no accept / size checks).', parameters: [
                { name: 'files', type: 'File[]', description: 'The new list of files.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'focus()', description: 'Focuses the dropzone.', parameters: [], returns: 'void' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'limits', title: 'Types, Size & Count' },
            { id: 'gallery', title: 'Thumbnails, Paste & Summary' },
            { id: 'custom-file', title: 'Custom File Row' },
            { id: 'validation', title: 'Validation' },
            { id: 'accessibility', title: 'Accessibility' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsFile">
            <template #header>
                <b>InputsFile</b> lets the user pick files with the system picker or drop them onto a dropzone. It is built
                like the other inputs: the same base props (label, description, hint, required, disabled, readonly, slim,
                error props), <b>v-model</b> and <b>vee-validate</b>. Files can also be pasted (Ctrl+V). It filters them by
                type, size, count and total size, reports the ones it leaves out, and lists the chosen files with a type
                icon or a thumbnail, their size and a remove button. Every step is animated: the dashed border runs around
                the dropzone while files are dragged over it, added files show a check and "File added" in the confirm
                colour (a shake in the error colour when files are left out), and files slide in and out of the list.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind a <b>File[]</b> with <b>v-model</b> and give the field a <b>name</b> and a <b>label</b>. Click the
                    dropzone (or focus it and press Enter / Space) to browse, or drop a file onto it.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="One file; a new one replaces it.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsFile v-model="basicValue" name="fileBasic" label="Attachment"/>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the props below to preview the component. Submit without files to see the error.</template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText :maxlength="60" slim label="Label" v-model="label" name="fileLabel"/>
                            <InputsText :maxlength="120" slim label="Description" v-model="description" name="fileDescription"/>
                            <InputsText :maxlength="120" slim label="Hint" v-model="hint" name="fileHint"/>
                            <InputsText :maxlength="60" slim label="Placeholder" v-model="placeholder" name="filePlaceholder"/>
                            <InputsText :maxlength="200" slim label="Accept" v-model="accept" name="fileAccept" class="col-span-2"/>
                            <InputsCheckBox slim v-model="multiple" label="Multiple" name="fileMultiple"/>
                            <InputsCheckBox slim v-model="list" label="List" name="fileList"/>
                            <InputsCheckBox slim v-model="thumbnails" label="Thumbnails" name="fileThumbnails"/>
                            <InputsCheckBox slim v-model="summary" label="Summary" name="fileSummary"/>
                            <InputsCheckBox slim v-model="paste" label="Paste" name="filePaste"/>
                            <div/>
                            <InputsNumber slim v-model="maxFiles" label="Max files (-1 = none)" name="fileMaxFiles" :min="-1" :max="50"/>
                            <InputsNumber slim v-model="maxTotalKb" label="Max total KB (-1 = none)" name="fileMaxTotal" :min="-1" :max="100000" :increment="100"/>
                            <InputsCheckBox slim v-model="required" label="Required" name="fileRequired"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="fileDisabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="fileReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="fileSlim"/>
                            <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="fileMessagesAbsolute"/>
                            <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="fileErrorAbsolute"/>
                            <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="fileHintAbsolute"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="playSchema" class="flex flex-col gap-4">
                            <InputsFile v-model="playValue" name="filePlayground"
                                :label="label" :description="description" :hint="hint" :placeholder="placeholder"
                                :accept="accept" :multiple="multiple" :list="list" :required="required"
                                :thumbnails="thumbnails" :summary="summary" :paste="paste"
                                :max-files="maxFiles" :max-total-size="maxTotalKb < 0 ? -1 : maxTotalKb * 1024"
                                :disabled="disabled" :readonly="readonly" :slim="slim"
                                :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :error-position="errorPosition"/>
                            <div class="flex gap-2">
                                <ButtonsButton slim outline color="neutral" @click="playValue = []">Clear</ButtonsButton>
                                <ButtonsButton slim type="submit">Submit</ButtonsButton>
                            </div>
                            <span class="text-xs font-mono opacity-60">v-model: {{ JSON.stringify(playValue.map((file) => file.name)) }}</span>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- LIMITS -->
            <DocsArticleSection id="limits" title="Types, Size & Count">
                <template #description>
                    <b>accept</b> limits the picker and is also checked for dropped files (extensions, MIME types and
                    wildcards such as <b>image/*</b>). <b>maxSize</b> (bytes, each file), <b>maxTotalSize</b> (bytes, all files
                    together) and <b>maxFiles</b> add limits. Files that do
                    not pass are left out: the field shows the first reason as its error, and the <b>reject</b> event lists
                    every one of them.
                </template>

                <DocsCodeExample eyebrow="Example" title="accept, maxSize, maxFiles, maxTotalSize" description="Try a larger file, an image, a fourth file, or more than 2 MB in all.">
                    {{ limitsExample }}
                </DocsCodeExample>

                <InputsFile v-model="limitsValue" name="fileLimits" label="Import" multiple
                    accept=".md,.markdown,.zip,.json,text/markdown,application/json"
                    :max-files="3" :max-size="1024 * 1024" :max-total-size="2 * 1024 * 1024"
                    @reject="onReject"/>
            </DocsArticleSection>

            <!-- THUMBNAILS, PASTE & SUMMARY -->
            <DocsArticleSection id="gallery" title="Thumbnails, Paste & Summary">
                <template #description>
                    Images in the list show a <b>thumbnail</b>, other files an icon of their type (document, spreadsheet,
                    archive, code, PDF, audio, video…). Focus the field and press <b>Ctrl+V</b> to add a copied file or a
                    screenshot. With <b>multiple</b>, a <b>summary</b> under the list counts the files, adds up their size
                    (with a bar that turns warning at 80 % and error when <b>maxTotalSize</b> is full) and offers
                    <b>Remove all</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="thumbnails, paste, summary" description="Pick or paste a few images.">
                    {{ galleryExample }}
                </DocsCodeExample>

                <InputsFile v-model="galleryValue" name="fileGallery" label="Pictures" multiple accept="image/*" icon="tabler:photo-up"
                    :max-files="6" :max-total-size="5 * 1024 * 1024"/>
            </DocsArticleSection>

            <!-- CUSTOM FILE ROW -->
            <DocsArticleSection id="custom-file" title="Custom File Row">
                <template #description>
                    The <b>#file</b> slot replaces the content of each row in the list; it gets the <b>file</b>, its
                    <b>index</b> and a <b>remove</b> function. Turn the list off with <b>:list="false"</b> to show the files
                    somewhere else.
                </template>

                <DocsCodeExample eyebrow="Example" title="#file" description="Images with their MIME type and a remove button.">
                    {{ slotExample }}
                </DocsCodeExample>

                <InputsFile v-model="customValue" name="fileCustom" label="Images" multiple accept="image/*" icon="tabler:photo-up">
                    <template #file="{ file, remove }">
                        <Icon name="tabler:photo" aria-hidden="true" class="opacity-60"/>
                        <span class="truncate grow">{{ file.name }}</span>
                        <span class="text-xs opacity-60">{{ file.type || 'unknown' }}</span>
                        <ButtonsButton slim outline color="error" @click="remove">Remove</ButtonsButton>
                    </template>
                </InputsFile>
            </DocsArticleSection>

            <!-- VALIDATION -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    Like every input, the field registers with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    by its <b>name</b>; rules come from a
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank">Yup</a>
                    schema on the form. The value is an array, so use <b>Yup.array().min(1)</b> for a required field.
                </template>

                <DocsCodeExample eyebrow="Example" title="Validation Example" description="At least one file must be attached before submitting.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationSchema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                    <InputsFile v-model="validationValue" name="attachmentsPreview" label="Attachments" multiple required/>
                    <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
                </Form>
            </DocsArticleSection>

            <!-- ACCESSIBILITY -->
            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the field does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The dropzone is a real button: Tab focuses it, Enter / Space open the picker, and the label points to it.</li>
                    <li><b>aria-required</b>, <b>aria-invalid</b> and <b>aria-describedby</b> (description, hint, error) on the dropzone.</li>
                    <li>The chosen files are a labelled list; each remove button is named after its file, and focus returns to the dropzone after removing.</li>
                    <li>Dropping and pasting are extras: everything can be done with the picker alone.</li>
                    <li>The summary's count and size are announced politely when they change; the size bar is a <b>meter</b> with its value and limit.</li>
                    <li>"File added" / "N files added" is announced politely after files are added.</li>
                    <li>With reduced motion, the list, the dropzone text and the drop feedback change without animating.</li>
                </ul>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsSlotsTable :rows="documentedEvents.map((event) => ({ name: event.name, description: `${event.description} Payload: ${event.payload}.` }))"/>
            </DocsArticleSection>

            <!-- SLOTS -->
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <!-- METHODS -->
            <DocsArticleSection id="methods" title="Methods">
                <template #description>Call these methods through a component ref.</template>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
