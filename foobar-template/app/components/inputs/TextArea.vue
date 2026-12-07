<!-- @version 1.4.0 (InputsTextArea, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';

    // attributes (autocomplete, @keydown, aria-*, ...) go to the <textarea>; class/style stay on the root
    defineOptions({ inheritAttrs: false });

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value
        modelValue:    { type: String, default: "", required: false },

        // form field props
        name:          { type: String,  default: "",           required: false }, // textarea name/id
        placeholder:   { type: String,  default: "",           required: false }, // placeholder text shown when empty

        // optional counter & compact mode
        showCounter:    { type: Boolean, default: true,   required: false },      // show character counter
        outsideCounter: { type: Boolean, default: false,  required: false },      // show character counter outside input

        // textarea sizing props
        height:      { type: Number,  default: 100,   required: false },          // starting height (ignored with autoGrow)
        minheight:   { type: Number,  default: 0,     required: false },          // min height, 0 = one row (28px slim / 48px)
        maxheight:   { type: Number,  default: -1,    required: false },          // max height, -1 = no limit
        minLines:    { type: Number,  default: 0,     required: false },          // min height in text lines (overrides minheight), 0 = unused
        maxLines:    { type: Number,  default: -1,    required: false },          // max height in text lines (overrides maxheight), -1 = unused
        autoGrow:    { type: Boolean, default: false, required: false },          // grows with the content between the min and max height

        // textarea behavior props
        maxlength:      { type: Number, default: 300, required: false  },         // max allowed input length, -1 = no limit (hides the counter)
        warnAt:         { type: Number, default: 0.8, required: false  },         // counter turns red past this share of maxlength (0-1), -1 = never
        allowedPattern: { type: RegExp, default: null, required: false },         // every character must match (e.g. /[a-z\s]/i), also applies to paste
        sanitize:       {                                                         // custom transform of the typed value
            type: Function as PropType<(value: string) => string>,
            default: null,
            required: false,
        },
    });

    // split fallthrough attributes between the root and the <textarea>
    const attrs = useAttrs();
    const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
    const textareaAttrs = computed(() => {
        const { class: _class, style: _style, ...rest } = attrs;
        return rest;
    });

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsTextArea'); // given name or a unique fallback

    // Optional form field integration (vee-validate useField)
    const {
        value: inputValue, // reactive input value
        errorMessage,      // validation error message
        handleBlur,        // blur handler for validation trigger
    } = useField<string | null>(name, undefined, {
        initialValue: props.modelValue, // initialize field with v-model value
    });

    // ids used to link the description and error to the textarea
    const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
    const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
    const slots = useSlots();
    const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
    const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

    // current length (safe for null values) and whether the counter is shown
    const valueLength = computed(() => (inputValue.value ?? '').length);
    const hasCounter = computed(() => props.maxlength > 0 && props.showCounter);
    const nearLimit = computed(() => props.maxlength > 0 && props.warnAt >= 0 && valueLength.value > props.maxlength * props.warnAt);
    const atLimit = computed(() => props.maxlength > 0 && valueLength.value >= props.maxlength);

    const { t } = useI18n();
    // screen reader message, only changes when a threshold is crossed (not on every keystroke)
    const limitMessage = computed(() =>
        atLimit.value ? t('ui.textarea.atLimit') : nearLimit.value ? t('ui.textarea.nearLimit') : ''
    );

    // Handles native textarea input event (also called on compositionend)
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

    const inputField = ref<HTMLTextAreaElement | null>(null); // reference to actual textarea element
    const boxRef = ref<HTMLDivElement | null>(null);           // field box (sized element)

    const counterRef = ref<HTMLDivElement | null>(null); // reference to character counter element (for outside counter positioning)

    // Reactive rendered width of the outside counter (border-box, so padding is included); 0 while it is not rendered
    const { width: counterWidth } = useElementSize(counterRef, undefined, { box: 'border-box' });

    // the outside counter sits under the field's right edge: keep the hint + error row clear of it.
    // The whole row is padded (a max-width on the error alone does nothing once a hint takes part of the row).
    // An absolute error needs no offset: it is placed below the counter anyway.
    const counterSpace = computed(() => props.outsideCounter && hasCounter.value ? counterWidth.value + 6 : 0);
    const messagesStyle = computed(() => counterSpace.value ? `padding-right: ${counterSpace.value}px;` : '');

    // line metrics of the textarea (line height + vertical padding), measured from its computed style
    const lineMetrics = ref({ lineHeight: 20, padding: 24 });

    function measureLines() {
        const field = inputField.value;
        if (!field) return;

        const style = getComputedStyle(field);
        const lineHeight = parseFloat(style.lineHeight);
        lineMetrics.value = {
            lineHeight: Number.isNaN(lineHeight) ? parseFloat(style.fontSize) * 1.2 : lineHeight, // 'normal' fallback
            padding: parseFloat(style.paddingTop) + parseFloat(style.paddingBottom),
        };
    }

    // box height that fits the given number of text lines
    const linesToPx = (lines: number) => lines * lineMetrics.value.lineHeight + lineMetrics.value.padding;

    // sizing: lines win over px; without either the minimum is one row so the box can not be resized away
    const minHeightPx = computed(() =>
        props.minLines > 0 ? linesToPx(props.minLines)
        : props.minheight > 0 ? props.minheight
        : (props.slim ? 28 : 48)
    );
    const maxHeightPx = computed(() =>
        props.maxLines > 0 ? Math.max(linesToPx(props.maxLines), minHeightPx.value)
        : props.maxheight > 0 ? props.maxheight
        : Infinity
    );

    // remeasure when anything that changes font size or padding changes
    watch([() => props.slim, hasCounter, () => props.outsideCounter], () => nextTick(measureLines));
    onMounted(measureLines);
    const autoHeight = ref<number | null>(null);

    // Measures the content height and fits the box to it (autoGrow)
    function fitToContent() {
        const field = inputField.value;
        if (!props.autoGrow || !field) return;

        // collapse temporarily so scrollHeight is the content height, not the stretched height
        const { height, minHeight } = field.style;
        field.style.minHeight = '0';
        field.style.height = '0';
        const contentHeight = field.scrollHeight;
        field.style.height = height;
        field.style.minHeight = minHeight;

        autoHeight.value = Math.min(Math.max(contentHeight, minHeightPx.value), maxHeightPx.value);
    }

    // refit when the value, width or limits change
    const { width: boxWidth } = useElementSize(boxRef);
    watch([inputValue, boxWidth, minHeightPx, maxHeightPx, () => props.autoGrow, () => props.slim],
        () => nextTick(fitToContent), { immediate: true });

    // height the user dragged the box to (manual resize); Vue re-applies the whole style object on every
    // render, so without remembering it the box would snap back to `height` on the next keystroke
    const manualHeight = ref<number | null>(null);
    watch(() => props.height, () => manualHeight.value = null); // a new height prop wins again

    const appliedHeight = computed(() =>
        props.autoGrow && autoHeight.value !== null ? autoHeight.value : (manualHeight.value ?? props.height)
    );

    // the browser writes the dragged size into the inline style; pick it up when it differs from ours
    useResizeObserver(boxRef, () => {
        if (props.autoGrow || !boxRef.value) return;
        const inline = parseFloat(boxRef.value.style.height);
        if (!Number.isNaN(inline) && Math.abs(inline - appliedHeight.value) > 0.5) manualHeight.value = inline;
    });

    const boxStyle = computed(() => ({
        minHeight: `${minHeightPx.value}px`,
        maxHeight: Number.isFinite(maxHeightPx.value) ? `${maxHeightPx.value}px` : 'none',
        height: `${appliedHeight.value}px`,
    }));

    // Keep internal value in sync if parent changes modelValue externally
    watch(() => props.modelValue, (newValue) => {
        if (newValue !== inputValue.value) inputValue.value = newValue;
    });

    // Expose methods for parent components
    defineExpose({ update, focus: () => inputField.value?.focus() })
