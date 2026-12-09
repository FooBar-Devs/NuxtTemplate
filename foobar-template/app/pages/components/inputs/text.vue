<script lang="ts" setup>
    import * as Yup from 'yup';

    const textValueExample = ref('');
    const textValue = ref('');
    const slim = ref(false);
    const maxlength = ref(64);
    const name = ref('name');
    const placeholder = ref('Text placeholder');
    const label = ref('Text label');
    const required = ref(true);
    const description = ref('Text description');
    const hint = ref('Shown under the input.');
    const icon = ref('tabler:user');
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition  = ref('right' as ErrorPosition);
    const disabled = ref(false);
    const readonly = ref(false);
    const clearable = ref(false);
    const inputType = ref<'text' | 'password' | 'email' | 'search' | 'tel' | 'url'>('text');

    const documentedProps = [
        { 
            property: 'v-model / modelValue', 
            description: 'Input value', 
            type: ['String', 'Number'],
            default: '',
            required: false,
        },
        { 
            property: 'disabled',  
            description: 'Disables input interaction.', 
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
            description: 'Input name/id (also used for form + validation). Without it a unique id is generated (and a dev warning is logged); pass one for a stable form field.',                
            type: 'string',
            default: '',
            required: false, 
        },
        { 
            property: 'label',     
            description: 'Label text above input.',           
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
            property: 'icon',  
            description: 'Iconify icon.', 
            type: 'string',      
            default: '',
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
            property: 'maxlength',
            description: 'Max allowed input length. Use -1 for no limit.',           
            type: 'number', 
            default: 64,
            required: false,  
        },
        {
            property: 'type',
            description: 'Native input type.',
            type: "'text' | 'password' | 'email' | 'search' | 'tel' | 'url'",
            default: 'text',
            required: false,
        },
        {
            property: 'clearable',
            description: 'Shows a clear (x) button while the field has a value. Hidden when disabled or readonly.',
            type: 'boolean',
            default: false,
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
        { name: 'suffix', description: 'Content rendered at the end of the field, after the input (e.g. a unit or a button).' },
    ];

    const documentedMethods = [
        { method: 'update(value)', description: 'Sets the input value and syncs v-model and the vee-validate field state.', parameters: [{ name: 'value', type: 'string', description: 'New input value.', required: true, default: '' }], returns: 'void' },
        { method: 'focus()', description: 'Focuses the input.', parameters: [], returns: 'void' },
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
        name: Yup.string().required("Ime je obavezno!"),
    });

    const onSubmit = async () => {}
    const onInvalidSubmit = async () => {}

    const basicExample = 
`<InputsText
    v-model="textValue"
    name="'Username'"
    label="Username"
    description="Only letters and numbers are allowed."
    placeholder="FooBar"
/>`

const validationExampleTextValue = ref('');

const validationExampleShema = Yup.object({
    name: Yup.string().required('Name is required!'),
});

const validationExampleOnSubmit = async () => {
    alert('Form submitted successfully with value: ' + validationExampleTextValue.value);
};
const validationExampleOnInvalidSubmit = async () => {
    alert('Form has validation errors.');
};

const validationExample = `<script setup lang="ts">
    import * as Yup from 'yup';
    const textValue = ref('');

    const schema = Yup.object({
        name: Yup.string().required('Name is required!'),
    });

    const onSubmit = async () => {
        alert('Form submitted successfully with value: ' + textValue.value);
    };
    const onInvalidSubmit = async () => {
        alert('Form has validation errors.');
    };
<\/script>
<template>
    <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
        <InputsText v-model="textValue" name="name" label="Name"/>

        <ButtonsButton class="mt-3" slim>
            Submit
        </ButtonsButton>
    </Form>
</template>
`;

const allowedExampleValue = ref('');
const allowedExample =
`<template>
    <InputsText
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
        <DocsArticle title="InputsText">

            <template #header>
                <b>InputsText</b> is the shared text input component used across forms, dialogs, and
                setting surfaces. It provides a consistent and reusable interface for entering and
                editing text while integrating directly with <b>v-model</b> and <b>vee-validate</b>.
                It supports configurable labels, descriptions, required fields, placeholders,
                maximum input lengths, optional icons, compact sizing, a clear button, and character filtering.
                Through <b>vee-validate</b>, the component keeps its internal field value synchronized
                with the form state and automatically handles change, blur, and validation error
                feedback. It also provides dedicated disabled and read-only states, optional absolute
                error positioning, and an exposed <b>update</b> method for programmatic value changes,
                making it suitable for both standard forms and more advanced controlled input
                scenarios.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the component with <b>v-model</b> and provide a unique <b>name</b>. Add
                    <b>label</b>, <b>description</b>, <b>placeholder</b>, and <b>icon</b> when the field
                    needs more context, then use flags like <b>slim</b>, <b>readonly</b>, or
                    <b>disabled</b> to match the surrounding layout and interaction state.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="A typical setup combines a unique field name, a bound value, and optional presentation props.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsText
                    v-model="textValueExample"
                    name="'Username'"
                    label="Username"
                    description="Only letters and numbers are allowed."
                    placeholder="FooBar"
                />
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to interactively change the props of the component and see how it behaves. 
                    You can also test validation by submitting the form.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText :maxlength="100" slim label="Label" v-model="label" name="label"/>
                            <InputsText :maxlength="100" slim label="Description" v-model="description" name="description"/>
                            <InputsText :maxlength="100" slim label="Placeholder" v-model="placeholder" name="placeholder"/>
                            <InputsText :maxlength="100" slim label="Hint" v-model="hint" name="textPlaygroundHint"/>
                            <InputsText :maxlength="100" slim label="Icon" v-model="icon" name="icon"/>
                            
                            <InputsNumber slim label="Maxlength" v-model="maxlength" name="maxlength" :min="-1"/>
                            <InputsDropdown slim label="Type" v-model="inputType" name="inputType" :show-items-amount="-1"
                                :list="['text', 'password', 'email', 'search', 'tel', 'url']"/>

                            <InputsCheckBox slim v-model="required" label="Required" name="required" inline-align/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="disabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="readonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="slim"/>
                            <InputsCheckBox slim v-model="clearable" label="Clearable" name="clearable"/>
                            <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="errorAbsolute" />
                            <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="errorAbsoluteHint"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="errorAbsoluteMessages" inline-align/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                            <InputsText
                                v-model="textValue"
                                :slim="slim"
                                :required="required"
                                :maxlength="maxlength"
                                :name="name"
                                :placeholder="placeholder"
                                :label="label"
                                :description="description"
                                :hint="hint"
                                :icon="icon"
                                :errorAbsolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :errorPosition="errorPosition"
                                :disabled="disabled"
                                :readonly="readonly"
                                :clearable="clearable"
                                :type="inputType"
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
                    or <b>@keydown</b>, is passed straight to the native input.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Letters Only"
                    description="Only letters can be typed or pasted.">
                    {{ allowedExample }}
                </DocsCodeExample>

                <InputsText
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
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a> 
                    to provide advanced validation capabilities. You can define a validation schema using 
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank">Yup</a> and bind it to the form.
                    The component will automatically handle validation errors and display them accordingly.                    
                </template>

                <DocsCodeExample title="Validation Example" eyebrow="Example"
                description="This example demonstrates how to set up validation for the InputsText component using VeeValidate and Yup. The form will display error messages when the input is invalid.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationExampleShema" @submit="validationExampleOnSubmit" @invalid-submit="validationExampleOnInvalidSubmit">
                    <InputsText v-model="validationExampleTextValue" name="name" label="Name"/>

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