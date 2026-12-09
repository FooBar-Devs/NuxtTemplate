<script lang="ts" setup>
    import * as Yup from 'yup';

    const textAreaValueExample = ref('');
    const textAreaValue = ref('');
    const slim = ref(false);
    const maxlength = ref(400);
    const name = ref('description');
    const placeholder = ref('Text area placeholder');
    const label = ref('Text area label');
    const required = ref(true);
    const description = ref('Text area description');
    const hint = ref('Markdown is not supported.');
    const height = ref(100);
    const minheight = ref(20);
    const maxheight = ref(200);
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition  = ref('right' as ErrorPosition);
    const disabled = ref(false);
    const readonly = ref(false);
    const showCounter = ref(true);
    const outsideCounter = ref(false);
    const autoGrow = ref(false);
    const minLines = ref(0);
    const maxLines = ref(-1);
    const warnAt = ref(0.8);

    const documentedProps = [
        {
            property: 'v-model / modelValue',
            description: 'Textarea value.',
            type: ['String', 'Number'],
            default: '',
            required: false,
        },
        {
            property: 'disabled',
            description: 'Disables textarea interaction.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'readonly',
            description: '"read-only" mode (no editing).',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'required',
            description: 'Marks field as required.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'name',
            description: 'Textarea name/id (also used for form + validation). Without it a unique id is generated (and a dev warning is logged); pass one for a stable form field.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'label',
            description: 'Label text above textarea.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'description',
            description: 'Helper text under label.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'hint',
            description: 'Helper text under the input, on the same line as the error message (opposite side). Custom content: #below slot.',
            type: 'string',
            default: '',
            required: false,
        },
        { 
            property: 'placeholder',  
            description: 'Placeholder text shown when empty.',         
            type: 'string', 
            default: '',
            required: false, 
        },
        {
            property: 'errorAbsolute',
            description: 'Error message positioning mode.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'hintAbsolute',
            description: 'Hint overlays below the field (fades) instead of pushing the layout.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'messagesAbsolute',
            description: 'Hint and error both overlay below the field (same as hintAbsolute + errorAbsolute).',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'errorPosition',
            description: 'Position of error message relative to input (left or right).',
            type: 'string',
            default: 'right',
            required: false,
        },
        {
            property: 'errorStyle',
            description: 'Optional style override for error message container.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'showCounter',
            description: 'Show character counter.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'outsideCounter',
            description: 'Show character counter outside input.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'slim',
            description: 'Alternative compact style.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'height',
            description: 'Starting textarea height in px. The user can resize it vertically. Ignored when autoGrow is on.',
            type: 'number',
            default: 100,
            required: false,
        },
        {
            property: 'minheight',
            description: 'Minimum textarea height in px. 0 = one row (28px slim / 48px), so it can not be resized away.',
            type: 'number',
            default: 0,
            required: false,
        },
        {
            property: 'maxheight',
            description: 'Maximum textarea height in px, -1 = no limit.',
            type: 'number',
            default: -1,
            required: false,
        },
        {
            property: 'minLines',
            description: 'Minimum height in text lines (line height + padding). Overrides minheight when above 0.',
            type: 'number',
            default: 0,
            required: false,
        },
        {
            property: 'maxLines',
            description: 'Maximum height in text lines. Overrides maxheight when above 0; the textarea scrolls past it.',
            type: 'number',
            default: -1,
            required: false,
        },
        {
            property: 'autoGrow',
            description: 'Grows and shrinks with the content between the min and max height (minLines/maxLines or minheight/maxheight), then scrolls. Disables manual resizing.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'maxlength',
            description: 'Maximum allowed textarea length. Use -1 for no limit (also hides the counter).',
            type: 'number',
            default: 300,
            required: false,
        },
        {
            property: 'warnAt',
            description: 'Share of maxlength (0-1) after which the counter turns red and screen readers hear a near-limit message. -1 = never warn.',
            type: 'number',
            default: 0.8,
            required: false,
        },
        {
            property: 'allowedPattern',
            description: 'Regex every character must match, e.g. /[a-z]/i. Applied on typing, paste and drop; other characters are removed.',
            type: 'RegExp',
            default: 'null',
            required: false,
        },
        {
            property: 'sanitize',
            description: 'Custom transform of the typed value, runs after allowedPattern (e.g. value => value.toUpperCase()).',
            type: '(value: string) => string',
            default: 'null',
            required: false,
        },
    ];

    const documentedSlots = [
        { name: 'label', description: 'Custom content rendered after the label text.' },
        { name: 'description', description: 'Custom content rendered after the description text. Also renders the description on its own.' },
        { name: 'below', description: 'Custom hint content under the input, on the same line as the error message.' },
    ];

    const documentedMethods = [
        { method: 'update(value)', description: 'Sets the textarea value and syncs v-model and the vee-validate field state.', parameters: [{ name: 'value', type: 'string', description: 'New textarea value.', required: true, default: '' }], returns: 'void' },
        { method: 'focus()', description: 'Focuses the textarea.', parameters: [], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'allowed-characters', title: 'Allowed Characters' },
        { id: 'validation', title: 'Validation' },
        { id: 'slots', title: 'Slots' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];

    const schema = Yup.object({
        description: Yup.string().required('Description is required!'),
    });

    const onSubmit = async () => {};
    const onInvalidSubmit = async () => {};

    const basicExample =
`<InputsTextArea
    v-model="textValue"
    name="description"
    label="Description"
    description="Enter a description."
    placeholder="Write something..."
    :maxlength="400"
/>`;

    const validationExample = `<script setup lang="ts">
    import * as Yup from 'yup';
    const textAreaValue = ref('');

    const schema = Yup.object({
        description: Yup.string().required('Description is required!'),
    });

    const onSubmit = async () => {
        alert('Form submitted successfully with value: ' + textAreaValue.value);
    };

    const onInvalidSubmit = async () => {
        alert('Form has validation errors.');
    };
<\/script>
<template>
    <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
        <InputsTextArea v-model="textAreaValue" name="description" label="Description"/>

        <ButtonsButton class="mt-3" slim>
            Submit
        </ButtonsButton>
    </Form>
</template>
`;

const allowedExampleValue = ref('');
const allowedExample =
`<template>
    <InputsTextArea
        v-model="textValue"
        name="lettersOnly"
        label="Letters only"
        description="Digits and symbols are removed, also when pasted."
        placeholder="FooBar"
        :allowed-pattern="/[a-z]/i"
    />
</template>
`;

</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsTextArea">

            <template #header>
                <b>InputsTextArea</b> is the shared multiline text input component used across forms,
                dialogs, and setting surfaces. It provides a consistent and reusable interface for
                entering longer text while integrating directly with <b>v-model</b> and
                <b>vee-validate</b>. It supports configurable labels, descriptions, required fields,
                placeholders, maximum input lengths, custom heights, compact sizing, and disabled
                or read-only states. Through <b>vee-validate</b>, the component keeps its internal
                field value synchronized with the form state and automatically handles change, blur,
                and validation error feedback.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the component with <b>v-model</b> and provide a unique <b>name</b>. Add
                    <b>label</b>, <b>description</b>, and <b>placeholder</b> when the textarea needs
                    more context, then use <b>maxlength</b> and <b>height</b> to control its content
                    and layout.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template"
                    description="A typical setup combines a unique field name, a bound value, and optional presentation props.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsTextArea
                    v-model="textAreaValueExample"
                    name="description"
                    label="Description"
                    description="Enter a description."
                    placeholder="Write something..."
                    :maxlength="400"
                    :minheight="100"
                />

            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to interactively change the props of the
                    component and see how the textarea behaves.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">

                        <div class="space-y-4">
                            <div class="grid gap-2 grid-cols-2">
                                <InputsText :maxlength="100" slim label="Label" v-model="label" name="textAreaLabel"/>
                                <InputsText :maxlength="100" slim label="Description" v-model="description" name="textAreaDescription"/>
                                <InputsText :maxlength="100" slim label="Placeholder" v-model="placeholder" name="textAreaPlaceholder"/>
                                <InputsText :maxlength="100" slim label="Hint" v-model="hint" name="textareaPlaygroundHint"/>

                                <InputsNumber slim label="Max text length" v-model="maxlength" name="textAreaMaxlength" :min="-1"/>
                                <InputsNumber slim label="Height" v-model="height" name="textAreaHeight" :min="0"/>
                                <InputsNumber slim label="Min height" v-model="minheight" name="textAreaMinheight" :min="0"/>
                                <InputsNumber slim label="Max height" v-model="maxheight" name="textAreaMaxheight" :min="-1"/>

                                <InputsCheckBox slim v-model="required" label="Required" name="textAreaRequired"/>
                                <InputsCheckBox slim v-model="disabled" label="Disabled" name="textAreaDisabled"/>
                                <InputsCheckBox slim v-model="readonly" label="Readonly" name="textAreaReadonly"/>
                                <InputsCheckBox slim v-model="slim" label="Slim" name="textAreaSlim"/>
                                <InputsCheckBox slim v-model="showCounter" label="Show Counter" name="textAreaShowCounter"/>
                                <InputsCheckBox slim v-model="outsideCounter" label="Outside Counter" name="textAreaOutsideCounter"/>
                                <InputsCheckBox slim v-model="autoGrow" label="Auto Grow" name="textAreaAutoGrow"/>
                                <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="textAreaErrorAbsoluteMessages"/>
                                <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="textAreaErrorAbsolute"/>
                                <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="textAreaErrorAbsoluteHint"/>

                                <InputsNumber slim label="Min lines" v-model="minLines" name="textAreaMinLines" :min="0"/>
                                <InputsNumber slim label="Max lines" v-model="maxLines" name="textAreaMaxLines" :min="-1"/>
                                <InputsNumber slim label="Warn at" v-model="warnAt" name="textAreaWarnAt" :min="-1" :max="1" :increment="0.1" :round="2"/>
                                <InputsHelpersInputWrapper slim label="Error Position">
                                    <template #input>
                                        <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                    </template>
                                </InputsHelpersInputWrapper>
                            </div>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">

                        <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                            <InputsTextArea
                                v-model="textAreaValue"
                                :slim="slim"
                                :required="required"
                                :maxlength="maxlength"
                                :name="name"
                                :placeholder="placeholder"
                                :label="label"
                                :description="description"
                                :hint="hint"
                                :height="height"
                                :minheight="minheight"
                                :maxheight="maxheight"
                                :min-lines="minLines"
                                :max-lines="maxLines"
                                :auto-grow="autoGrow"
                                :warn-at="warnAt"
                                :errorAbsolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :errorPosition="errorPosition"
                                :show-counter="showCounter"
                                :outside-counter="outsideCounter"
                                :disabled="disabled"
                                :readonly="readonly"
                            />

                            <ButtonsButton class="mt-2" slim type="submit">
                                Submit
                            </ButtonsButton>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="allowed-characters" title="Allowed Characters">
                <template #description>
                    Use <b>allowedPattern</b> to limit which characters can be entered. Every character is tested
                    against the regex and the rest are removed. It also works for pasted and dropped text and for
                    mobile keyboards, which a keypress handler would miss. For other changes (e.g. upper-casing),
                    pass a <b>sanitize</b> function. Any other attribute or listener, such as <b>autocomplete</b>
                    or <b>@keydown</b>, is passed straight to the native textarea.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Letters Only"
                    description="Only letters can be typed or pasted.">
                    {{ allowedExample }}
                </DocsCodeExample>

                <InputsTextArea
                    v-model="allowedExampleValue"
                    name="lettersOnly"
                    label="Letters only"
                    description="Digits and symbols are removed, also when pasted."
                    placeholder="FooBar"
                    :allowed-pattern="/[a-z]/i"/>
            </DocsArticleSection>

            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    The component integrates with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank"> VeeValidate </a>
                    to provide advanced validation capabilities. You can define a validation schema using
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank"> Yup </a>
                    and bind it to the form. The component automatically handles validation errors and displays them accordingly.
                </template>

                <DocsCodeExample title="Validation Example" eyebrow="Example"
                    description="This example demonstrates how to validate an InputsTextArea field using VeeValidate and Yup.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                    <InputsTextArea v-model="textAreaValue" name="description" label="Description"/>

                    <ButtonsButton class="mt-3" slim type="submit">
                        Submit
                    </ButtonsButton>
                </Form>
            </DocsArticleSection>
            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    Use slots to render custom label and description content.
                </template>

                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>
            <DocsArticleSection id="methods" title="Methods">
                <template #description>
                    Call this method through a component ref.
                </template>

                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>



            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. All props are optional unless
                    otherwise noted. The <b>name</b> prop is required for validation to work properly.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>