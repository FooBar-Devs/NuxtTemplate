<script setup lang="ts">
    const props = defineProps({
        inputId:       { type: String,  default: "",    required: false }, // id of the input: hint gets <inputId>-hint, error <inputId>-error
        slim:          { type: Boolean, default: false, required: false }, // input size variant

        // hint (text or #hint slot)
        hint:          { type: String,  default: "",    required: false }, // helper text under the input

        // error message
        errorMessage:  { type: String,  default: "",    required: false }, // validation error message
        errorAbsolute: { type: Boolean, default: false, required: false }, // error overlays below instead of pushing layout
        errorPosition: { type: String as PropType<errorPositions>, default: "right", required: false }, // error side, the hint takes the other side
        errorStyle:    { type: String,  default: "",    required: false }, // optional style override for the error container
    });

    const slots = useSlots();

    const hasHint = computed(() => isNonEmptyString(props.hint) || !!slots.hint);
    const hintPosition = computed(() => props.errorPosition === 'left' ? 'right' : 'left');
</script>

<template>
    <!-- hint and error share one line on opposite sides (not positioned, so an absolute error still anchors to the field) -->
    <div class="flex items-start gap-2" :class="[
            { 'flex-row-reverse' : errorPosition === 'left' },
        ]">

        <!-- HINT (shrinks to half while an error is shown) -->
        <InputsHelpersHint v-if="hasHint" :id="inputId ? `${inputId}-hint` : undefined"
            :hint="hint" :slim="slim" :position="hintPosition"
            class="min-w-0 transition-[max-width] duration-300"
            :class="errorMessage && !errorAbsolute ? 'max-w-1/2' : 'max-w-full'">
            <slot name="hint"/>
        </InputsHelpersHint>

        <!-- ERROR MESSAGE -->
        <InputsHelpersErrorMessage :id="inputId ? `${inputId}-error` : undefined" class="flex-1 min-w-0"
            :class="[
                // absolute error: pulled up 4px, except below a hint (sits 4px lower there, clear of the hint)
                { '-mt-1' : errorAbsolute && !hasHint },
            ]"
            :error-message="errorMessage" :error-absolute="errorAbsolute"
            :error-position="errorPosition" :error-style="errorStyle" :slim="slim"/>

    </div>
</template>
