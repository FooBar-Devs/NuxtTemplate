<!-- @version 1.4.0 (InputsRadioGroup, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // One choice out of several: a labelled radio group with vee-validate integration. Built like InputsCheckBox
    // (same base props, sizes, states, label and messages); native radios, so arrow keys and screen readers work as usual.

    // attributes (aria-*, data-*, ...) go to the radiogroup element; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value: the selected option's value, null = nothing selected
        modelValue: { type: [String, Number, Boolean, Object] as PropType<RadioValue | null>, default: null, required: false },
        // the options: objects, or plain strings / numbers (shown as their own label)
        options:    { type: Array as PropType<readonly (RadioOption | string | number)[]>, default: () => [], required: false },

        // form field props
        name:       { type: String,  default: "",    required: false },        // group name/id (also used for form + validation)

        // look
        inline:     { type: Boolean, default: false, required: false },        // options in a row (wrapping) instead of a column
        noWrap:     { type: Boolean, default: false, required: false },        // inline: one row that never wraps (the options share the width)
        grid:       { type: Boolean, default: false, required: false },        // inline: equal-width columns (as many as fit), so an option on a new row is as wide as the ones above
        gridMin:    { type: Number,  default: 40,    required: false },        // grid: the narrowest column in spacing units (4px each; 40 = 160px)
        gap:        { type: Number,  default: -1,    required: false },        // space between the options in spacing units (4px each); -1 = default per size and look
        cards:      { type: Boolean, default: false, required: false },        // each option in a bordered card; the selected one is tinted
        hideRadio:  { type: Boolean, default: false, required: false },        // hides the circle (the native radio stays for the keyboard and screen readers)

        // validation look
        errorHighlight: { type: String as PropType<RadioErrorHighlight>, default: 'all', required: false }, // on an error: every option red, or only the selected one (all while nothing is selected)
    });

    // split fallthrough attributes between the root and the radiogroup
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const groupAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // given name or a unique fallback
    const name = useFieldName(() => props.name, 'InputsRadioGroup');

    // inline grid: equal columns, as many as fit (noWrap wins: one row)
    const isGrid = computed(() => props.inline && props.grid && !props.noWrap);

    // custom gap (spacing units, like gap-2 = 2; -1 keeps the default classes) and the grid's columns
    const groupStyle = computed(() => ({
        ...(props.gap >= 0 ? { gap: `calc(var(--spacing) * ${props.gap})` } : {}),
        ...(isGrid.value ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, calc(var(--spacing) * ${props.gridMin})), 1fr))` } : {}),
    }));

    // options as objects
    const items = computed<RadioOption[]>(() => props.options.map((option) =>
        typeof option === 'object' ? option : { value: option, label: String(option) }));

    // Optional form field integration (vee-validate useField)
    const {
        value: inputValue, // reactive field value (the selected value)
        errorMessage,      // validation error message
        handleBlur,        // blur handler for validation trigger
        setValue,          // set value with optional validation
    } = useField<RadioValue | null>(name, undefined, {
        initialValue: props.modelValue, // initialize field with v-model value
    });

    // values are compared by content, so object values work too
    const isChecked = (option: RadioOption) => inputValue.value !== null && inputValue.value !== undefined
        && STRINGIFY(inputValue.value) === STRINGIFY(option.value);
    const isDisabled = (option: RadioOption) => props.disabled || !!option.disabled;
    // red on an error: every option, or only the selected one; with nothing selected (e.g. required) all of them,
    // so the error stays visible on the options
    const hasSelection = computed(() => items.value.some(isChecked));
    const isErrorOption = (option: RadioOption) => !!errorMessage.value
        && (props.errorHighlight === 'all' || !hasSelection.value || isChecked(option));
    // the native value attribute (form data): strings / numbers as they are, other values as JSON
    const nativeValue = (value: RadioValue) => typeof value === 'string' || typeof value === 'number' ? String(value) : STRINGIFY(value);

    // ids: one per option; the group label, description, hint and error hang off the group name
    const optionId = (index: number) => `${name.value}-${index}`;
    const labelId = computed(() => `${name.value}-label`);
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);
    // the circle is replaced by the #radio slot, or hidden; the native radio is then visually hidden (sr-only) and
    // the focus ring moves to the whole option
    const customRadio = computed(() => !props.hideRadio && !!slots.radio);
    const ownFocusRing = computed(() => props.cards || props.hideRadio || customRadio.value);
    const hasGroupLabel = computed(() => isNonEmptyString(props.label) || isNonEmptyString(props.description) || !!slots.label || !!slots.description);

    // Vue v-model emit definition
    const emit = defineEmits<{ (e: 'update:modelValue', value: RadioValue | null): void; }>();

    // Central update function: selected value in, field + v-model updated (validates once)
    const update = (value: RadioValue | null) => {
        setValue(value);
        emit('update:modelValue', value);
    };

    // Handles the native change of an option (the browser only fires it for the newly selected radio)
    const select = (option: RadioOption) => {
        if (props.readonly || isDisabled(option)) return;
        update(option.value);
    };

    // readonly: stays focusable, but a click or an arrow key does not change the selection
    const onClick = (event: MouseEvent) => {
        if (props.readonly) event.preventDefault();
    };
    const onKeydown = (event: KeyboardEvent) => {
        if (props.readonly && event.key.startsWith('Arrow')) event.preventDefault();
    };

    // Keep the field in sync when the parent changes modelValue (no validation, e.g. on form reset)
    watch(() => props.modelValue, (newValue) => {
        if (STRINGIFY(newValue) !== STRINGIFY(inputValue.value)) setValue(newValue, false);
    }, { deep: true });

    // focus: the selected option, else the first enabled one (like Tab into a radio group)
    const inputs = useTemplateRef<HTMLInputElement[]>('inputs');
    const focus = () => (inputs.value?.find((input) => input.checked) ?? inputs.value?.find((input) => !input.disabled))?.focus();

    // Expose methods for parent components
    defineExpose({ update, focus });
</script>

<template>
    <div v-bind="rootAttrs" class="relative flex flex-col gap-1">

        <!-- GROUP LABEL: names the radiogroup (aria-labelledby); span, since it labels no single input -->
        <div v-if="hasGroupLabel" :id="labelId" class="mb-1">
            <InputsHelpersLabel as="span" :input-id="name" :label="label" :description="description" :required="required" :slim="slim"
                :class="{ 'text-UI-error-light dark:text-UI-error-dark' : errorMessage }">
                <template v-if="$slots.label" #label> <slot name="label"/> </template>
                <template v-if="$slots.description" #description> <slot name="description"/> </template>
            </InputsHelpersLabel>
        </div>

        <!-- OPTIONS -->
        <div v-bind="groupAttrs" role="radiogroup"
            :aria-labelledby="hasGroupLabel ? labelId : undefined"
            :aria-describedby="describedBy"
            :aria-required="required || undefined"
            :aria-invalid="!!errorMessage || undefined"
            :aria-readonly="readonly || undefined"
            :aria-disabled="disabled || undefined"
            :style="groupStyle"
            :class="[
                // column, a row that wraps (unless noWrap), or equal-width grid columns
                isGrid ? 'grid' : ['flex', inline ? ['flex-row', noWrap ? 'flex-nowrap' : 'flex-wrap'] : 'flex-col'],

                // spacing per size and look, the same between rows as between columns (a gap prop overrides it inline)
                gap >= 0 ? ''
                    : cards ? (slim ? 'gap-1.5' : 'gap-2')
                    : inline ? (slim ? 'gap-4' : 'gap-6')
                    : (slim ? 'gap-1.5' : 'gap-2.5'),
            ]">

            <label v-for="(option, index) in items" :key="optionId(index)" :for="optionId(index)"
                class="group relative flex items-center transition-300"
                :class="[
                    // vertical sizing depending on input size variant (min: a label that wraps makes the row taller)
                    slim ? 'min-h-4 gap-2' : 'min-h-6 gap-2.5',

                    // cursor per state
                    isDisabled(option) ? 'cursor-not-allowed *:cursor-not-allowed'
                        : readonly ? 'cursor-default *:cursor-default'
                        : 'cursor-pointer *:cursor-pointer',

                    // a hidden / custom radio outside cards: the ring needs a rounded box
                    { 'rounded-md' : ownFocusRing && !cards },

                    // card look: bordered, tinted when selected (error colours when this option shows the error)
                    cards ? ['rounded-lg border backdrop-blur-sm', slim ? 'px-2.5 py-1.5' : 'px-3 py-2', inline ? 'grow basis-40' : ''] : '',
                    !cards ? ''
                        : isErrorOption(option)
                            ? (isChecked(option)
                                ? 'border-UI-error-light dark:border-UI-error-dark bg-UI-error-light/10 dark:bg-UI-error-dark/10'
                                : 'border-UI-error-light/60 dark:border-UI-error-dark/60')
                            : isChecked(option)
                                ? 'border-UI-primary-light dark:border-UI-primary-dark bg-UI-primary-light/10 dark:bg-UI-primary-dark/10'
                                : 'border-UI-bg-dark/15 dark:border-UI-bg-light/15',

                    // subtle hover like the input-ring of text inputs: the border keeps its colour and only changes its
                    // opacity; only when the option can change
                    !cards || isDisabled(option) || readonly ? ''
                        : isErrorOption(option)
                            ? (isChecked(option)
                                ? 'hover:border-UI-error-light/75 dark:hover:border-UI-error-dark/75'
                                : 'hover:border-UI-error-light/80 dark:hover:border-UI-error-dark/80')
                            : isChecked(option)
                                ? 'hover:border-UI-primary-light/75 dark:hover:border-UI-primary-dark/75'
                                : 'hover:border-UI-bg-dark/30 dark:hover:border-UI-bg-light/30',

                    // keyboard focus ring on the whole option (cards, a hidden or custom radio); red on a red option
                    !ownFocusRing ? ''
                        : isErrorOption(option)
                            ? 'has-focus-visible:ring-2 has-focus-visible:ring-UI-error-light dark:has-focus-visible:ring-UI-error-dark'
                            : 'has-focus-visible:ring-2 has-focus-visible:ring-UI-primary-light dark:has-focus-visible:ring-UI-primary-dark',
         
                ]">

                <!-- CONTROL; opacity here so the dot fades with it. hideRadio: visually hidden, still focusable -->
                <div class="relative flex-center shrink-0"
                    :class="[
                        { 'opacity-25' : isDisabled(option), 'opacity-50' : readonly && !isDisabled(option) },
                        { 'sr-only' : hideRadio },
                        hideRadio ? (slim ? '-mr-2' : '-mr-2.5') : '',
                    ]">

                    <input ref="inputs" :id="optionId(index)" :name="name" type="radio"
                        :value="nativeValue(option.value)" :checked="isChecked(option)"
                        :disabled="isDisabled(option)"
                        :aria-describedby="option.description ? `${optionId(index)}-description` : undefined"
                        @change="select(option)" @click="onClick" @keydown="onKeydown" @blur="handleBlur"
                        class="relative z-3 peer appearance-none rounded-full aspect-square transition-300 outline-none"
                        :class="[
                            slim ? 'h-4' : 'h-6',

                            // a #radio slot draws the control: the native radio is only for the keyboard / screen readers
                            { 'sr-only' : customRadio },

                            // keyboard focus ring (cards and custom radios show it on the whole option)
                            { 'focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark' : !ownFocusRing },

                            // hover ring only when it can change (a red option keeps its error ring)
                            { 'checked:hover:ring-UI-text-dark dark:checked:hover:ring-UI-text-light' : !isDisabled(option) && !readonly && !isErrorOption(option) },

                            // error vs normal styles (per option, see errorHighlight)
                            isErrorOption(option)
                                ? 'input-ring-error checked:ring-UI-error-light dark:checked:ring-UI-error-dark'
                                : 'input-ring checked:ring-UI-primary-light dark:checked:ring-UI-primary-dark',
                        ]"/>

                    <!-- CUSTOM CONTROL (#radio) -->
                    <slot v-if="customRadio" name="radio" :option="option" :checked="isChecked(option)"
                        :disabled="isDisabled(option)" :error="isErrorOption(option)"/>

                    <!-- BACKGROUND FILL -->
                    <span v-if="!customRadio" aria-hidden="true"
                        class="absolute z-1 rounded-full aspect-square pointer-events-none backdrop-blur-sm transition-300"
                        :class="[slim ? 'h-4' : 'h-6', isErrorOption(option) ? 'input-bg-error' : 'input-bg']"/>

                    <!-- DOT -->
                    <span v-if="!customRadio" aria-hidden="true"
                        class="absolute z-4 rounded-full pointer-events-none transition-300 peer-not-checked:scale-0 peer-not-checked:opacity-0"
                        :class="[
                            slim ? 'size-2' : 'size-3',
                            isErrorOption(option) ? 'bg-UI-error-light dark:bg-UI-error-dark' : 'bg-UI-primary-light dark:bg-UI-primary-dark',
                        ]"/>
                </div>

                <!-- OPTION TEXT (or the #option slot) -->
                <div class="flex items-center grow min-w-0"
                    :class="[
                        slim ? 'gap-1.5' : 'gap-2',
                        { 'text-UI-error-light dark:text-UI-error-dark' : isErrorOption(option) },

                        // hidden radio outside cards: the text shows the selection
                        { 'font-semibold text-UI-primary-light dark:text-UI-primary-dark' : hideRadio && !cards && isChecked(option) && !isErrorOption(option) },
                        { 'font-semibold' : hideRadio && !cards && isChecked(option) && isErrorOption(option) },
                        { 'opacity-25' : isDisabled(option) },
                        { 'opacity-50' : readonly && !isDisabled(option) },
                    ]">
                    <slot name="option" :option="option" :checked="isChecked(option)">
                        <Icon v-if="option.icon" :name="option.icon" aria-hidden="true" class="shrink-0" :class="slim ? 'text-xl' : 'text-2xl'"/>
                        <span class="flex flex-col min-w-0">
                            <span :class="slim ? 'text-xs' : 'text-sm'">{{ option.label }}</span>
                            <span v-if="option.description" :id="`${optionId(index)}-description`" class="opacity-75"
                                :class="slim ? 'text-2xs leading-3' : 'text-xs leading-3.5'">{{ option.description }}</span>
                        </span>
                    </slot>
                </div>
            </label>
        </div>

        <!-- HINT + ERROR MESSAGE (one line, opposite sides); #below slot = hint content -->
        <Transition name="fade" mode="out-in" appear class="mt-1">
            <InputsHelpersMessages v-if="hint || errorMessage" :input-id="name" :slim="slim" :hint="hint"
                :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :error-position="errorPosition" :error-style="errorStyle">
                <template v-if="$slots.below" #hint> <slot name="below"/> </template>
            </InputsHelpersMessages>
        </Transition>

    </div>
</template>
