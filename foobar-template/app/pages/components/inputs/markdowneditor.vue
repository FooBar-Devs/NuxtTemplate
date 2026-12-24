<script setup lang="ts">
    import * as Yup from 'yup';

    // #region EXAMPLES

        const START_TEXT = `# Lesson 1

Write **bold**, *italic* and \`code\`, or switch to **Code** for Markdown and HTML.

| Step | What |
| --- | --- |
| 1 | Read |
| 2 | Try it |

- [x] Tables, lists and images
- [ ] Your turn
`;

        const basicText = ref(START_TEXT);

        // validation
        const validationText = ref('');
        const validationSchema = Yup.object({
            markdownValidation: Yup.string().trim().required('Write a description.'),
        });
        const onSubmit = () => pushPopup({ type: 'success', message: 'Form submitted' });
        const onInvalidSubmit = () => pushPopup({ type: 'error', message: 'Form has validation errors.' });

    // #endregion

    // #region PLAYGROUND

        const playText = ref(START_TEXT);
        const label = ref('Lesson');
        const description = ref('Visual and Code edit the same text; Preview shows what readers see.');
        const placeholder = ref('Start writing…');
        const height = ref(420);
        const maxlength = ref(20000);
        const defaultMode = ref<'visual' | 'code'>('visual');
        const required = ref(false);
        const readonly = ref(false);
        const slim = ref(true);
        const codeOnly = ref(false);
        const images = ref(true);
        const previewSide = ref(false);

        // the editor reads defaultMode, height and previewSide only when it starts, so it starts again when they change
        const playKey = computed(() => `${defaultMode.value}-${height.value}-${codeOnly.value}-${previewSide.value}`);

    // #endregion

    // #region CODE

        const basicExample =
`<InputsMarkdownEditor v-model="text" name="lesson" label="Lesson" placeholder="Start writing…" slim/>`;

        const validationExample =
`<script setup>
    import * as Yup from 'yup';
    const schema = Yup.object({ description: Yup.string().trim().required('Write a description.') });
<\/script>

<template>
    <Form :validation-schema="schema" @submit="onSubmit">
        <InputsMarkdownEditor v-model="text" name="description" label="Description" required :height="280" slim/>
        <ButtonsButton type="submit">Submit</ButtonsButton>
    </Form>
</template>`;

        const imagesExample =
