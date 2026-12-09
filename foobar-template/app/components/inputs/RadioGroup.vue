<!-- @version 1.0.1 (InputsRadioGroup, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';
    import type { RadioOption, RadioValue } from '~/utils/inputs/props';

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
        cards:      { type: Boolean, default: false, required: false },        // each option in a bordered card; the selected one is tinted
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
            class="flex"
            :class="[
                // column or wrapping row
                inline ? 'flex-row flex-wrap' : 'flex-col',

                // spacing per size and look
                inline
                    ? (slim ? 'gap-x-4 gap-y-1.5' : 'gap-x-6 gap-y-2')
                    : cards ? (slim ? 'gap-1.5' : 'gap-2') : (slim ? 'gap-1.5' : 'gap-2.5'),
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

                    // card look: bordered, tinted when selected, primary border on hover / keyboard focus
                    cards ? ['rounded-lg border backdrop-blur-sm', slim ? 'px-2.5 py-1.5' : 'px-3 py-2', inline ? 'grow basis-40' : ''] : '',
                    cards && isChecked(option)
                        ? 'border-UI-primary-light dark:border-UI-primary-dark bg-UI-primary-light/10 dark:bg-UI-primary-dark/10'
                        : cards ? 'border-UI-bg-dark/15 dark:border-UI-bg-light/15' : '',
                    { 'hover:border-UI-primary-light dark:hover:border-UI-primary-dark' : cards && !isDisabled(option) && !readonly },
                    { 'has-focus-visible:ring-2 has-focus-visible:ring-UI-primary-light dark:has-focus-visible:ring-UI-primary-dark' : cards },
                ]">

                <!-- CONTROL; opacity here so the dot fades with it -->
                <div class="relative flex-center shrink-0"
                    :class="{ 'opacity-25' : isDisabled(option), 'opacity-50' : readonly && !isDisabled(option) }">

                    <input ref="inputs" :id="optionId(index)" :name="name" type="radio"
                        :value="nativeValue(option.value)" :checked="isChecked(option)"
                        :disabled="isDisabled(option)"
                        :aria-describedby="option.description ? `${optionId(index)}-description` : undefined"
                        @change="select(option)" @click="onClick" @keydown="onKeydown" @blur="handleBlur"
                        class="relative z-3 peer appearance-none rounded-full aspect-square transition-300 outline-none
                            checked:ring-UI-primary-light dark:checked:ring-UI-primary-dark"
                        :class="[
                            slim ? 'h-4' : 'h-6',

                            // keyboard focus ring (cards show it on the whole card)
                            { 'focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark' : !cards },

                            // hover ring only when it can change
                            { 'checked:hover:ring-UI-text-dark dark:checked:hover:ring-UI-text-light' : !isDisabled(option) && !readonly },

                            // error vs normal styles
                            errorMessage
                                ? 'input-ring-error'
                                : 'input-ring',
                        ]"/>

                    <!-- BACKGROUND FILL -->
                    <span aria-hidden="true"
                        class="absolute z-1 rounded-full aspect-square pointer-events-none backdrop-blur-sm transition-300"
                        :class="[slim ? 'h-4' : 'h-6', errorMessage ? 'input-bg-error' : 'input-bg']"/>

                    <!-- DOT -->
                    <span aria-hidden="true"
                        class="absolute z-4 rounded-full pointer-events-none transition-300 bg-UI-primary-light dark:bg-UI-primary-dark
                            peer-not-checked:scale-0 peer-not-checked:opacity-0"
                        :class="slim ? 'size-2' : 'size-3'"/>
                </div>

                <!-- OPTION TEXT (or the #option slot) -->
                <div class="flex items-center grow min-w-0"
                    :class="[
                        slim ? 'gap-1.5' : 'gap-2',
                        { 'text-UI-error-light dark:text-UI-error-dark' : errorMessage },
                        { 'opacity-25' : isDisabled(option) },
                        { 'opacity-50' : readonly && !isDisabled(option) },
                    ]">
                    <slot name="option" :option="option" :checked="isChecked(option)">
                        <Icon v-if="option.icon" :name="option.icon" aria-hidden="true" class="shrink-0" :class="slim ? 'text-xl' : 'text-2xl'"/>
                        <span class="flex flex-col min-w-0">
                            <span :class="slim ? 'text-xs' : 'text-sm'">{{ option.label }}</span>
                            <span v-if="option.description" :id="`${optionId(index)}-description`" class="opacity-75"
                                :class="slim ? 'text-2xs' : 'text-xs'">{{ option.description }}</span>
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
