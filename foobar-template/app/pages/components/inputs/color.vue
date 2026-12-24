<script setup lang="ts">
    const colorValue = ref('rgb(255, 255, 255)');
    const label = ref('Color Swatch');
    const type = ref('RGB' as 'HEX8' | 'RGBA' | 'RGB' | 'HEX');
    const inputType = ref('RGB' as 'RGB' | 'HSL' | 'HEX' | 'HSV' | 'CMYK');
    const showAlpha = ref(false);
    const showColorList = ref(true);
    const showEyeDrop = ref(true);
    const showPickerMode = ref(true);
    const showInputMenu = ref(true);
    const showInputSet = ref(true);
    const mode = ref<'solid' | 'gradient'>('solid');
    const required = ref(false);
    const disabled = ref(false);
    const readonly = ref(false);
    const showValue = ref(true);
    const editable = ref(false);
    const copyable = ref(true);
    const swatchSize = ref(16);
    const placement = ref<'bottom' | 'top' | 'left' | 'right'>('bottom');
    const draggable = ref(false);

    const documentedProps = [
        {
            property: 'v-model / modelValue',
            description: 'Current color value.',
            type: 'string',
            default: 'rgb(255, 255, 255)',
            required: true,
        },
        {
            property: 'name',
            description: 'Name/id used for the swatch and the vee-validate field. Without it a unique id is generated (and a dev warning is logged).',
            type: 'string',
            default: "''",
            required: false,
        },
        {
            property: 'label',
            description: 'Optional label next to the swatch. Clicking it opens the picker.',
            type: 'string',
            default: '',
            required: false,
        },
        {
            property: 'required',
            description: 'Shows a required mark next to the label.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'disabled',
            description: 'The swatch can not be opened.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'readonly',
            description: 'The value is visible (and copyable) but the picker does not open.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'swatchSize',
            description: 'Swatch size in px.',
            type: 'number',
            default: 16,
            required: false,
        },
        {
            property: 'showValue',
            description: 'Shows the current value as text next to the label.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'editable',
            description: 'With showValue: the value text becomes an input, applied on Enter or blur when it is a valid colour (or gradient).',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'copyable',
            description: 'Shows a button that copies the value to the clipboard.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'valueType',
            description: 'Defines the color value type returned by the component.',
            type: 'HEX8 | RGBA | RGB | HEX',
            default: 'RGB',
            required: false,
        },
        {
            property: 'inputType',
            description: 'Defines the input type used for color values.',
            type: 'RGB | HSL | HEX | HSV | CMYK',
            default: 'RGB',
            required: false,
        },
        {
            property: 'mode',
            description: 'Color picker mode (solid or gradient).',
            type: 'solid | gradient',
            default: 'solid',
            required: false,
        },
        {
            property: 'showAlpha',
            description: 'Indicates if the alpha channel should be shown in the color picker.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'showColorList',
            description: 'Controls whether the color list is displayed in the color picker.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'showEyeDrop',
            description: 'Controls whether the eyedropper tool is displayed in the color picker.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'showPickerMode',
            description: 'Controls whether the picker mode toggle is displayed in the color picker.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'showInputMenu',
            description: 'Controls whether the input menu is displayed in the color picker.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'showInputSet',
            description: 'Controls whether the input set is displayed in the color picker.',
            type: 'boolean',
            default: true,
            required: false,
        },
        {
            property: 'placement',
            description: 'Side of the swatch the picker opens on. When it does not fit there it opens on the opposite side, then on the other two.',
            type: "'bottom' | 'top' | 'left' | 'right'",
            default: "'bottom'",
            required: false,
        },
        {
            property: 'draggable',
            description: 'A handle on top of the picker moves it (for example away from the fields it covers). It stays where it is dropped until it closes.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'anchor',
            description: 'Element the picker opens next to (with placement) instead of the swatch: for example the panel of colours, so the picker never covers the other colours being edited.',
            type: 'HTMLElement | null',
            default: 'null',
            required: false,
        },
    ];

    const documentedEvents = [
        {
            method: 'click-color',
            description: 'Triggered when the picker opens.',
            parameters: [],
            returns: 'void',
        },
        {
            method: 'leave-color',
            description: 'Triggered when the picker closes (click outside, Esc, or clicking the swatch again).',
            parameters: [],
            returns: 'void',
        },
    ];


    const documentedMethods = [
        { method: 'open()', description: 'Opens the picker (ignored when disabled or readonly).', parameters: [], returns: 'void' },
        { method: 'close()', description: 'Closes the picker.', parameters: [], returns: 'void' },
        { method: 'update(value)', description: 'Sets the value and syncs v-model and the vee-validate field.', parameters: [{ name: 'value', type: 'string', description: 'Any CSS colour or gradient.', required: true, default: '' }], returns: 'void' },
        { method: 'calculateGadgetPosition()', description: 'Recalculates the picker position, e.g. after the swatch moved.', parameters: [], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'events', title: 'Events' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample =
`<InputsColor
    v-model="colorValue"
    name="docsColor"
    label="Color Swatch"
/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsColor">

            <template #header>
                <b>InputsColor</b> provides a compact color swatch that opens an
                advanced color picker through teleportation. It is designed for
                theme editors, palette builders, and other tooling where large
                groups of colors must remain easy to edit while preserving
                screen space. The component supports solid and gradient color
                modes, configurable input formats, optional alpha selection,
                picker tools, and events that allow parent components to
                coordinate picker interaction.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the component using <b>v-model</b> and provide a unique
                    <b>name</b>. Use <b>label</b> when the swatch needs additional
                    context, and configure the picker using the available props.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="A typical setup binds a color value and provides a unique name for the picker.">
                    {{ basicExample }}
                </DocsCodeExample>

                <div class="mt-4 flex items-center gap-3">
                    <InputsColor v-model="colorValue" name="docsColorBasic" label="Color Swatch"/>
                    <span class="text-xs opacity-75">Current value: {{ colorValue }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Configure the color picker interactively using the available
                    props and preview the resulting color.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-3">

                            <InputsHelpersInputWrapper slim label="Color Format" class="col-span-2">
                                <template #input>
                                    <ButtonsTabs v-model="type" :tabs="['HEX8', 'RGBA', 'RGB', 'HEX']" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Input Type" class="col-span-2">
                                <template #input>
                                    <ButtonsTabs v-model="inputType" :tabs="['RGB', 'HSL','HEX', 'HSV', 'CMYK']" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Picker Mode">
                                <template #input>
                                    <ButtonsTabs v-model="mode" :tabs="['solid', 'gradient']" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Placement" class="col-span-2">
                                <template #input>
                                    <ButtonsTabs v-model="placement" :tabs="['bottom', 'top', 'left', 'right']" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim name="colorDraggable" label="Draggable" v-model="draggable"/>
                            
                            <InputsText slim :maxlength="100" name="colorLabel" label="Label" v-model="label"/>
                            <InputsCheckBox slim name="showAlpha" label="Alpha" v-model="showAlpha"/>
                            <InputsCheckBox slim name="showColorList" label="Color List" v-model="showColorList"/>
                            <InputsCheckBox slim name="showEyeDrop" label="Eyedropper" v-model="showEyeDrop"/>
                            <InputsCheckBox slim name="showPickerMode" label="Picker Mode" v-model="showPickerMode"/>
                            <InputsCheckBox slim name="showInputMenu" label="Input Menu" v-model="showInputMenu"/>
                            <InputsCheckBox slim name="showInputSet" label="Input Set" v-model="showInputSet"/>
                            <InputsCheckBox slim name="colorShowValue" label="Show Value" v-model="showValue"/>
                            <InputsCheckBox slim name="colorEditable" label="Editable" v-model="editable"/>
                            <InputsCheckBox slim name="colorCopyable" label="Copyable" v-model="copyable"/>
                            <InputsCheckBox slim name="colorRequired" label="Required" v-model="required"/>
                            <InputsCheckBox slim name="colorDisabled" label="Disabled" v-model="disabled"/>
                            <InputsCheckBox slim name="colorReadonly" label="Readonly" v-model="readonly"/>
                            <InputsNumber slim name="colorSwatchSize" label="Swatch Size" v-model="swatchSize" :min="8" :max="64" class="col-span-2"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-5">
                        <div class="flex flex-col gap-3">
                            <InputsColor
                                v-model="colorValue"
                                name="docsColorLive"
                                :label="label"
                                :valueType="type"
                                :input-type="inputType"
                                :mode="mode"
                                :placement="placement"
                                :draggable="draggable"
                                :show-alpha="showAlpha"
                                :show-color-list="showColorList"
                                :show-eye-drop="showEyeDrop"
                                :show-picker-mode="showPickerMode"
                                :show-input-menu="showInputMenu"
                                :show-input-set="showInputSet"
                                :show-value="showValue"
                                :editable="editable"
                                :copyable="copyable"
                                :required="required"
                                :disabled="disabled"
                                :readonly="readonly"
                                :swatch-size="swatchSize"
                            />

                            <InputsHelpersLabel label="Current Color" description="The value updates as the picker changes."/>

                            <div class="h-12 w-full rounded-md ring" :style="{ background: colorValue }"></div>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>
                    The component emits events that allow parent components to
                    respond to picker interaction.
                </template>

                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>


            <DocsArticleSection id="methods" title="Methods">
                <template #description>
                    Exposed methods available through a template ref.
                </template>

                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. The
                    <b>name</b> value should remain unique when multiple color
                    pickers exist on the same page.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>