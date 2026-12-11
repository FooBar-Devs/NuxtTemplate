<!-- @version 1.4.0 (InputsCheckBox, see utils/componentVersions.ts) -->
<script setup lang="ts" generic="T extends boolean | CheckBoxGroupValue[] = boolean">
    // T: the v-model type, boolean for a single checkbox or an array in group mode (so a boolean v-model stays boolean)
    import { inputBaseProps } from '~/utils/inputs/props';
    import type { CheckBoxGroupValue } from '~/utils/inputs/props';

    // attributes (aria-*, data-*, @focus, ...) go to the <input>; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    type GroupValue = CheckBoxGroupValue;

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value: boolean, or an array when `value` is set (checkbox group)
        modelValue: { type: [Boolean, Array] as PropType<T>,                          default: false,     required: false },
        // group mode: added to / removed from the v-model array    
        value:      { type: [String, Number, Boolean, Object] as PropType<GroupValue>, default: undefined, required: false }, 

        // form field props
        name:          { type: String,  default: "",    required: false },        // checkbox name/id (also used for form + validation)
        indeterminate: { type: Boolean, default: false, required: false },        // "some selected" state (e.g. select all), cleared by the browser on click

        // look & compact mode
        toggle:        { type: Boolean, default: false, required: false },        // toggle switch look instead of a checkbox
        inlineAlign:   { type: Boolean, default: false, required: false },        // aligns with the inputs next to it in a row
        fitHeight:     { type: Boolean, default: false, required: false },        // with a description the row grows to the text (not pulled out by -my-1)
    });

    // split fallthrough attributes between the root and the <input>
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const inputAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // given name or a unique fallback
    const name = useFieldName(() => props.name, 'InputsCheckBox');

    // Optional form field integration (vee-validate useField)
    const {
        value: inputValue, // reactive field value (boolean, or array in group mode)
        errorMessage,      // validation error message
        handleBlur,        // blur handler for validation trigger
        setValue,          // set value with optional validation
    } = useField<boolean | GroupValue[]>(name, undefined, {
        initialValue: props.modelValue, // initialize field with v-model value
    });

    const inputField = ref<HTMLInputElement | null>(null);

    // group mode: v-model is an array and this checkbox adds/removes `value`
    const isGroup = computed(() => props.value !== undefined);

    // group array: from v-model (shared by all checkboxes of the group), else from the shared form field
    const groupValues = (): GroupValue[] =>
        Array.isArray(props.modelValue) ? props.modelValue
        : Array.isArray(inputValue.value) ? inputValue.value
        : [];

    const checked = computed(() => {
        if (!isGroup.value) return !!inputValue.value;
        const key = STRINGIFY(props.value);
        return groupValues().some((item) => STRINGIFY(item) === key);
    });

    // element id: unique per checkbox, also inside a group that shares one name
    const inputId = computed(() =>
        isGroup.value ? `${name.value}-${String(STRINGIFY(props.value)).replace(/[^\w-]/g, '')}` : name.value
    );

    // Vue v-model emit definition
    const emit = defineEmits<{ (e: 'update:modelValue', value: T): void; }>();

    // Central update function: checked state in, field + v-model updated (validates once)
    const update = function (state: boolean) {
        let newValue: boolean | GroupValue[] = state;

        if (isGroup.value) {
            const key = STRINGIFY(props.value);
            const without = groupValues().filter((item) => STRINGIFY(item) !== key);
            newValue = state ? [...without, props.value as GroupValue] : without;
        }

        setValue(newValue);
        emit('update:modelValue', newValue as T);
    }

    // Handles native change event
    // live indeterminate state: follows the prop, and is cleared when the user clicks (the browser clears the DOM
    // property then, while the prop stays true); drives the switch fill, which is not a sibling of the input (no peer-*)
    const isIndeterminate = ref(props.indeterminate);
    watch(() => props.indeterminate, (value) => { isIndeterminate.value = value; });

    const handleInput = (event: Event) => {
        isIndeterminate.value = false;
        update((event.target as HTMLInputElement).checked);
    };

    // readonly: stay focusable but block the toggle
    const onClick = (event: MouseEvent) => {
        if (props.readonly) event.preventDefault();
    };

    // Keep the field in sync when the parent changes modelValue (no validation, e.g. on form reset)
    watch(() => props.modelValue, (newValue) => {
        if (STRINGIFY(newValue) !== STRINGIFY(inputValue.value)) setValue(newValue, false);
    }, { deep: true });

    // indeterminate is a DOM property only (no attribute)
    watchEffect(() => {
        if (inputField.value) inputField.value.indeterminate = isIndeterminate.value;
    });

    // ids used to link the description and error to the input
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${inputId.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${inputId.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${inputId.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);


    // Expose methods for parent components
    defineExpose({ update, focus: () => inputField.value?.focus() })
</script>

<template>
    <div v-bind="rootAttrs" class="relative flex flex-col"
        :class="[inlineAlign ? 'self-start gap-1' : 'justify-center ',
            slim ? 'text-xs' : 'text-sm'
        ]">

        <!-- INLINE ALIGN: same layout as InputWrapper (label line + input-height box), aligned from the top,
             so hints/errors under the neighbouring inputs do not move the checkbox -->
        <div v-if="inlineAlign" aria-hidden="true" class="invisible select-none font-bold"
            :class="slim ? 'text-xs' : 'text-sm'">&nbsp;</div>

        <div :class="inlineAlign ? ['flex items-center', slim ? 'min-h-7' : 'min-h-12'] : 'contents'">
            <label class="relative flex items-center" :for="inputId"
                :class="[
                    // vertical sizing depending on input size variant (min: a label that wraps makes the row taller)
                    slim ? 'min-h-4 gap-1' : 'min-h-6 gap-2',

                    // cursor per state
                    disabled ? 'cursor-not-allowed *:cursor-not-allowed'
                        : readonly ? 'cursor-default *:cursor-default'
                        : 'cursor-pointer *:cursor-pointer',
                ]">

                <!-- CONTROL (box or switch); opacity here so the tick/knob fades with it -->
                <div class="relative flex-center shrink-0 pr-1"
                    :class="{ 'opacity-25' : disabled, 'opacity-50' : readonly && !disabled }">

                    <input v-bind="inputAttrs" ref="inputField" :id="inputId" :name="name" type="checkbox"
                        :checked="checked" :value="isGroup ? STRINGIFY(value) : undefined"
                        :disabled="disabled"
                        :role="toggle ? 'switch' : undefined"
                        :aria-readonly="readonly || undefined"
                        :aria-required="required || undefined"
                        :aria-invalid="!!errorMessage || undefined"
                        :aria-describedby="describedBy"
                        @change="handleInput" @click="onClick" @blur="handleBlur"
                        class="relative z-3 peer appearance-none transition-300 outline-none
                            focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark
                            checked:ring-UI-primary-light dark:checked:ring-UI-primary-dark
                            indeterminate:ring-UI-primary-light dark:indeterminate:ring-UI-primary-dark"
                        :class="[
                            // shape
                            toggle
                                ? ['rounded', slim ? 'h-4 w-7' : 'h-6 w-11']
                                : ['rounded aspect-square', slim ? 'h-4' : 'h-6'],

                            // checked / indeterminate fill: the whole box; a switch has its own fill that follows the knob
                            toggle ? '' : 'checked:bg-UI-primary-light dark:checked:bg-UI-primary-dark indeterminate:bg-UI-primary-light dark:indeterminate:bg-UI-primary-dark',

                            // hover ring only when it can change
                            { 'checked:hover:ring-UI-text-dark dark:checked:hover:ring-UI-text-light indeterminate:hover:ring-UI-text-dark indeterminate:dark:checked:hover:ring-UI-text-light' : !disabled && !readonly },

                            // error vs normal styles
                            errorMessage
                                ? 'input-ring-error'
                                : 'input-ring',
                        ]"
                    />

                    <!-- BACKGROUND SWITCH FILL: default switch fill -->
                    <span aria-hidden="true"
                        class="absolute overflow-hidden rounded-[5px] pointer-events-none backdrop-blur-sm
                            transition-[width,opacity] duration-300 z-1"
                            :class="[ 
                                toggle
                                    ? ['rounded', slim ? 'h-4 w-7' : 'h-6 w-11']
                                    : ['rounded aspect-square', slim ? 'h-4' : 'h-6'],

                                // error vs normal styles
                                errorMessage
                                    ? 'input-bg-error'
                                    : 'input-bg'
                            ]">

                        <!-- BACKGROUND ACTIVE SWITCH FILL: primary from the track's left edge to 1px past the knob, so it grows and shrinks with
                            the knob; on: the whole inner track (off: under the knob, faded out). Inset 1px: the ring stays visible -->
                        <span v-if="toggle" aria-hidden="true"
                            class="absolute h-full left-0 inset-y-0 pointer-events-none
                                transition-[width,opacity] duration-300
                                bg-UI-primary-light dark:bg-UI-primary-dark"
                            :class="slim
                                ? [isIndeterminate ? 'w-5.5' : checked ? 'w-6.75' : 'w-0 opacity-0', 'rounded-[6px]']
                                : [isIndeterminate ? 'w-8.5' : checked ? 'w-10.75' : 'w-0 opacity-0', 'rounded-[5px]']"/>
                    </span>

                    <!-- SWITCH KNOB (indeterminate: centered with an outline, wins over checked). It sits 2px inside the
                        track (left-0.5 + travel = track width - knob - 2px) -->
                    <span v-if="toggle" aria-hidden="true"
                        class="absolute z-4 flex-center rounded-2sm pointer-events-none transition-300 shadow
                            bg-UI-text-dark dark:bg-UI-text-light
                            peer-checked:bg-UI-text-light dark:peer-checked:bg-UI-text-dark
                            peer-indeterminate:bg-UI-text-light! dark:peer-indeterminate:bg-UI-text-dark!
                            peer-indeterminate:*:scale-100 peer-indeterminate:*:opacity-100"
                        :class="[slim
                            ? 'left-0.5 size-3 peer-checked:translate-x-3 peer-indeterminate:translate-x-1.5!'
                            : 'left-0.75 size-4.5 peer-checked:translate-x-5 peer-indeterminate:translate-x-2.5!'
                        ]">
                        <!-- INDETERMINATE DASH: inside the knob, so it moves with it -->
                        <Icon name="tabler:minus" aria-hidden="true"
                            :class="slim ? 'text-xs' : 'text-base'"
                            class="scale-0 opacity-0 transition-300 text-UI-primary-light dark:text-UI-primary-dark"/>
                    </span>

                    <!-- CHECK / INDETERMINATE ICON -->
                    <template v-if="!toggle">
                        <Icon name="tabler:check" aria-hidden="true"
                            :class="slim ? 'text-sm' : 'text-xl'"
                            class="z-3 peer-not-checked:scale-0 peer-not-checked:opacity-0 peer-indeterminate:scale-0 peer-indeterminate:opacity-0
                                transition-300 absolute pointer-events-none text-UI-text-light dark:text-UI-text-dark"/>
                        <Icon name="tabler:minus" aria-hidden="true"
                            :class="slim ? 'text-sm' : 'text-xl'"
                            class="z-3 peer-not-indeterminate:scale-0 peer-not-indeterminate:opacity-0
                                transition-300 absolute pointer-events-none text-UI-text-light dark:text-UI-text-dark"/>
                    </template>
                </div>

                <!-- text block: as tall as its text, at least the row height, so a wrapping label makes the row taller.
                    With a description it stays 8px taller than the row and pulled out by -my-1 (the row keeps its height);
                    with fitHeight it is not pulled out, so the row (and the component) grows to the label + description -->
                <div class="flex items-center"
                    :class="[slim ? 'gap-1' : 'gap-2', (isNonEmptyString(description) || $slots.description) && !fitHeight
                        ? ['-my-1', slim ? 'min-h-6' : 'min-h-8']
                        : (slim ? 'min-h-4' : 'min-h-6')]">

                    <!-- SLOT BEFORE-->
                    <slot name="before"/>

                    <!-- span: the outer <label> already labels the input (no nested labels) -->
                    <InputsHelpersLabel v-if="label || description || $slots.label || $slots.description" as="span" :input-id="inputId" :label="label"
                        :description="description" :required="required" :slim="slim"
                        :description-class="
                            isNonEmptyString(description)
                                ? slim ? 'text-2xs leading-3' : 'text-xs leading-3.5'
                                : slim ? 'mt-0.5' : 'mt-2'
                        "
                        description-mark-class="-top-2!"
                        class="font-normal"
                        :class="[
                            { 'text-UI-error-light dark:text-UI-error-dark' : errorMessage },

                            // disabled state opacity
                            { 'opacity-25' : disabled },

                            // readonly visual state
                            { 'opacity-50' : readonly && !disabled },
                        ]">

                        <!-- LABEL SLOT -->
                        <template v-if="$slots.label" #label> <slot name="label"/> </template>
                        <template v-if="$slots.description" #description> <slot name="description"/> </template>

                    </InputsHelpersLabel>

                    <!-- SLOT AFTER-->
                    <slot name="after"/>

                </div>

            </label>
        </div>

        <!-- HINT + ERROR MESSAGE (one line, opposite sides); #below slot = hint content -->
        <Transition name="fade" mode="out-in" appear>
            <InputsHelpersMessages v-if="hint || errorMessage" :input-id="inputId" :slim="slim" :hint="hint" :class="{ 'mt-1' : !inlineAlign }"
                :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :error-position="errorPosition" :error-style="errorStyle">
                <template v-if="$slots.below" #hint> <slot name="below"/> </template>
            </InputsHelpersMessages>
        </Transition>

    </div>
</template>
