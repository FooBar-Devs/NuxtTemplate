<script setup lang="ts">
    import * as Yup from 'yup';

    const exampleValue = ref(50);
    const value = ref(36);
    const min = ref(0);
    const max = ref(100);
    const increment = ref(1);
    const round = ref(0);
    const slim = ref(false);
    const sideArrows = ref(false);
    const label = ref('Quantity');
    const description = ref('Focus, then scroll the wheel or hold an arrow');
    const hint = ref('Shift = finer, Alt = bigger step.');
    const placeholder = ref('Enter a number');
    const icon = ref('tabler:math');
    const required = ref(false);
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition  = ref('right' as ErrorPosition);
    const disabled = ref(false);
    const readonly = ref(false);
    const preventNull = ref(false);

    const schema = Yup.object({
        docsNumberValue: Yup.number().required('Value is required').typeError('Value must be a number')
            .test('is-perfect-square', 'Value must have an integer square root', (value) => {
                if (value === undefined || value === null) return true;
                const rounded = Math.round(value);
                return Number.isInteger(rounded) && Number.isInteger(Math.sqrt(rounded));
            }),
    });

    const onSubmit = async () => {};
    const onInvalidSubmit = async () => {};

    const documentedProps = [
        {
            property: 'v-model / modelValue',
            description: 'Numeric value synchronized with the parent component.',
            type: ['number', 'null'],
            default: 0,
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
            description: 'Read-only mode with no editing.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'required',
            description: 'Marks the field as required.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'name',
            description: 'Input name/id used for form registration and validation. Without it a unique id is generated (and a dev warning is logged); pass one for a stable form field.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'label',
            description: 'Label displayed above the input.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'description',
            description: 'Helper text displayed under the label.',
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
            description: 'Placeholder text shown when empty (null).',         
            type: 'string', 
            default: '',
            required: false, 
        },
        {
            property: 'errorAbsolute',
            description: 'Changes the validation error message positioning.',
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
            description: 'Position of the error message relative to the input (left or right).',
            type: '"left" | "right"',
            default: '"right"',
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
            description: 'Optional Iconify icon displayed inside the input.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'slim',
            description: 'Enables the compact input style.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'sideArrows',
            description: 'Alternative look: decrease arrow on the left, increase arrow on the right, number centered between them (still inside the input).',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'min',
            description: 'Minimum allowed value.',
            type: 'number',
            default: null,
            required: false,
        },
        {
            property: 'max',
            description: 'Maximum allowed value.',
            type: 'number',
            default: null,
            required: false,
        },
        {
            property: 'increment',
            description: 'Step size used by the wheel (while focused), arrow keys and arrow buttons.',
            type: 'number',
            default: 1,
            required: false,
        },
        {
            property: 'shiftIncrement',
            description: 'Finer step used while Shift is held. Defaults to increment / 10 (never smaller than what round keeps).',
            type: 'number | null',
            default: null,
            required: false,
        },
        {
            property: 'altIncrement',
            description: 'Bigger step used while Alt is held and for PageUp/PageDown. Defaults to increment * 10.',
            type: 'number | null',
            default: null,
            required: false,
        },
        {
            property: 'round',
            description: 'Number of decimal places values are rounded to. -1 disables rounding (floating point noise from steps is still removed).',
            type: 'number',
            default: 2,
            required: false,
        },
        {
            property: 'maxDecimals',
            description: 'Maximum number of decimals that can be typed or kept; extra decimals are cut off, not rounded. -1 = unlimited.',
            type: 'number',
            default: -1,
            required: false,
        },
        {
            property: 'preventNull',
            description: 'Prevents the input from being empty (null). Becomes 0 instead.',
            type: 'boolean',
            default: true,
            required: false,
        },
    ];

    const basicExample =
`<InputsNumber
    v-model="quantity"
    name="quantity"
    label="Quantity"
    :min="0"
    :max="100"
    :increment="1"
/>`;

    const validationExampleValue = ref(4);

    const validationExampleSchema = Yup.object({
        number: Yup.number()
            .min(1, 'Value must be at least 1.')
            .required('Value is required.'),
    });

    const validationExampleOnSubmit = async () => {
        alert('Form submitted successfully with value: ' + validationExampleValue.value);
    };

    const validationExampleOnInvalidSubmit = async () => {
        alert('Form has validation errors.');
    };

    const validationExample =
