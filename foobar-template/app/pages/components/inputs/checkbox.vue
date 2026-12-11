<script lang="ts" setup>
    import * as Yup from 'yup';

    const checkedBasic = ref(false);
    const checkedExample = ref(false);
    const required = ref(false);
    const slim = ref(false);
    const inlineAlign = ref(false);
    const fitHeight = ref(false);
    const disabled = ref(false);
    const readonly = ref(false);
    const label = ref('Enable option');
    const description = ref('Use this option to enable the feature.');
    const hint = ref('You can turn this off anytime.');
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition = ref<ErrorPosition>('right');
    const before = ref("");
    const toggle = ref(false);
    const indeterminate = ref(false);

    // switch & indeterminate example
    const notifications = ref(true);
    const options = ref({ email: true, sms: false, push: false });
    const allOptions = computed(() => Object.values(options.value).every(Boolean));
    const someOptions = computed(() => !allOptions.value && Object.values(options.value).some(Boolean));
    const optionLabels = { email: 'E-mail', sms: 'SMS', push: 'Push' } as const;
    const optionsStatus = computed(() =>
        allOptions.value ? { icon: 'tabler:checks', text: 'All channels selected' }
        : someOptions.value ? { icon: 'tabler:minus', text: 'Some channels selected' }
        : { icon: 'tabler:x', text: 'No channels selected' }
    );
    const setAllOptions = (value: boolean) => { for (const key in options.value) options.value[key as keyof typeof options.value] = value; };

    const switchExample =
`<script setup lang="ts">
    const notifications = ref(true);
    const options = ref({ email: true, sms: false, push: false });

    const all = computed(() => Object.values(options.value).every(Boolean));
    const some = computed(() => !all.value && Object.values(options.value).some(Boolean));
    const setAll = (value: boolean) => { for (const key in options.value) options.value[key] = value; };
<\/script>

<template>
    <InputsCheckBox v-model="notifications" name="notifications" label="Notifications" toggle/>

    <InputsCheckBox :model-value="all" :indeterminate="some" name="allChannels" label="All channels"
        @update:model-value="setAll"/>
    <InputsCheckBox v-model="options.email" name="email" label="E-mail"/>
    <InputsCheckBox v-model="options.sms" name="sms" label="SMS"/>
    <InputsCheckBox v-model="options.push" name="push" label="Push"/>
</template>
`;

    // group example
    const fruits = ref<string[]>(['apple']);
    const fruitOptions = [
        { value: 'apple', label: 'Apple', icon: 'tabler:apple' },
        { value: 'banana', label: 'Banana', icon: 'tabler:lemon' },
        { value: 'cherry', label: 'Cherry', icon: 'tabler:cherry' },
    ];
    const groupExample =