</script>

<template>
    <InputsHelpersInputWrapper :hint="hint" v-bind="rootAttrs" :input-id="name" :label="label" :description="description" :required="required"
        :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :errorPosition="errorPosition" :slim="slim"
        :errorStyle="errorStyle" :messages-style="messagesStyle">

        <!-- LABEL SLOT -->
        <template v-if="$slots.label" #label> <slot name="label"/> </template>
        <template v-if="$slots.description" #description> <slot name="description"/> </template>
        <template v-if="$slots.below" #below> <slot name="below"/> </template>

        <!-- INPUT SLOT -->
        <template #input>
            <div class="relative">
                <div ref="boxRef" @click="inputField?.focus()"
                    class="relative flex z-1 rounded-md rounded-br-none overflow-hidden outline-none transition-colors duration-300 scrollbar-none backdrop-blur-sm"
                    :class="[
                        // manual resizing only without autoGrow
                        autoGrow ? 'resize-none' : 'resize-y',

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
                        { '[&>textarea]:cursor-text' : readonly },
                    ]"
                    :style="boxStyle">

                    <!-- MAX LENGTH COUNTER INSIDE -->
                    <div v-if="hasCounter && !outsideCounter" aria-hidden="true"
                        class="absolute text-2xs py-px px-1 rounded transition-300 bottom-0.5 right-2 backdrop-blur-sm"
                        :class="{ 'text-UI-error-light dark:text-UI-error-dark font-bold' : nearLimit }">
                        <span class="opacity-50">{{ valueLength }} / {{ maxlength }}</span>
                    </div>

                    <!-- TEXTAREA FIELD -->
                    <textarea v-bind="textareaAttrs" :name="name" :id="name" ref="inputField"

                        :value="inputValue ?? ''"  :maxlength="maxlength >= 0 ? maxlength : undefined"
                        :disabled="disabled"       :readonly="readonly"
                        :placeholder="placeholder"

                        :aria-required="required || undefined"
                        :aria-invalid="!!errorMessage || undefined"
                        :aria-describedby="describedBy"

                        @input="handleInput" @compositionend="handleInput" @blur="handleBlur"

                        class="min-h-full px-2.5 pt-2 w-full bg-transparent outline-none resize-none
                            placeholder:text-current placeholder:opacity-50 focus:placeholder:opacity-0
                            placeholder:transition-opacity placeholder:duration-300"
                        :class="!outsideCounter && hasCounter ? 'pb-4' : 'pb-2'"/>

                    <!-- LIMIT ANNOUNCEMENT (screen readers only) -->
                    <span class="sr-only" aria-live="polite">{{ limitMessage }}</span>

                </div>

                <!-- MAX LENGTH COUNTER OUTSIDE: hangs from the field's bottom edge (top-full), so it stays attached whatever
                    its own height is (font, text size, browser zoom); -mt-px lays its top ring line over the field's bottom one -->
                <div v-if="hasCounter && outsideCounter" ref="counterRef" aria-hidden="true"
                    class="absolute text-2xs px-1.5 transition-300 right-0 top-full -mt-px rounded-b-md"
                    :class="[
                        slim ? 'pt-0.5 pb-0.5' : 'py-px',

                        // error vs normal styles
                        !errorMessage
                            ? 'input-bg input-ring input-text'
                            : 'input-bg-error input-ring-error input-text-error',

                        // near-limit warning
                        { 'text-UI-error-light! dark:text-UI-error-dark! font-bold' : nearLimit },

                        // disabled state opacity
                        { 'opacity-25' : disabled },

                        // readonly visual state
                        { 'opacity-50' : readonly && !disabled },
                    ]">
                    <span class="opacity-50">{{ valueLength }} / {{ maxlength }}</span>
                </div>
            </div>
            
        </template>

    </InputsHelpersInputWrapper>
</template>