`<!-- smaller images: the longer side at most 800px and at most 100 kB each -->
<InputsMarkdownEditor v-model="text" name="lesson" :image-compression="{ maxSide: 800, maxBytes: 100_000, quality: 0.8 }"/>

<!-- no images -->
<InputsMarkdownEditor v-model="text" name="comment" :images="false"/>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model / modelValue', description: 'The text, as Markdown (raw HTML allowed; the preview sanitizes it). Images are embedded as data URLs.', type: 'string', default: "''", required: false },
            { property: 'name', description: 'Field name for vee-validate (generated when empty).', type: 'string', default: "''", required: false },
            { property: 'label', description: 'Label above the editor; also names the panels.', type: 'string', default: "''", required: false },
            { property: 'description', description: 'Helper text under the label.', type: 'string', default: "''", required: false },
            { property: 'placeholder', description: 'Shown in the empty visual editor.', type: 'string', default: "''", required: false },
            { property: 'required', description: 'Shows the required marker next to the label.', type: 'boolean', default: false, required: false },
            { property: 'readonly', description: 'Visible but not changeable; the toolbars are hidden.', type: 'boolean', default: false, required: false },
            { property: 'slim', description: 'Compact size.', type: 'boolean', default: false, required: false },
            { property: 'maxlength', description: 'Most characters, embedded images included. An edit past it is refused (with a message for a moment); a counter shows under the editor. -1 = no limit.', type: 'number', default: '1000000', required: false },
            { property: 'height', description: 'Starting height in px; the user can resize the box from its corner.', type: 'number', default: 520, required: false },
            { property: 'fill', description: 'Fills a flex column parent instead of having a height (not resizable).', type: 'boolean', default: false, required: false },
            { property: 'codeOnly', description: 'Only the code editor, without panels or a frame, for a place that has its own preview.', type: 'boolean', default: false, required: false },
            { property: 'previewSide', description: 'The preview in a column on the right (half the width) instead of below the editing tabs.', type: 'boolean', default: false, required: false },
            { property: 'defaultMode', description: 'The editing tab shown first.', type: '"visual" | "code"', default: '"visual"', required: false },
            { property: 'images', description: 'Images can be added (toolbar, paste, drop); they are compressed and embedded as base64.', type: 'boolean', default: true, required: false },
            { property: 'imageCompression', description: 'Limits of an added image: the longer side in px, the largest size in bytes, the starting quality (lowered until it fits). An image that does not fit is refused with a message.', type: 'ImageCompression', default: '{ maxSide: 1280, maxBytes: 200000, quality: 0.85 }', required: false },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'images', title: 'Images' },
            { id: 'validation', title: 'Validation' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsMarkdownEditor">
            <template #header>
                <b>InputsMarkdownEditor</b> edits a Markdown text in three
                <NuxtLink to="/components/containers/panels" class="underline">panels</NuxtLink> over the same value:
                <b>Visual</b> (edit where it is shown: text, tables, images; Milkdown), <b>Code</b> (Markdown and HTML in
                <NuxtLink to="/components/inputs/monacoeditor" class="underline">Monaco</NuxtLink>, with a formatting toolbar)
                and <b>Preview</b> (rendered and sanitized by
                <NuxtLink to="/components/inputs/markdown" class="underline">InputsMarkdown</NuxtLink>). The panels can be
                resized, moved and maximized. It registers with <b>vee-validate</b> like the other inputs.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>Bind the text with <b>v-model</b>. The value is plain Markdown, ready to save.</template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Edit in Visual or Code; the preview follows.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsMarkdownEditor v-model="basicText" name="markdownBasic" label="Lesson" placeholder="Start writing…" :height="380" slim/>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the props to preview the component.</template>

                <div class="grid gap-4 grid-cols-1">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2 @3xl/article:grid-cols-4">
                            <InputsText slim label="Label" v-model="label" name="markdownLabel" :maxlength="60"/>
                            <InputsText slim label="Placeholder" v-model="placeholder" name="markdownPlaceholder" :maxlength="60"/>
                            <InputsText slim label="Description" v-model="description" name="markdownDescription" :maxlength="120" class="col-span-2"/>
                            <InputsNumber slim label="Height (px)" v-model="height" name="markdownHeight" :min="200" :max="900" :increment="20"/>
                            <InputsNumber slim label="Max length (-1 = none)" v-model="maxlength" name="markdownMaxlength" :min="-1" :max="1000000" :increment="100"/>
                            <InputsHelpersInputWrapper slim label="Default mode">
                                <template #input>
                                    <ButtonsTabs v-model="defaultMode" :tabs="[{ label: 'Visual', value: 'visual' }, { label: 'Code', value: 'code' }]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <div/>
                            <InputsCheckBox slim v-model="required" label="Required" name="markdownRequired"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="markdownReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="markdownSlim"/>
                            <InputsCheckBox slim v-model="codeOnly" label="Code only" name="markdownCodeOnly"/>
                            <InputsCheckBox slim v-model="images" label="Images" name="markdownImages"/>
                            <InputsCheckBox slim v-model="previewSide" label="Preview beside" name="markdownPreviewSide"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <InputsMarkdownEditor :key="playKey" v-model="playText" name="markdownPlayground"
                            :label="label" :description="description" :placeholder="placeholder" :height="height"
                            :maxlength="maxlength" :default-mode="defaultMode" :required="required" :readonly="readonly"
                            :slim="slim" :code-only="codeOnly" :images="images" :preview-side="previewSide"/>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- IMAGES -->
            <DocsArticleSection id="images" title="Images">
                <template #description>
                    Images come from the toolbar, a paste or a drop. They are scaled down and compressed (WebP, else JPEG)
                    until they fit <b>imageCompression</b>, then embedded in the text as data URLs, so the text needs no
                    upload server. The code view shows them as short tokens, so the long data does not get in the way.
                </template>
                <DocsCodeExample eyebrow="Example" title="imageCompression, images" description="Smaller images, or none at all.">
                    {{ imagesExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- VALIDATION -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    The editor registers with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    by its <b>name</b>, so a <b>Yup.string()</b> rule on the form checks the text.
                </template>

                <DocsCodeExample eyebrow="Example" title="Validation Example" description="Submit empty to see the error.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationSchema" class="flex flex-col gap-3" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                    <InputsMarkdownEditor v-model="validationText" name="markdownValidation" label="Description" required :height="280" slim/>
                    <ButtonsButton slim type="submit" class="self-start">Submit</ButtonsButton>
                </Form>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
