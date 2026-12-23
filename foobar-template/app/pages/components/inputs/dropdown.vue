<script lang="ts" setup>
    import * as Yup from 'yup';

    const label = ref('Example Dropdown');
    const description = ref('Select an option from the list.');
    const hint = ref('You can change this later.');
    const placeholder = ref('Choose an option...');
    const icon = ref('tabler:number');

    const selectedExample = ref<any>('');
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition  = ref('right' as ErrorPosition);

    const required = ref(false);
    const disabled = ref(false);
    const readonly = ref(false);
    const slim = ref(false);
    const onlyPlaceholder = ref(false);
    const showEmittedValue = ref(false);
    const showSelectedHighlight = ref(true);
    const hideDefaultItemLabel = ref(false);
    const multiselect = ref(false);
    const closeOnSelect = ref(true);
    const deselectable = ref(false);
    watch(multiselect, (value) => {
        closeOnSelect.value = !value;          // mirror the component default
        selectedExample.value = value ? [] : ''; // reset to the empty value of the new mode
    });

    // preview validation: fails when nothing is selected (single or multiselect)
    const validationSchema = Yup.object({
        dropdownPreview: Yup.mixed().test('selected', 'Please select an option.', (value) =>
            Array.isArray(value) ? value.length > 0 : value !== null && value !== undefined && value !== ''
        ),
    });

    const onSubmit = () => alert('Form submitted successfully.');
    const onInvalidSubmit = () => {};

    const dropdownHeight = ref(48);
    const itemHeight = ref(0);
    const showItemsAmount = ref(3);

    const selectedBasic = ref('first');

    const documentedProps = [
        {
            property: 'v-model / modelValue',
            description: 'Current selected value synchronized with the parent component.',
            type: 'object | string | number | boolean | null',
            default: '',
            required: false,
        },
        {
            property: 'list',
            description: 'Array of selectable dropdown items.',
            type: 'array',
            default: "['Option 1', 'Option 2', 'Option 3']",
            required: false,
        },
        {
            property: 'labelName',
            description: 'Object property used to display the item label.',
            type: 'string',
            default: null,
            required: false,
        },
        {
            property: 'emitName',
            description: 'Object property used as the emitted value.',
            type: 'string',
            default: null,
            required: false,
        },
        {
            property: 'multiselect',
            description: 'Enables multi-select mode for the dropdown. Selected items get a check on the right (also with the #item slot), and a long default label is truncated.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'disabled',
            description: 'Disables interaction with the dropdown.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'readonly',
            description: 'Makes the dropdown read-only and prevents editing.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'required',
            description: 'Marks the dropdown as required.',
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
            description: 'Label text displayed above the dropdown.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'description',
            description: 'Optional helper text displayed below the label.',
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
            description: 'Text displayed when no item is selected.',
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
            description: 'Position of the error message relative to the dropdown (left or right).',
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
            property: 'icon',
            description: 'Icon displayed inside the dropdown.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'slim',
            description: 'Uses the compact dropdown sizing and spacing.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'inputClass',
            description: 'Additional classes applied to the dropdown input.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'listClass',
            description: 'Additional classes applied to the dropdown list.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'itemClass',
            description: 'Additional classes applied to dropdown items.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'dropdownHeight',
            description: 'Height of the input and of each item when itemHeight is 0. Becomes 28 in slim mode when left at the default.',
            type: 'number',
            default: 48,
            required: false,
        },
        {
            property: 'itemHeight',
            description: 'Custom height of each list item. When 0, dropdownHeight is used.',
            type: 'number',
            default: 0,
            required: false,
        },
        {
            property: 'itemHeightOffset',
            description: 'Extra pixels added to the open list height, e.g. for headers or padding in a custom item slot. Only applies when itemHeight is set.',
            type: 'number',
            default: 0,
            required: false,
        },
        {
            property: 'showItemsAmount',
            description: 'Maximum number of visible items before the list scrolls. Use -1 to show all items without scrolling.',
            type: 'number',
            default: 3,
            required: false,
        },
        {
            property: 'showEmittedValue',
            description: 'Displays the emitted object value instead of the default selected label.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'showSelectedHighlight',
            description: 'Highlights the currently selected dropdown item.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'hideDefaultItemLabel',
            description: 'Hides the default item label when using the item slot.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'onlyPlaceholder',
            description: 'Always displays the placeholder instead of the selected value.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'closeOnSelect',
            description: 'Closes the list after an item is selected. When not set, it is true for single select and false for multiselect.',
            type: 'boolean',
            default: 'true (single) / false (multiselect)',
            required: false,
        },
        {
            property: 'deselectable',
            description: 'Single select only: clicking the already selected item clears the value and emits null.',
            type: 'boolean',
            default: false,
            required: false,
        },
    ];

    const documentedSlots = [
        {
            name: 'item',
            description: 'Custom content used to render each dropdown item. Receives item and id slot props.',
        },
        { name: 'label', description: 'Custom content rendered after the label text.' },
        { name: 'description', description: 'Custom content rendered after the description text. Also renders the description on its own.' },
        { name: 'below', description: 'Custom hint content under the input, on the same line as the error message.' },
    ];

    const documentedEvents = [
        { method: 'itemSelected', description: 'Emitted when an item is selected, with the emitted value (null when a deselectable single select is cleared).', parameters: [{ name: 'value', type: 'string | number | boolean | object | array | null', description: 'Selected value.', required: true, default: '' }], returns: 'void' },
    ];

    const documentedMethods = [
        { method: 'calculateDropdownPosition()', description: 'Recalculates the list position and whether it opens above or below the input. Useful after moving the dropdown, e.g. inside an animated container.', parameters: [], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'events', title: 'Events' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `
<InputsDropdown
    v-model="selected"
    name="status"
    label="Status"
    description="Choose a status"
    :list="['First', 'Second', 'Third']"
/>`;

    const customItemExample = `
<InputsDropdown v-model="dropdownValue"
    name="dropdownCustomContent" label="Status"
    placeholder="Select value..." hideDefaultItemLabel
    :list="[
        { name: 'First', value: { number: 1 } },
        { name: 'Second', value: { number: 2 } },
        { name: 'Third', value: { number: 3 } },
    ]"
    multiselect labelName="name" emit-name="value">

    <template #item="{ item, selected }">
        <div class="flex items-center gap-2">

            <Icon :name="item.name == 'First' ? 
                'tabler:circle-number-1' : 
                item.name == 'Second' ? 'tabler:circle-number-2' :
                'tabler:circle-number-3'" 
                class="text-lg"/>

            <!-- multiselect adds the check on the right by itself -->
            <span :class="{ 'font-semibold': selected }">{{ item.name }}</span>
        </div>
    </template>

</InputsDropdown>`;

    const customContentDropdownValue = ref([{number: 1}]);
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsDropdown">
            <template #header>
                <b>InputsDropdown</b> is the shared select component used across forms, dialogs,
                and settings. It supports <b>v-model</b>, <b>vee-validate</b>, object-based
                options, labels and descriptions, placeholders, required indicators, compact
                sizing, selected-item highlighting, and custom item content.
            </template>

            <!-- Basic usage section -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the dropdown with <b>v-model</b> and provide a unique <b>name</b>.
                    Pass the available options through <b>list</b>. For object-based options,
                    use <b>labelName</b> and <b>emitName</b> to control displayed and emitted values.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="A typical dropdown with a bound value, label, description, and object-based options.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsDropdown
                    v-model="selectedBasic"
                    name="dropdownBasic"
                    label="Status"
                    description="Choose a status"
                    :list="['First', 'Second', 'Third']"
                >
                </InputsDropdown>
            </DocsArticleSection>

            <!-- Live example section -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the dropdown properties below to preview the component interactively.
                </template>

                <div class="flex flex-col gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-4">
                            <InputsText slim label="Label" v-model="label" name="dropdownLabel" />
                            <InputsText slim label="Description" v-model="description" name="dropdownDescription" />
                            <InputsText slim label="Hint" v-model="hint" name="dropdownPlaygroundHint" />
                            <InputsText slim label="Placeholder" v-model="placeholder" name="dropdownPlaceholder" />
                            <InputsText slim label="Icon" v-model="icon" name="dropdownIcon" />

                            <InputsNumber slim label="Dropdown Height" v-model="dropdownHeight" name="dropdownHeight" :min="0" />
                            <InputsNumber slim label="Item Height" v-model="itemHeight" name="itemHeight" :min="0" />
                            <InputsNumber slim label="Visible Items" v-model="showItemsAmount" name="dropdownItems" :min="-1"/>
                            <InputsCheckBox slim v-model="required" label="Required" name="dropdownRequired" />
                            <InputsCheckBox slim v-model="slim" label="Slim" name="dropdownSlim" />
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="dropdownReadonly" />
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="dropdownDisabled" />
                            <InputsCheckBox slim v-model="showSelectedHighlight" label="Show Selected Highlight" name="dropdownHighlight" />
                            <InputsCheckBox slim v-model="hideDefaultItemLabel" label="Hide Default Item Label" name="dropdownHideLabel" />
                            <InputsCheckBox slim v-model="onlyPlaceholder" label="Only Placeholder" name="dropdownOnlyPlaceholder"/>
                            <InputsCheckBox slim v-model="showEmittedValue" label="Show Emitted Value" name="dropdownEmittedValue"/>
                            <InputsCheckBox slim v-model="multiselect" label="Multiselect" name="dropdownMultiselect"/>
                            <InputsCheckBox slim v-model="closeOnSelect" label="Close On Select" name="dropdownCloseOnSelect"/>
                            <InputsCheckBox slim v-model="deselectable" label="Deselectable" name="dropdownDeselectable" class="col-span-2"/>

                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="errorAbsolute" label="Error Absolute" name="dropdownErrorAbsolute" inline-align/>
                            <InputsCheckBox slim v-model="hintAbsolute" label="Hint Absolute" name="dropdownErrorAbsoluteHint" inline-align/>
                            <InputsCheckBox slim v-model="messagesAbsolute" label="Messages Absolute" name="dropdownErrorAbsoluteMessages" inline-align/>
                        </div>
                    </DocsPanel> 

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4" class="col-span-2">
                        <Form :validation-schema="validationSchema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                            <InputsDropdown
                                v-model="selectedExample"
                                name="dropdownPreview"
                                :label="label"
                                :description="description"
                                :hint="hint"
                                :placeholder="placeholder"
                                :required="required"
                                :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :error-position="errorPosition"
                                :disabled="disabled"
                                :readonly="readonly"
                                :slim="slim"
                                :icon="icon"
                                :dropdown-height="dropdownHeight"
                                :item-height="itemHeight"
                                :show-items-amount="showItemsAmount"
                                :show-emitted-value="showEmittedValue"
                                :show-selected-highlight="showSelectedHighlight"
                                :hide-default-item-label="hideDefaultItemLabel"
                                :only-placeholder="onlyPlaceholder"
                                :close-on-select="closeOnSelect"
                                :deselectable="deselectable"
                                :list="[
                                    { name: 'First', value: '1' },
                                    { name: 'Second', value: '2' },
                                    { name: 'Third', value: '3' },
                                ]"
                                :multiselect="multiselect"
                                label-name="name"
                                emit-name="value"
                            />

                            <p class="text-xs opacity-75 mt-2">
                                Selected value: {{ selectedExample }}
                            </p>

                            <ButtonsButton class="mt-4" slim type="submit">
                                Submit
                            </ButtonsButton>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- Slots section -->
            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    The dropdown supports a default slot and an <b>item</b> slot for custom
                    content. The item slot receives the current item, its index, and selected state.
                </template>

                <DocsCodeExample
                    title="Custom Item Example"
                    eyebrow="Example"
                    description="Customize how individual dropdown options are rendered.">
                    {{ customItemExample }}
                </DocsCodeExample>

                <InputsDropdown v-model="customContentDropdownValue"
                    name="dropdownCustomContent" label="Status"
                    :list="[
                        { name: 'First', value: { number: 1 } },
                        { name: 'Second', value: { number: 2 } },
                        { name: 'Third', value: { number: 3 } },
                    ]"
                    label-name="name" emit-name="value"
                    hideDefaultItemLabel
                    placeholder="Select value..."
                    multiselect>
                    <template #item="{ item, selected }">
                        <div class="flex items-center gap-2">

                            <Icon :name="item.name == 'First' ? 
                                'tabler:circle-number-1' : 
                                item.name == 'Second' ? 'tabler:circle-number-2' :
                                'tabler:circle-number-3'" 
                                class="text-lg"/>

                            <span :class="{ 'font-semibold': selected }">{{ item.name }}</span>
                        </div>
                    </template>
                </InputsDropdown>

                <p> Selected values: {{ customContentDropdownValue }} </p>

                <DocsSlotsTable :rows="documentedSlots" class="mt-6"/>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>
                    The component emits an event whenever an item is selected.
                </template>

                <DocsMethodsTable :rows="documentedEvents"/>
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
                    The following props are available on the component. The <b>name</b> prop is
                    required, while all other props are optional.
                </template>

                <DocsPropsTable :rows="documentedProps" class="mt-6"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>