`<script setup lang="ts">
    import * as Yup from 'yup';

    const numberValue = ref(4);

    const schema = Yup.object({
        number: Yup.number()
            .min(1, 'Value must be at least 1.')
            .required('Value is required.'),
    });

    const onSubmit = async () => {
        alert('Form submitted successfully.');
    };

    const onInvalidSubmit = async () => {
        alert('Form has validation errors.');
    };
<\/script>
<template>
    <Form
        :validation-schema="schema"
        @submit="onSubmit"
        @invalid-submit="onInvalidSubmit"
    >
        <InputsNumber
            v-model="numberValue"
            name="number"
            label="Number"
            :min="1"
            :max="100"
        />

        <ButtonsButton class="mt-3" slim type="submit">
            Submit
        </ButtonsButton>
    </Form>
</template>
`;

    const documentedEvents = [
        { method: 'watch', description: 'Emitted once per value change (own or from the parent), not on mount unless min/max/round changed the initial value.', parameters: [{ name: 'value', type: 'number | null', description: 'New value.', required: true, default: '' }], returns: 'void' },
    ];

    const documentedSlots = [
        { name: 'label', description: 'Custom content rendered after the label text.' },
        { name: 'description', description: 'Custom content rendered after the description text. Also renders the description on its own.' },
        { name: 'below', description: 'Custom hint content under the input, on the same line as the error message.' },
    ];

    const documentedMethods = [
        { method: 'focus()', description: 'Focuses the input.', parameters: [], returns: 'void' },
        { method: 'update(value)', description: 'Sets the value, rounds it to the round prop, clamps it to min/max, and emits v-model and watch. Pass null to clear the input.', parameters: [{ name: 'value', type: 'number | null', description: 'New value, or null to clear.', required: true, default: '' }], returns: 'void' },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'validation', title: 'Validation' },
        { id: 'events', title: 'Events' },
        { id: 'slots', title: 'Slots' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsNumber">

            <template #header>
                <b>InputsNumber</b> is the shared numeric input component used for quantities,
                bounded values, and other numeric form fields. It supports <b>v-model</b>,
                <b>vee-validate</b>, minimum and maximum values, configurable increments,
                decimal rounding (or none), a decimal limit, hold-to-increment arrow buttons (mouse and touch),
                finer steps with <b>Shift</b> and bigger steps with <b>Alt</b>, optional icons, compact sizing, and disabled
                or read-only states. The mouse wheel only changes the value while the field is focused, so scrolling the
                page past it is safe. Keys: <b>⇑/⇓</b> step, <b>PageUp/PageDown</b> big step, <b>Home/End</b> jump to
                min/max. Decimals can be typed with a dot or a comma (<b>1,5</b> becomes <b>1.5</b>); the typed
                text is kept while writing and tidied up when the field loses focus or on <b>Enter</b>.
            </template>

            <!-- Basic usage section -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the component with <b>v-model</b> and provide a unique <b>name</b>.
                    Use <b>min</b>, <b>max</b>, <b>increment</b>, and <b>round</b> to control
                    how the numeric value behaves.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A typical numeric field with bounds and a configurable increment.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsNumber 
                    v-model="exampleValue" 
                    name="basicNumber" 
                    label="Quantity" 
                    description="Select a value between 0 and 100." 
                    :min="0" 
                    :max="100" 
                    :increment="1"
                />
            </DocsArticleSection>

            <!-- Live example section -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Use the controls to interactively change the numeric input's configuration
                    and test its bounds, rounding, interaction states, and compact styling.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsNumber slim label="Min" v-model="min" name="numberMin"/>
                            <InputsNumber slim label="Max" v-model="max" name="numberMax"/>
                            <InputsNumber slim label="Increment" v-model="increment" name="numberIncrement" :min="0"/>
                            <InputsNumber slim label="Round" v-model="round" name="numberRound" :min="-1" :round="0"/>
                            
                            <InputsText slim label="Label" v-model="label" name="numberLabel"/>
                            <InputsText slim label="Description" v-model="description" name="numberDescription"/>
                            <InputsText slim label="Hint" v-model="hint" name="numberPlaygroundHint"/>
                            <InputsText slim label="Placeholder" v-model="placeholder" name="numberPlaceholder"/>
                            <InputsText slim label="Icon" v-model="icon" name="numberIcon" class="col-span-2"/>
                            
                            <InputsCheckBox slim v-model="required" label="Required" name="numberRequired"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="numberDisabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="numberReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="numberSlim"/>
                            <InputsCheckBox slim v-model="sideArrows" label="Side Arrows" name="numberSideArrows"/>
                            <InputsCheckBox slim v-model="preventNull" label="Prevent Null" name="numberPreventNull"/>
                            <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="numberErrorAbsolute"/>
                            <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="numberErrorAbsoluteHint"/>
                            
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="numberErrorAbsoluteMessages" inlineAlign/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                            <InputsNumber 
                                v-model="value" 
                                :slim="slim"
                                :side-arrows="sideArrows" 
                                :required="required" 
                                name="docsNumberValue" 
                                :label="label" 
                                :description="description"
                                :hint="hint" 
                                :placeholder="placeholder" 
                                :icon="icon" 
                                :min="min" 
                                :max="max" 
                                :increment="increment" 
                                :round="round" 
                                :errorAbsolute="errorAbsolute" 
                                :hint-absolute="hintAbsolute" 
                                :messages-absolute="messagesAbsolute" 
                                :error-position="errorPosition"
                                :disabled="disabled" 
                                :readonly="readonly"
                                :preventNull="preventNull"
                            />
                            <ButtonsButton slim class="mt-2" type="submit">Submit</ButtonsButton>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- Validation section -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    The component integrates with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    and can be validated with
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank">Yup</a>.
                    Validation errors are automatically displayed by the component.
                </template>

                <DocsCodeExample title="Validation Example" eyebrow="Example" description="This example validates that the numeric value is at least 1.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationExampleSchema" @submit="validationExampleOnSubmit" @invalid-submit="validationExampleOnInvalidSubmit">
                    <InputsNumber v-model="validationExampleValue" name="number" label="Number" :min="1" :max="100"/>
                    <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
                </Form>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>
                    Besides <b>v-model</b>, the component emits <b>watch</b> on every value change.
                </template>

                <DocsMethodsTable :rows="documentedEvents"/>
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

            <!-- Props section -->
            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. The <b>name</b> prop
                    is required for form registration and validation.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>