`<script setup lang="ts">
    const fruits = ref<string[]>(['apple']);
<\/script>

<template>
    <InputsCheckBox v-model="fruits" name="fruits" value="apple" label="Apple"/>
    <InputsCheckBox v-model="fruits" name="fruits" value="banana" label="Banana"/>
    <InputsCheckBox v-model="fruits" name="fruits" value="cherry" label="Cherry"/>
</template>
`;
    const after = ref("");

    const documentedProps = [
        {
            property: 'v-model / modelValue',
            description: 'Checked state synchronized with the parent component. An array of values in group mode (when value is set).',
            type: 'boolean | array',
            default: false,
            required: false,
        },
        {
            property: 'disabled',
            description: 'Disables checkbox interaction.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'readonly',
            description: 'Keeps the checkbox focusable and readable (aria-readonly) but blocks toggling. Unlike disabled, it stays in the tab order.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'required',
            description: 'Shows the required marker next to the checkbox label.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'name',
            description: 'Input name and id used for form registration and validation. Without it a unique id is generated (and a dev warning is logged); pass one for a stable form field.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'label',
            description: 'Checkbox label text.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'description',
            description: 'Optional helper text displayed alongside the label.',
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
            property: 'errorAbsolute',
            description: 'Controls the positioning mode of the validation error.',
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
            description: 'Position of the error message relative to the checkbox (left or right).',
            type: '"left" | "right"',
            default: '"left"',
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
            property: 'slim',
            description: 'Uses the compact checkbox sizing and spacing.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'value',
            description: 'Group mode: the value this checkbox adds to or removes from the v-model array. Checkboxes of one group share the same v-model (and name).',
            type: 'string | number | boolean | object',
            default: 'undefined',
            required: false,
        },
        {
            property: 'indeterminate',
            description: 'Shows the "some selected" state (dash icon), e.g. for a select-all checkbox. Clicking clears it in the browser, so keep it computed from your data.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'toggle',
            description: 'Shows a toggle switch (role="switch") instead of a checkbox. Same props and behavior.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'inlineAlign',
            description: 'Lines the checkbox up with labelled inputs in the same row: an invisible label line plus an input-height box (48px, 28px slim) with the checkbox centered, aligned from the top, so hints or errors under the neighbouring inputs do not shift it. Use the same slim value as the neighbours.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'fitHeight',
            description: 'With a description, the row grows to fit the label and the description, so the checkbox takes its full height. By default the text is pulled out of the row (-my-1), so a checkbox with a description keeps the same row height as one without and the description can overlap what is next to it.',
            type: 'boolean',
            default: false,
            required: false,
        },
    ];

    const documentedSlots = [
        { name: 'below', description: 'Custom hint content under the checkbox, on the same line as the error message.' },
        {
            name: 'before',
            description: 'Custom content displayed before the checkbox label and description.',
        },
        {
            name: 'after',
            description: 'Custom content displayed after the checkbox label and description.',
        },
        { name: 'label', description: 'Custom content rendered after the label text.' },
        { name: 'description', description: 'Custom content rendered after the description text. Only shown when description is set.' },
    ];

    const documentedMethods = [
        { method: 'update(value)', description: 'Sets the checked state and syncs v-model and the vee-validate field state. In group mode it adds or removes value from the array.', parameters: [{ name: 'value', type: 'boolean', description: 'New checked state.', required: true, default: '' }], returns: 'void' },
        { method: 'focus()', description: 'Focuses the checkbox.', parameters: [], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'switch-indeterminate', title: 'Switch & Indeterminate' },
        { id: 'group', title: 'Checkbox Group' },
        { id: 'validation', title: 'Validation' },
        { id: 'slots', title: 'Slots' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];    

    const basicExample =
`<InputsCheckBox
    v-model="checked"
    name="checkbox"
    label="Enable option"
    description="Use this option to enable the feature."
/>`;

    const validationExample =
`<script setup lang="ts">
    import * as Yup from 'yup';

    const checked = ref(false);

    const schema = Yup.object({
        checked: Yup.boolean()
            .oneOf([true], 'This option must be enabled.'),
    });

    const onSubmit = () => {
        alert('Form submitted successfully.');
    };

    const onInvalidSubmit = () => {
        alert('Form has validation errors.');
    };
<\/script>

<template>
    <Form
        :validation-schema="schema"
        @submit="onSubmit"
        @invalid-submit="onInvalidSubmit">

        <InputsCheckBox
            v-model="checked"
            name="checked"
            label="Accept terms"
        />

        <ButtonsButton class="mt-3" slim type="submit">
            Submit
        </ButtonsButton>
    </Form>
</template>`;

        const customContentCheckboxValue = ref(false);

    const customContentCheckboxExample =
`<InputsCheckBox v-model="checkedValue" 
    name="notificationCheckbox" label="Turn on notifications">

    <template #before>
        <Icon name="tabler:info-circle" class="text-xl -mx-1"/>
    </template>

    <template #after>
        <span class="text-xs opacity-75 absolute left-10 top-6.5 whitespace-nowrap">
            Enable notifications to receive updates and alerts.
        </span>
    </template>

</InputsCheckBox>`;

    const validationSchema = Yup.object({
        checkboxPreview: Yup.boolean()
            .oneOf([true], 'This option must be enabled.'),
    });
    
    const onSubmit = async () => {}
    const onInvalidSubmit = async () => {}

    const validationExampleShema = Yup.object({
        checked: Yup.boolean()
            .oneOf([true], 'This option must be enabled.'),
    });

    const validationExampleCheckboxValue = ref(false);

    const validationExampleOnSubmit = async () => {
        alert('Form submitted successfully with value: ' + validationExampleCheckboxValue.value);
    };
    const validationExampleOnInvalidSubmit = async () => {
        alert('Form has validation errors.');
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsCheckBox">

            <template #header>
                <b>InputsCheckBox</b> is the shared boolean input component used across forms,
                dialogs, and settings. It supports <b>v-model</b>, <b>vee-validate</b>, optional
                titles and descriptions, required indicators, compact sizing, hidden labels,
                disabled and read-only states, and before/after slots.
            </template>

            <!-- Basic usage section -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the checkbox with <b>v-model</b> and provide a unique <b>name</b> and
                    <b>label</b>. Add <b>title</b> and <b>description</b> when additional context
                    is needed, then use <b>required</b>, <b>slim</b>, or <b>hideLabel</b> as needed.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A typical checkbox with a bound boolean value and optional field text.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsCheckBox v-model="checkedBasic" name="checkboxBasic" title="Preference" label="Enable option" description="Use this option to enable the feature."/>
            </DocsArticleSection>

            <!-- Live example section -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the checkbox properties below to preview the component interactively.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText :maxlength="60" slim label="Label" v-model="label" name="checkboxLabel"/>
                            <InputsText :maxlength="120" slim label="Description" v-model="description" name="checkboxDescription"/>
                            <InputsText :maxlength="120" slim label="Hint" v-model="hint" name="checkboxPlaygroundHint" class="col-span-2"/>
                            <InputsText :maxlength="60" slim label="Before Slot" v-model="before" name="checkboxBefore"/>
                            <InputsText :maxlength="60" slim label="After Slot" v-model="after" name="checkboxAfter"/>

                            <InputsCheckBox slim v-model="required" label="Required" name="checkboxRequired"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="checkboxDisabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="checkboxReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="checkboxSlim"/>
                            <InputsCheckBox slim v-model="inlineAlign" label="Inline Align" name="checkboxInlineAlign"/>
                            <InputsCheckBox slim v-model="fitHeight" label="Fit Height" name="checkboxFitHeight"/>
                            <InputsCheckBox slim v-model="toggle" label="Toggle" name="checkboxSwitch"/>
                            <InputsCheckBox slim v-model="indeterminate" label="Indeterminate" name="checkboxIndeterminate"/>
                            <InputsCheckBox v-model="messagesAbsolute" slim label="Messages Absolute" name="errorAbsoluteMessages"/>
                            <InputsCheckBox v-model="errorAbsolute" slim label="Error Absolute" name="errorAbsolute"/>
                            <InputsCheckBox v-model="hintAbsolute" slim label="Hint Absolute" name="errorAbsoluteHint"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="validationSchema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                            <div class="relative grid grid-cols-2 gap-2 mb-4">                                
                                <InputsText name="checkboxInlineTestText" label="Inline Align Test" :slim="slim"/>
                                <InputsCheckBox
                                    name="checkboxInlineTest"
                                    label="Inline Align test"
                                    :slim="slim"
                                    :inline-align="inlineAlign">
                                </InputsCheckBox>
                            </div>
                            <div class="relative grid grid-cols-2 gap-2 mb-4">                                
                                <InputsText name="checkboxInlineTestText" label="Inline Align Test" 
                                    hint="Inline align hint" :slim="slim"/>
                                <InputsCheckBox
                                    name="checkboxInlineTest"
                                    label="Inline Align test"
                                    :slim="slim"
                                    :inline-align="inlineAlign">
                                </InputsCheckBox>
                            </div>
                            <InputsCheckBox
                                v-model="checkedExample"
                                name="checkboxPreview"
                                :label="label"
                                :description="description"
                                :hint="hint"
                                :required="required"
                                :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :error-position="errorPosition"
                                :slim="slim"
                                :disabled="disabled"
                                :readonly="readonly"
                                :toggle="toggle"
                                :fit-height="fitHeight"
                                :indeterminate="indeterminate">

                                <template #before>
                                    <span class="text-xs opacity-75" v-if="before !== ''">{{ before }}</span>
                                </template>

                                <template #after>
                                    <span class="text-xs opacity-75" v-if="after !== ''">{{ after }}</span>
                                </template>
                            </InputsCheckBox>

                            <InputsCheckBox toggle
                                name="tooglePreview"
                                label="Togle example"
                                :slim="slim"
                                :disabled="disabled"
                                :readonly="readonly"                                
                                :indeterminate="indeterminate"
                                class="mt-4">

                                <template #before>
                                    <span class="text-xs opacity-75" v-if="before !== ''">{{ before }}</span>
                                </template>

                                <template #after>
                                    <span class="text-xs opacity-75" v-if="after !== ''">{{ after }}</span>
                                </template>
                            </InputsCheckBox>

                            <ButtonsButton class="mt-4" slim type="submit">
                                Submit
                            </ButtonsButton>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- Switch & indeterminate section -->
            <DocsArticleSection id="switch-indeterminate" title="Switch & Indeterminate">
                <template #description>
                    Set <b>toggle</b> for on/off settings; it renders a switch with <b>role="switch"</b> and the
                    same props. <b>indeterminate</b> shows the "some selected" state, typically on a select-all
                    checkbox whose state is computed from the others.
                </template>

                <DocsCodeExample title="Switch & Select All" eyebrow="Example" description="A switch, and a select-all checkbox that is indeterminate while only some channels are on.">
                    {{ switchExample }}
                </DocsCodeExample>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4 items-start">
                    <div class="flex flex-col h-full gap-3 p-3 rounded-md text-xs input-bg input-ring">
                        <InputsCheckBox v-model="notifications" name="exampleNotifications" label="Notifications" toggle/>

                        <InputsCheckBox :model-value="allOptions" :indeterminate="someOptions" name="exampleAllChannels" label="All channels"
                            @update:model-value="(value) => setAllOptions(!!value)"/>
                        <div class="flex flex-col gap-2 pl-6">
                            <InputsCheckBox v-model="options.email" name="exampleEmail" label="E-mail"/>
                            <InputsCheckBox v-model="options.sms" name="exampleSms" label="SMS"/>
                            <InputsCheckBox v-model="options.push" name="examplePush" label="Push"/>
                        </div>

                    </div>

                    <!-- LIVE STATE -->
                    <div class="flex flex-col gap-3 p-3 rounded-md text-xs input-bg input-ring">
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-bold opacity-75 uppercase tracking-wide text-2xs">State</span>
                            <span class="flex items-center gap-1 px-2 py-0.5 rounded-full transition-300"
                                :class="notifications
                                    ? 'bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark'
                                    : 'bg-UI-text-dark/10 dark:bg-UI-text-light/10'">
                                <Icon :name="notifications ? 'tabler:bell' : 'tabler:bell-off'"/>
                                Notifications {{ notifications ? 'on' : 'off' }}
                            </span>
                        </div>

                        <div class="flex items-center gap-1.5 font-bold">
                            <Icon :name="optionsStatus.icon" class="text-base"/>
                            {{ optionsStatus.text }}
                        </div>

                        <div class="flex flex-wrap gap-1.5">
                            <span v-for="(enabled, key) in options" :key="key"
                                class="flex items-center gap-1 px-2 py-0.5 rounded-full transition-300"
                                :class="enabled
                                    ? 'bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark'
                                    : 'bg-UI-text-dark/10 dark:bg-UI-text-light/10 opacity-60'">
                                <Icon :name="enabled ? 'tabler:check' : 'tabler:x'"/>
                                {{ optionLabels[key] }}
                            </span>
                        </div>

                        <pre class="font-mono text-2xs opacity-60 whitespace-pre-wrap">{{ JSON.stringify(options, null, 2) }}</pre>
                    </div>
                </div>
            </DocsArticleSection>

            <!-- Group section -->
            <DocsArticleSection id="group" title="Checkbox Group">
                <template #description>
                    Set <b>value</b> on each checkbox and bind them all to the same array with <b>v-model</b> (and the
                    same <b>name</b>). Checking one adds its value to the array, unchecking removes it. Each checkbox
                    still gets its own element id, so labels stay correct.
                </template>

                <DocsCodeExample title="Group Example" eyebrow="Example" description="Three checkboxes sharing one array.">
                    {{ groupExample }}
                </DocsCodeExample>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4 items-start">
                    <div class="flex flex-col h-full gap-3 p-3 rounded-md text-xs input-bg input-ring">
                        <InputsCheckBox v-for="fruit in fruitOptions" :key="fruit.value"
                            v-model="fruits" name="exampleFruits" :value="fruit.value" :label="fruit.label"/>
                    </div>

                    <!-- LIVE STATE -->
                    <div class="flex flex-col gap-3 p-3 rounded-md text-xs input-bg input-ring">
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-bold opacity-75 uppercase tracking-wide text-2xs">State</span>
                            <span class="px-2 py-0.5 rounded-full bg-UI-text-dark/10 dark:bg-UI-text-light/10">
                                {{ fruits.length }} / {{ fruitOptions.length }} selected
                            </span>
                        </div>

                        <div class="flex flex-wrap gap-1.5">
                            <span v-for="fruit in fruitOptions" :key="fruit.value"
                                class="flex items-center gap-1 px-2 py-0.5 rounded-full transition-300"
                                :class="fruits.includes(fruit.value)
                                    ? 'bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark'
                                    : 'bg-UI-text-dark/10 dark:bg-UI-text-light/10 opacity-60'">
                                <Icon :name="fruit.icon"/>
                                {{ fruit.label }}
                            </span>
                        </div>

                        <pre class="font-mono text-2xs opacity-60 whitespace-pre-wrap">fruits = {{ JSON.stringify(fruits) }}</pre>
                    </div>
                </div>
            </DocsArticleSection>

            <!-- Validation section -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    The checkbox integrates with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    and
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank">Yup</a>
                    for validating boolean form values.
                </template>

                <DocsCodeExample title="Validation Example" eyebrow="Example" description="Require the checkbox to be enabled before the form can be submitted.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationExampleShema" @submit="validationExampleOnSubmit" @invalid-submit="validationExampleOnInvalidSubmit">
                    <InputsCheckBox
                        v-model="validationExampleCheckboxValue"
                        name="checked"
                        title="Terms and Conditions"
                        label="Accept terms"/>

                    <ButtonsButton class="mt-3" slim type="submit">
                        Submit
                    </ButtonsButton>
                </Form>
            </DocsArticleSection>


            <!-- Slots section -->
            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    The checkbox supports <b>before</b> and <b>after</b> slots for adding custom content
                    before or after the label and description.
                </template>

                <DocsCodeExample title="Custom Content Example" eyebrow="Example" description="Add custom content before and after the checkbox label and description.">
                    {{ customContentCheckboxExample }}
                </DocsCodeExample>

                <InputsCheckBox v-model="customContentCheckboxValue" 
                    name="checkboxCustomContent" label="Turn on notifications">

                    <template #before>
                        <Icon name="tabler:info-circle" class="text-xl -mx-1"/>
                    </template>

                    <template #after>
                        <span class="text-xs opacity-75 whitespace-nowrap mt-0.5">
                            | Enable notifications to receive updates and alerts.
                        </span>
                    </template>

                </InputsCheckBox>

                <DocsSlotsTable :rows="documentedSlots" class="mt-6"/>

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
                    The following props are available on the component. The <b>name</b> and
                    <b>label</b> props are required.
                </template>

                <DocsPropsTable :rows="documentedProps" class="mt-6"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>