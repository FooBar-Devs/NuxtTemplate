<!-- @version 1.4.0 (InputsText, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';

    // attributes (autocomplete, inputmode, @keydown, aria-*, ...) go to the <input>; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value
        modelValue:    { type: [String, Number], default: "", required: false },

        // form field props
        name:          { type: String,  default: "",           required: false }, // input name/id (also used for form + validation)
        placeholder:   { type: String,  default: "",           required: false }, // placeholder text shown when empty
        type:          { type: String as PropType<'text' | 'password' | 'email' | 'search' | 'tel' | 'url'>, default: "text", required: false }, // native input type

        // optional icon & compact mode
        icon:          { type: String,  default: "",     required: false },       // Iconify icon
        clearable:     { type: Boolean, default: false, required: false },        // shows a clear (x) button when not empty

        // input behavior props
        maxlength:      { type: Number, default: 64, required: false },           // max allowed input length, -1 = no limit
        allowedPattern: { type: RegExp, default: null, required: false },         // every character must match (e.g. /[a-z]/i), also applies to paste
        sanitize:       {                                                         // custom transform of the typed value
            type: Function as PropType<(value: string) => string>,
            default: null,
            required: false,
        },
    });

    // split fallthrough attributes between the root and the <input>
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const inputAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsText'); // given name or a unique fallback

    // Optional form field integration (vee-validate useField)
    const {
        value: inputValue, // reactive input value
        errorMessage,      // validation error message
        handleBlur,        // blur handler for validation trigger
    } = useField<string | number | null>(name, undefined, {
        initialValue: props.modelValue, // initialize field with v-model value
    });

    const inputField = ref<HTMLInputElement | null>(null); // reference to actual input element

    // ids used to link the label, description and error to the input
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

    const hasValue = computed(() => inputValue.value !== null && inputValue.value !== undefined && inputValue.value !== '');

    // Clears the value and keeps focus in the field
    function clear() {
        update('');
        inputField.value?.focus();
    }

    // Handles native input event (also called on compositionend)
    const handleInput = (event: Event) => {
        const value = sanitizeInputEvent(event, {
            allowedPattern: props.allowedPattern,
            sanitize: props.sanitize,
            maxlength: props.maxlength,
        });
        if (value !== null) update(value);
    };

    // Vue v-model emit definition
    const emit = defineEmits<{ (e: 'update:modelValue', value: string): void; }>();

    // Central update function (syncs local + parent state, setting the field value also validates)
    const update = function (value: string) {
        inputValue.value = value;
        emit('update:modelValue', value);
    }

    // Keep internal value in sync if parent changes modelValue externally
    watch(() => props.modelValue, (newValue) => {
        if (newValue !== inputValue.value) inputValue.value = newValue;
    });

    // Expose methods for parent components
    defineExpose({ update, focus: () => inputField.value?.focus() })
</script>

<template>
    <InputsHelpersInputWrapper :hint="hint" v-bind="rootAttrs" :input-id="name" :label="label" :description="description" :required="required"
        :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :errorPosition="errorPosition" :errorStyle="errorStyle" :slim="slim">

        <!-- LABEL SLOT -->
        <template v-if="$slots.label" #label> <slot name="label"/> </template>
        <template v-if="$slots.description" #description> <slot name="description"/> </template>
        <template v-if="$slots.below" #below> <slot name="below"/> </template>

        <!-- INPUT SLOT -->
        <template #input>
            <div @click="inputField?.focus()"
                class="relative flex-center pr-0.5 rounded-md overflow-hidden outline-none transition-300 backdrop-blur-sm"
                :class="[
                    slim ? 'h-7 gap-1.5 pl-1.5': 'h-12 gap-2 pl-3',

                    // error vs normal styles
                    !errorMessage
                        ? 'input-bg input-ring input-text focus-within-input-ring focus-within-input-text'
                        : 'input-bg-error input-ring-error input-text-error focus-within-input-ring-error focus-within-input-text-error',

                    // disabled state opacity
                    { 'opacity-25' : disabled },

                    // readonly visual state
                    { 'opacity-50' : readonly && !disabled },

                    // disable cursor for all children when disabled
                    { 'cursor-not-allowed *:cursor-not-allowed' : disabled && !readonly },

                    // force text cursor for readonly input
                    { '[&>input]:cursor-text' : readonly },
                ]">

                <!-- OPTIONAL ICON -->
                <div v-if="icon" class="flex-center"
                    :class="slim ? 'text-xl' : 'text-2xl'">
                    <Icon :name="icon"/>
                </div>

                <!-- TEXT INPUT FIELD (native placeholder, faded and hidden on focus) -->
                <input v-bind="inputAttrs" :name="name" :id="name" :type="type" ref="inputField"

                    :value="inputValue ?? ''"  :maxlength="maxlength >= 0 ? maxlength : undefined"
                    :disabled="disabled"       :readonly="readonly"
                    :placeholder="placeholder"

                    :aria-required="required || undefined"
                    :aria-invalid="!!errorMessage || undefined"
                    :aria-describedby="describedBy"

                    @input="handleInput" @compositionend="handleInput" @blur="handleBlur"

                    class="wh-full bg-transparent outline-none mt-px pr-1
                        placeholder:text-current placeholder:opacity-50 focus:placeholder:opacity-0
                        placeholder:transition-opacity placeholder:duration-300
                        [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    :class="[slim ? '' : '-mb-px']"/>

                <!-- CLEAR BUTTON -->
                <button v-if="clearable && hasValue && !disabled && !readonly" type="button" tabindex="-1"
                    :aria-label="$t('ui.text.clear')" @click.stop="clear"
                    class="flex-center shrink-0 opacity-50 hover:opacity-100 transition-300 cursor-pointer"
                    :class="slim ? 'text-base mr-1' : 'text-xl mr-2'">
                    <Icon name="tabler:x"/>
                </button>

                <!-- SUFFIX SLOT (unit, button, ...) -->
                <slot name="suffix"/>

            </div>
        </template>

    </InputsHelpersInputWrapper>
</template>
