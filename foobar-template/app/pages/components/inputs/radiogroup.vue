<script lang="ts" setup>
    import * as Yup from 'yup';

    // #region EXAMPLES

        const plans: RadioOption[] = [
            { value: 'free', label: 'Free', description: 'For trying things out.' },
            { value: 'pro', label: 'Pro', description: 'For individuals and small teams.' },
            { value: 'team', label: 'Team', description: 'Shared themes and settings.' },
        ];
        const basicValue = ref<RadioValue | null>('pro');

        // looks
        const sizeValue = ref<RadioValue | null>('M');
        const formatValue = ref<RadioValue | null>('json');
        const formats: RadioOption[] = [
            { value: 'json', label: 'JSON', description: 'The whole theme, to import again', icon: 'tabler:braces' },
            { value: 'css', label: 'CSS', description: 'Colour variables for a stylesheet', icon: 'tabler:file-type-css' },
            { value: 'scss', label: 'SCSS', description: 'Variables for a Sass project', icon: 'tabler:file-code', disabled: true },
        ];

        // custom option content
        const themeValue = ref<RadioValue | null>('dark');
        const themeOptions: RadioOption[] = [
            { value: 'light', label: 'Light', icon: 'tabler:sun' },
            { value: 'dark', label: 'Dark', icon: 'tabler:moon' },
            { value: 'system', label: 'System', icon: 'tabler:device-desktop' },
        ];

        // validation
        const validationValue = ref<RadioValue | null>(null);
        const validationSchema = Yup.object({
            deliveryPreview: Yup.string().nullable().required('Choose a delivery option.'),
        });
        const onSubmit = () => pushPopup({ type: 'success', message: `Form submitted with [${validationValue.value}]` });
        const onInvalidSubmit = () => pushPopup({ type: 'error', message: 'Form has validation errors.' });

    // #endregion

    // #region PLAYGROUND

        const playValue = ref<RadioValue | null>('pro');
        const label = ref('Plan');
        const description = ref('You can change it later.');
        const hint = ref('Billed monthly.');
        const required = ref(false);
        const disabled = ref(false);
        const readonly = ref(false);
        const slim = ref(false);
        const inline = ref(false);
        const cards = ref(false);
        const errorAbsolute = ref(false);
        const hintAbsolute = ref(false);
        const messagesAbsolute = ref(false);
        const errorPosition = ref<ErrorPosition>('right');
        const playSchema = Yup.object({
            radioPlayground: Yup.string().nullable().required('Choose a plan.'),
        });

    // #endregion

    // #region CODE

        const basicExample =
`<script setup lang="ts">
    const plan = ref<RadioValue | null>('pro');
    const plans: RadioOption[] = [
        { value: 'free', label: 'Free', description: 'For trying things out.' },
        { value: 'pro', label: 'Pro', description: 'For individuals and small teams.' },
        { value: 'team', label: 'Team', description: 'Shared themes and settings.' },
    ];
<\/script>

<template>
    <InputsRadioGroup v-model="plan" name="plan" label="Plan" :options="plans"/>
</template>`;

        const looksExample =
`<!-- plain values, in a row -->
<InputsRadioGroup v-model="size" name="size" label="Size" :options="['S', 'M', 'L', 'XL']" inline slim/>

<!-- cards with icons and descriptions; an option can be disabled -->
<InputsRadioGroup v-model="format" name="format" label="Format" cards :options="[
    { value: 'json', label: 'JSON', description: 'The whole theme, to import again', icon: 'tabler:braces' },
    { value: 'css', label: 'CSS', description: 'Colour variables for a stylesheet', icon: 'tabler:file-type-css' },
    { value: 'scss', label: 'SCSS', description: 'Variables for a Sass project', icon: 'tabler:file-code', disabled: true },
]"/>`;

        const slotExample =
`<InputsRadioGroup v-model="theme" name="theme" label="Mode" :options="themeOptions" inline cards>
    <template #option="{ option, checked }">
        <Icon :name="option.icon" class="text-xl"/>
        <span class="text-sm" :class="{ 'font-bold' : checked }">{{ option.label }}</span>
    </template>
</InputsRadioGroup>`;

        const validationExample =
