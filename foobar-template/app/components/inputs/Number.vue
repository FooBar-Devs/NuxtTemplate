<!-- @version 1.4.0 (InputsNumber, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';

    // attributes (aria-*, data-*, @keydown, ...) go to the <input>; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value
        modelValue: { type: [Number, null] as PropType<number | null>, default: 0, required: false },

        // form field props
        name:          { type: String,  default: "",           required: false }, // input name/id (also used for form + validation)
        placeholder:   { type: String,  default: "",           required: false }, // placeholder text shown when empty (null)

        // optional icon & compact mode
        icon: { type: String, default: "", required: false },                     // Iconify icon
        sideArrows: { type: Boolean, default: false, required: false },           // arrows left (decrease) and right (increase) of a centered number

        // number input behavior props
        min:            { type: Number,  default: null,  required: false },       // minimum allowed value
        max:            { type: Number,  default: null,  required: false },       // maximum allowed value
        increment:      { type: Number,  default: 1,     required: false },       // step for wheel, arrow keys and arrow buttons
        shiftIncrement: { type: Number,  default: null,  required: false },       // finer step while Shift is held (null = increment / 10)
        altIncrement:   { type: Number,  default: null,  required: false },       // bigger step while Alt is held and for PageUp/PageDown (null = increment * 10)
        round:          { type: Number,  default: 2,     required: false },       // decimals to round to, -1 = no rounding
        maxDecimals:    { type: Number,  default: -1,    required: false },       // max decimals that can be typed or kept (truncated), -1 = unlimited
        preventNull:    { type: Boolean, default: true,  required: false },       // prevents the input from being empty (null), becomes 0 instead
    });

    // split fallthrough attributes between the root and the <input>
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const inputAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsNumber'); // given name or a unique fallback

    // Optional form field integration (vee-validate useField)
    const {
        value: inputValue, // reactive input value (always a number or null)
        errorMessage,      // validation error message
        handleBlur,        // blur handler for validation trigger
    } = useField<number | null>(name, undefined, {
        initialValue: props.modelValue,
    });

    const inputField = ref<HTMLInputElement | null>(null); // reference to actual input element

    // ------------------------------------------------------------------ number helpers

    // number of decimals of a value (handles exponent notation such as 1e-7)
    const decimalsOf = (value: number) => {
        if (!Number.isFinite(value)) return 0;
        const [mantissa = '', exponent = '0'] = value.toString().toLowerCase().split('e');
        const decimals = (mantissa.split('.')[1] ?? '').length - Number(exponent);
        return Math.max(0, decimals);
    };

    // Moves the decimal point by `places` through the string form, so there is no float error (1.005 -> 100.5)
    // and numbers already written in exponent form (1e-7, 1e21) stay valid
    const shiftDecimal = (value: number, places: number) => {
        const [mantissa = '0', exponent = '0'] = value.toString().toLowerCase().split('e');
        return Number(`${mantissa}e${Number(exponent) + places}`);
    };

    // Rounds to a number of decimals (also removes floating point noise like 0.30000000000000004)
    const roundTo = (value: number, decimals: number) =>
        Number.isFinite(value) ? shiftDecimal(Math.round(shiftDecimal(value, decimals)), -decimals) : value;

    // Cuts extra decimals without rounding (maxDecimals)
    const truncateTo = (value: number, decimals: number) =>
        Number.isFinite(value) ? shiftDecimal(Math.trunc(shiftDecimal(value, decimals)), -decimals) : value;

    // Applies rounding (round) and the decimal limit (maxDecimals)
    const applyPrecision = (value: number) => {
        let result = value;
        if (props.round >= 0) result = roundTo(result, props.round);
        if (props.maxDecimals >= 0) result = truncateTo(result, props.maxDecimals);
        return result;
    };

    // min/max, swapped if given the wrong way round
    const bounds = computed(() => {
        const { min, max } = props;
        if (min !== null && max !== null && min > max) {
            if (import.meta.dev) console.warn(`[InputsNumber:${name.value}] min (${min}) is greater than max (${max}), swapping them.`);
            return { min: max, max: min };
        }
        return { min, max };
    });

    // Keeps the value within min/max
    const clamp = (value: number) => {
        let result = value;
        if (bounds.value.max !== null) result = Math.min(result, bounds.value.max);
        if (bounds.value.min !== null) result = Math.max(result, bounds.value.min);
        return result;
    };

    // Text shown for a value
    const format = (value: number | null) => value === null || value === undefined ? '' : String(value);

    // ------------------------------------------------------------------ step & modifiers

    type Modifiers = { shiftKey?: boolean; altKey?: boolean };

    // smallest step that still survives rounding
    const smallestStep = computed(() => props.round >= 0 ? Math.pow(10, -props.round) : 0);

    // Step for the given modifier keys: Shift = finer, Alt = bigger
    const stepFor = ({ shiftKey, altKey }: Modifiers = {}) => {
        if (shiftKey) return Math.max(props.shiftIncrement ?? props.increment / 10, smallestStep.value);
        if (altKey) return props.altIncrement ?? props.increment * 10;
        return props.increment;
    };

    // Calculates and applies the next number value
    const updateValue = (increase: boolean, modifiers: Modifiers = {}) => {
        const current = inputValue.value ?? 0;
        const { min, max } = bounds.value;

        if (increase && max !== null && current >= max) return;
        if (!increase && min !== null && current <= min) return;

        const step = stepFor(modifiers);
        // rounding to the decimals of value and step removes floating point noise, also when round is -1
        const precision = Math.min(12, Math.max(decimalsOf(current), decimalsOf(step)));
        update(roundTo(increase ? current + step : current - step, precision));
    };

    // ------------------------------------------------------------------ wheel (only while focused)

    const onWheel = (event: WheelEvent) => {
        if (props.disabled || props.readonly || document.activeElement !== inputField.value) return; // page scrolls normally
        // with Shift some browsers report the wheel as horizontal
        const delta = event.deltaY || event.deltaX;
        if (!delta) return;
        event.preventDefault();
        updateValue(delta < 0, event);
    };

    // ------------------------------------------------------------------ held arrow buttons

    let holdToken = 0;                              // changes on every start/stop, so only one loop runs
    const holdModifiers: Modifiers = {};            // live Shift/Alt state while holding

    const trackModifiers = (event: KeyboardEvent) => {
        holdModifiers.shiftKey = event.shiftKey;
        holdModifiers.altKey = event.altKey;
    };

    const stopHold = () => {
        holdToken++;
        window.removeEventListener('pointerup', stopHold);
        window.removeEventListener('pointercancel', stopHold);
        window.removeEventListener('blur', stopHold);
        window.removeEventListener('keydown', trackModifiers);
        window.removeEventListener('keyup', trackModifiers);
    };

    // Steps once, then repeats while the pointer is held, speeding up to one step per frame
    const startHold = async (increase: boolean, event: PointerEvent) => {
        if (props.disabled || props.readonly || event.button !== 0) return;

        stopHold();
        const token = holdToken;
        trackModifiers(event as unknown as KeyboardEvent);
        window.addEventListener('pointerup', stopHold);
        window.addEventListener('pointercancel', stopHold);
        window.addEventListener('blur', stopHold);
        window.addEventListener('keydown', trackModifiers);
        window.addEventListener('keyup', trackModifiers);

        inputField.value?.focus(); // so the wheel and arrow keys keep working afterwards
        commitDraft();
        updateValue(increase, holdModifiers);

        await wait(0.3); // delay before repeating
        let interval = 150;
        while (token === holdToken) {
            updateValue(increase, holdModifiers);
            await wait(interval / 1000);
            interval = Math.max(16, interval * 0.85);
        }
    };

    onBeforeUnmount(stopHold);

    // ------------------------------------------------------------------ typing

    // text being typed; null when the field shows the formatted value
    const draft = ref<string | null>(null);
    const displayValue = computed(() => draft.value ?? format(inputValue.value));

    // Cleans typed text: comma becomes a dot, only digits, one dot and a leading minus, decimals limited
    const sanitize = (text: string) => {
        let result = text.replace(/,/g, '.').replace(/[^\d.-]/g, '');
        const negative = result.startsWith('-') && (bounds.value.min === null || bounds.value.min < 0);
        result = result.replace(/-/g, '');

        const dot = result.indexOf('.');
        if (dot !== -1) {
            let fraction = result.slice(dot + 1).replace(/\./g, '');
            if (props.maxDecimals >= 0) fraction = fraction.slice(0, props.maxDecimals);
            result = props.maxDecimals === 0 ? result.slice(0, dot) : `${result.slice(0, dot)}.${fraction}`;
        }
        return (negative ? '-' : '') + result;
    };

    // Parses typed text; null while it is not a number yet ("", "-", ".")
    const parse = (text: string) => /\d/.test(text) ? Number(text) : null;

    // Handles native input event: keeps the typed text (e.g. "1." while writing 1.5) and emits the value
    const handleInput = (event: Event) => {
        const input = event.target as HTMLInputElement;
        const raw = input.value;
        const cleaned = sanitize(raw);

        // keep the caret in place when characters were changed or removed
        if (cleaned !== raw) {
            const caret = Math.max(0, (input.selectionStart ?? raw.length) - (raw.length - cleaned.length));
            input.value = cleaned;
            input.setSelectionRange(caret, caret);
        }

        draft.value = cleaned;

        const value = parse(cleaned);
        if (value !== null) update(value, true);
        else if (cleaned === '' && !props.preventNull) update(null, true);
    };

    // Applies the typed text and shows the final (rounded, clamped) value
    const commitDraft = () => {
        if (draft.value === null) return;
        const value = parse(draft.value);
        draft.value = null;
        if (value !== null) update(value);
        else update(props.preventNull ? clamp(0) : null);
    };

    const onBlur = (event: Event) => {
        commitDraft();
        handleBlur(event);
    };

    // Arrows step (Shift finer, Alt bigger), PageUp/PageDown big step, Home/End min/max, Enter applies the text
    const onKeydown = (event: KeyboardEvent) => {
        if (props.disabled || props.readonly) return;

        switch (event.key) {
            case 'ArrowUp':
            case 'ArrowDown':
                event.preventDefault();
                commitDraft();
                updateValue(event.key === 'ArrowUp', event);
                break;
            case 'PageUp':
            case 'PageDown':
                event.preventDefault();
                commitDraft();
                updateValue(event.key === 'PageUp', { altKey: true });
                break;
            case 'Home':
            case 'End': {
                const target = event.key === 'Home' ? bounds.value.min : bounds.value.max;
                if (target === null) return; // keep normal caret movement
                event.preventDefault();
                draft.value = null;
                update(target);
                break;
            }
            case 'Enter':
                commitDraft();
                break;
        }
    };

    // ------------------------------------------------------------------ v-model

    // Vue v-model emit definition
    const emit = defineEmits<{
        (e: 'update:modelValue', value: number | null): void;
        (e: 'watch', value: number | null): void; // fired once per value change, also for parent changes
    }>();

    // Central update function (syncs local + parent state, setting the field value also validates).
    // keepDraft: called while typing, so the typed text stays as it is (e.g. "1." or "-")
    const update = function (value: number | null, keepDraft = false) {
        const newValue = value === null || Number.isNaN(value) ? null : clamp(applyPrecision(value));
        const changed = newValue !== inputValue.value;

        inputValue.value = newValue;
        if (newValue !== props.modelValue) emit('update:modelValue', newValue);
        if (changed) emit('watch', newValue);

        // stepping while focused replaces the typed text with the new value
        if (!keepDraft && draft.value !== null) draft.value = format(newValue);
    };

    // Keep internal value in sync if parent changes modelValue externally (own emits are already in sync)
    watch(() => props.modelValue, (newValue) => {
        if (newValue === inputValue.value) return;
        inputValue.value = newValue;
        emit('watch', newValue);
    });

    // Clamp/round the initial value; emits only when that changed it
    onMounted(() => update(props.modelValue));

    // ids used to link the description and error to the input
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

    // Expose methods for parent components
    defineExpose({ update, focus: () => inputField.value?.focus() });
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
            <div @click="inputField?.focus()" @wheel="onWheel"
                class="relative flex-center rounded-md outline-none transition-300 backdrop-blur-sm"
                :class="[
                    slim ? 'h-7 gap-1.5' : 'h-12 gap-2',
                    sideArrows ? (slim ? 'px-0.5' : 'px-1') : (slim ? 'pl-1.5' : 'pl-3'),

                    // error vs normal styles
                    !errorMessage
                        ? 'input-bg input-ring input-text focus-within-input-ring focus-within-input-text'
                        : 'input-bg-error input-ring-error input-text-error focus-within-input-ring-error focus-within-input-text-error',

                    // disabled state opacity
                    { 'opacity-25': disabled },

                    // readonly visual state
                    { 'opacity-50': readonly && !disabled },

                    // disable cursor for all children when disabled
                    { 'cursor-not-allowed *:cursor-not-allowed': disabled && !readonly },

                    // force text cursor for readonly input
                    { '[&>input]:cursor-text': readonly },
                ]">

                <!-- OPTIONAL ICON -->
                <div v-if="icon && !sideArrows" class="flex-center"
                    :class="slim ? 'text-xl' : 'text-2xl'">
                    <Icon :name="icon"/>
                </div>

                <!-- SIDE ARROW: DECREASE -->
                <button v-if="sideArrows" type="button" tabindex="-1" aria-hidden="true"
                    class="flex-center shrink-0 cursor-pointer touch-none transition-300 hover:text-UI-primary-light/75 dark:hover:text-UI-primary-dark"
                    :class="[
                        slim ? 'text-lg' : 'text-2xl',
                        { 'pointer-events-none': disabled || readonly },
                        errorMessage ? '' : 'text-UI-text-dark/75 dark:text-UI-text-light/50',
                    ]"
                    @pointerdown.prevent="startHold(false, $event)" @mousedown.prevent>
                    <Icon name="tabler:chevron-left"/>
                </button>

                <!-- NUMBER INPUT FIELD (native placeholder, faded and hidden on focus) -->
                <input v-bind="inputAttrs" :name="name" :id="name" type="text" inputmode="decimal" autocomplete="off" ref="inputField"

                    :value="displayValue"
                    :disabled="disabled" :readonly="readonly"
                    :placeholder="placeholder"

                    role="spinbutton"
                    :aria-valuenow="inputValue ?? undefined"
                    :aria-valuemin="bounds.min ?? undefined"
                    :aria-valuemax="bounds.max ?? undefined"
                    :aria-required="required || undefined"
                    :aria-invalid="!!errorMessage || undefined"
                    :aria-describedby="describedBy"

                    @input="handleInput" @blur="onBlur" @keydown="onKeydown"

                    class="wh-full min-w-0 bg-transparent outline-none mt-px transition-300
                        placeholder:text-current placeholder:opacity-50 focus:placeholder:opacity-0
                        placeholder:transition-opacity placeholder:duration-300"
                    :class="[
                        slim ? '' : '-mb-px',
                        sideArrows ? 'text-center' : ['text-right', slim ? 'pr-6' : 'pr-9'],
                    ]"/>

                <!-- SIDE ARROW: INCREASE -->
                <button v-if="sideArrows" type="button" tabindex="-1" aria-hidden="true"
                    class="flex-center shrink-0 cursor-pointer touch-none transition-300 hover:text-UI-primary-light/75 dark:hover:text-UI-primary-dark"
                    :class="[
                        slim ? 'text-lg' : 'text-2xl',
                        { 'pointer-events-none': disabled || readonly },
                        errorMessage ? '' : 'text-UI-text-dark/75 dark:text-UI-text-light/50',
                    ]"
                    @pointerdown.prevent="startHold(true, $event)" @mousedown.prevent>
                    <Icon name="tabler:chevron-right"/>
                </button>

                <!-- NUMBER ARROWS (pointer events: mouse, pen and touch; mousedown.prevent keeps focus in the input) -->
                <div v-if="!sideArrows" aria-hidden="true" class="absolute right-0 pt-px flex flex-col items-end justify-center transition-300"
                    :class="[
                        { 'pointer-events-none': disabled || readonly },
                        slim ? 'pr-1 gap-0.75 text-base' : 'pr-1.25 gap-1 text-2xl',
                        errorMessage ? '' : 'text-UI-text-dark/75 dark:text-UI-text-light/50',
                    ]">

                    <!-- UP ARROW -->
                    <Icon name="tabler:chevron-left"
                        class="rotate-90 -mb-1 cursor-pointer touch-none transition-300 hover:text-UI-primary-light/75 dark:hover:text-UI-primary-dark"
                        @pointerdown.prevent="startHold(true, $event)" @mousedown.prevent/>

                    <!-- DOWN ARROW -->
                    <Icon name="tabler:chevron-right"
                        class="rotate-90 -mt-1 cursor-pointer touch-none transition-300 hover:text-UI-primary-light/75 dark:hover:text-UI-primary-dark"
                        @pointerdown.prevent="startHold(false, $event)" @mousedown.prevent/>

                </div>

            </div>
        </template>

    </InputsHelpersInputWrapper>
</template>
