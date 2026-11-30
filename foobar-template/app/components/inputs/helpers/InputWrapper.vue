<script setup lang="ts">
    const props = defineProps({
        required:      { type: Boolean, default: false, required: false }, // marks field as required
        label:         { type: String,  default: "",    required: false }, // label text above input
        description:   { type: String,  default: "",    required: false }, // optional helper text under label
        slim:          { type: Boolean, default: false, required: false }, // compact input variant
        
        // error message props
        errorMessage:  { type: String,  default: "",    required: false }, // validation error message
        errorAbsolute: { type: Boolean, default: false, required: false }, // error message positioning mode
        // position of error message relative to input (left or right)
        errorPosition: { type: String as PropType<errorPositions>, default: "right", required: false },
        // optional style override for error message container
        errorStyle:    { type: String, default: '', required: false },
    });
</script>

<template>
    <div class="relative flex flex-col gap-1 mb-1 transition-300" 
        :class="[
            // text size depending on input size variant
            {'text-xs' : slim},

            // spacing adjustment when no label or description exists
            { 'mb-1' : !isNonEmptyString(label) && !isNonEmptyString(description) },
        ]">

        <!-- LABEL -->
        <InputsHelpersLabel :label="label" :description="description" :required="required" :slim="slim">
            <template #label> <slot name="label"/> </template>
            <template #description> <slot name="description"/> </template>
        </InputsHelpersLabel>

        <slot name="input"/>

        <!-- ERROR MESSAGE -->
        <InputsHelpersErrorMessage :error-message="errorMessage" :error-absolute="errorAbsolute" :errorPosition="errorPosition" :errorStyle="errorStyle" :slim="slim" />

    </div>
</template>