`<script setup lang="ts">
    import * as Yup from 'yup';

    const delivery = ref<RadioValue | null>(null);
    const schema = Yup.object({
        delivery: Yup.string().nullable().required('Choose a delivery option.'),
    });
<\/script>

<template>
    <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
        <InputsRadioGroup v-model="delivery" name="delivery" label="Delivery" required
            :options="['Standard', 'Express', 'Pickup']"/>
        <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
    </Form>
</template>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model / modelValue', description: 'The selected option\'s value; null when nothing is selected. Values are compared by content, so objects work too.', type: 'string | number | boolean | object | null', default: 'null', required: false },
            { property: 'options', description: 'The options, in order: RadioOption objects ({ value, label, description?, icon?, disabled? }) or plain strings / numbers, which are their own label.', type: '(RadioOption | string | number)[]', default: '[]', required: false },
            { property: 'name', description: 'Group name and id used for the native radios, form registration and validation. Without it a unique id is generated (and a dev warning is logged); pass one for a stable form field.', type: 'string', default: '', required: false },
            { property: 'label', description: 'Group label; names the radiogroup (aria-labelledby).', type: 'string', default: '', required: false },
            { property: 'description', description: 'Helper text under the group label.', type: 'string', default: '', required: false },
            { property: 'hint', description: 'Helper text under the options, on the same line as the error message (opposite side). Custom content: #below slot.', type: 'string', default: '', required: false },
            { property: 'required', description: 'Shows the required marker next to the group label (aria-required on the group).', type: 'boolean', default: false, required: false },
            { property: 'disabled', description: 'Disables every option. A single option is disabled with disabled: true in its object.', type: 'boolean', default: false, required: false },
            { property: 'readonly', description: 'Keeps the options focusable and readable (aria-readonly) but blocks changing the selection, by click or arrow keys.', type: 'boolean', default: false, required: false },
            { property: 'slim', description: 'Compact sizing and spacing.', type: 'boolean', default: false, required: false },
            { property: 'inline', description: 'Options in a wrapping row instead of a column.', type: 'boolean', default: false, required: false },
            { property: 'cards', description: 'Each option in a bordered card; the selected one is tinted with the primary colour.', type: 'boolean', default: false, required: false },
            { property: 'errorAbsolute', description: 'Error overlays below the group instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'hintAbsolute', description: 'Hint overlays below the group instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'messagesAbsolute', description: 'Hint and error both overlay (same as hintAbsolute + errorAbsolute).', type: 'boolean', default: false, required: false },
            { property: 'errorPosition', description: 'Side of the error message; the hint takes the other side.', type: '"left" | "right"', default: '"right"', required: false },
            { property: 'errorStyle', description: 'Optional style override for the error message container.', type: 'string', default: '', required: false },
        ];

        const documentedSlots = [
            { name: 'option', description: 'Replaces the content of each option (not the radio itself). Props: option (RadioOption), checked (boolean).' },
            { name: 'label', description: 'Custom content rendered after the group label text.' },
            { name: 'description', description: 'Custom content rendered after the group description text.' },
            { name: 'below', description: 'Custom hint content under the options, on the same line as the error message.' },
        ];

        const documentedMethods = [
            { method: 'update(value)', description: 'Selects a value (or null to clear) and syncs v-model and the vee-validate field.', parameters: [
                { name: 'value', type: 'RadioValue | null', description: 'Value of an option, or null.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'focus()', description: 'Focuses the selected option, or the first enabled one.', parameters: [], returns: 'void' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'looks', title: 'Inline & Cards' },
            { id: 'custom-option', title: 'Custom Option' },
            { id: 'validation', title: 'Validation' },
            { id: 'accessibility', title: 'Accessibility' },
            { id: 'slots', title: 'Slots' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsRadioGroup">
            <template #header>
                <b>InputsRadioGroup</b> picks exactly one option out of a few, all visible at once. It is built like
                <b>InputsCheckBox</b>: the same base props (label, description, hint, required, disabled, readonly, slim,
                error props), <b>v-model</b> and <b>vee-validate</b>. Options can sit in a column or a row, or in cards
                with icons and descriptions. For a long list use <b>InputsDropdown</b>; for several answers use checkboxes.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass the <b>options</b>, bind the selected value with <b>v-model</b> and give the group a <b>name</b> and a
                    <b>label</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Three plans with descriptions.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsRadioGroup v-model="basicValue" name="radioBasic" label="Plan" :options="plans"/>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the props below to preview the component. Clear the selection and submit to see the error.</template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText :maxlength="60" slim label="Label" v-model="label" name="radioLabel"/>
                            <InputsText :maxlength="120" slim label="Description" v-model="description" name="radioDescription"/>
                            <InputsText :maxlength="120" slim label="Hint" v-model="hint" name="radioHint" class="col-span-2"/>
                            <InputsCheckBox slim v-model="required" label="Required" name="radioRequired"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="radioDisabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="radioReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="radioSlim"/>
                            <InputsCheckBox slim v-model="inline" label="Inline" name="radioInline"/>
                            <InputsCheckBox slim v-model="cards" label="Cards" name="radioCards"/>
                            <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="radioMessagesAbsolute"/>
                            <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="radioErrorAbsolute"/>
                            <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="radioHintAbsolute"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="playSchema" class="flex flex-col gap-4">
                            <InputsRadioGroup v-model="playValue" name="radioPlayground" :options="plans"
                                :label="label" :description="description" :hint="hint" :required="required"
                                :disabled="disabled" :readonly="readonly" :slim="slim" :inline="inline" :cards="cards"
                                :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :error-position="errorPosition"/>
                            <div class="flex gap-2">
                                <ButtonsButton slim outline color="neutral" @click="playValue = null">Clear</ButtonsButton>
                                <ButtonsButton slim type="submit">Submit</ButtonsButton>
                            </div>
                            <span class="text-xs font-mono opacity-60">v-model: {{ JSON.stringify(playValue) }}</span>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- LOOKS -->
            <DocsArticleSection id="looks" title="Inline & Cards">
                <template #description>
                    <b>inline</b> puts short options in a row. <b>cards</b> gives every option a bordered card that is tinted
                    when selected: good for options with an icon and a description, such as export formats. Plain strings
                    and numbers can be passed as options; an option object with <b>disabled: true</b> is disabled on its own.
                </template>

                <DocsCodeExample eyebrow="Example" title="inline, cards" description="Short values in a row; formats as cards.">
                    {{ looksExample }}
                </DocsCodeExample>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4 items-start">
                    <InputsRadioGroup v-model="sizeValue" name="radioSizes" label="Size" :options="['S', 'M', 'L', 'XL']" inline slim/>
                    <InputsRadioGroup v-model="formatValue" name="radioFormats" label="Format" :options="formats" cards/>
                </div>
            </DocsArticleSection>

            <!-- CUSTOM OPTION -->
            <DocsArticleSection id="custom-option" title="Custom Option">
                <template #description>
                    The <b>#option</b> slot replaces what is shown next to each radio; it gets the <b>option</b> and whether it
                    is <b>checked</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="#option" description="Icons with a bold selected label.">
                    {{ slotExample }}
                </DocsCodeExample>

                <InputsRadioGroup v-model="themeValue" name="radioTheme" label="Mode" :options="themeOptions" inline cards>
                    <template #option="{ option, checked }">
                        <Icon :name="option.icon ?? 'tabler:circle'" aria-hidden="true" class="text-xl"/>
                        <span class="text-sm" :class="{ 'font-bold' : checked }">{{ option.label }}</span>
                    </template>
                </InputsRadioGroup>
            </DocsArticleSection>

            <!-- VALIDATION -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    Like every input, the group registers with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    by its <b>name</b>; rules come from a
                    <a class="text-link" href="https://github.com/jquense/yup" target="_blank">Yup</a>
                    schema on the form. Nothing selected is <b>null</b>, so use <b>nullable().required()</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Validation Example" description="A delivery option must be chosen before submitting.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationSchema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                    <InputsRadioGroup v-model="validationValue" name="deliveryPreview" label="Delivery" required
                        :options="['Standard', 'Express', 'Pickup']"/>
                    <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
                </Form>
            </DocsArticleSection>

            <!-- ACCESSIBILITY -->
            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the group does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Native radios sharing one <b>name</b>: Tab enters the group at the selected option, arrow keys move and select.</li>
                    <li><b>role="radiogroup"</b> labelled by the group label and described by the description, hint and error.</li>
                    <li><b>aria-required</b>, <b>aria-invalid</b>, <b>aria-readonly</b> and <b>aria-disabled</b> on the group; an option's description is linked to its radio.</li>
                    <li>Readonly keeps the options focusable but ignores clicks and arrow keys.</li>
                </ul>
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
