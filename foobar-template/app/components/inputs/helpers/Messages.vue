<!-- @version 1.1.1 (InputsHelpersMessages, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const props = defineProps({
        inputId:       { type: String,  default: "",    required: false }, // id of the input: hint gets <inputId>-hint, error <inputId>-error
        slim:          { type: Boolean, default: false, required: false }, // input size variant

        // hint (text or #hint slot)
        hint:          { type: String,  default: "",    required: false }, // helper text under the input
        hintAbsolute:  { type: Boolean, default: false, required: false }, // hint overlays below instead of pushing layout

        // error message
        errorMessage:  { type: String,  default: "",    required: false }, // validation error message
        errorAbsolute: { type: Boolean, default: false, required: false }, // error overlays below instead of pushing layout
        errorPosition: { type: String as PropType<ErrorPosition>, default: "right", required: false }, // error side, the hint takes the other side
        errorStyle:    { type: String,  default: "",    required: false }, // optional style override for the error container

        // both
        messagesAbsolute: { type: Boolean, default: false, required: false }, // hint and error both overlay (= hintAbsolute + errorAbsolute)
    });

    const slots = useSlots();

    const hasHint = computed(() => isNonEmptyString(props.hint) || !!slots.hint);
    const hasError = computed(() => isNonEmptyString(props.errorMessage));
    const hintPosition = computed(() => props.errorPosition === 'left' ? 'right' : 'left');

    const hintAbs = computed(() => props.hintAbsolute || props.messagesAbsolute);
    const errorAbs = computed(() => props.errorAbsolute || props.messagesAbsolute);

    // hint and error visible on the same line: each gets half (in flow: the hint shrinks; absolute: both are capped)
    const sharing = computed(() => hasHint.value && !!props.errorMessage);
</script>

<template>
    <!-- hint and error share one line on opposite sides (not positioned, so absolute ones still anchor to the field).
         An absolute message sits right under the field when the other one is absolute too (or absent),
         otherwise below the in-flow one (clear of it). -->
    <div class="flex items-start gap-2" :class="[
            { 'flex-row-reverse' : errorPosition === 'left' },
        ]">

        <!-- HINT -->
        <InputsHelpersHint v-if="hasHint" :id="inputId ? `${inputId}-hint` : undefined"
            :hint="hint" :hint-absolute="hintAbs" :slim="slim" :position="hintPosition"
            class="min-w-0 transition-[max-width] duration-300"
            :class="hintAbs
                ? [(!hasError || errorAbs) && '-mt-1', sharing && errorAbs ? 'max-w-[calc(50%-0.75rem)]' : 'max-w-[calc(100%-0.75rem)]']
                : (sharing && !errorAbs ? 'max-w-1/2' : 'max-w-full')">
            <slot name="hint"/>
        </InputsHelpersHint>

        <!-- ERROR MESSAGE -->
        <InputsHelpersErrorMessage v-if="hasError" :id="inputId ? `${inputId}-error` : undefined" class="flex-1 min-w-0"
            :class="errorAbs && [
                (!hasHint || hintAbs) && '-mt-1',
                sharing && hintAbs && 'max-w-[calc(50%-0.75rem)]',
            ]"
            :error-message="errorMessage" :error-absolute="errorAbs"
            :error-position="errorPosition" :error-style="errorStyle" :slim="slim"/>

    </div>
</template>
