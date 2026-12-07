<!-- @version 2.2.0 (InputsHelpersInputWrapper, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const props = defineProps({
        required:      { type: Boolean, default: false, required: false }, // marks field as required
        label:         { type: String,  default: "",    required: false }, // label text above input
        description:   { type: String,  default: "",    required: false }, // optional helper text under label
        hint:          { type: String,  default: "",    required: false }, // helper text under the input (same line as the error)
        hintAbsolute:  { type: Boolean, default: false, required: false }, // hint overlays below instead of pushing layout
        slim:          { type: Boolean, default: false, required: false }, // compact input variant
        inputId:       { type: String,  default: "",    required: false }, // id of the input: links label (for), description and error ids
        
        // error message props
        errorMessage:  { type: String,  default: "",    required: false }, // validation error message
        errorAbsolute: { type: Boolean, default: false, required: false }, // error message positioning mode
        messagesAbsolute: { type: Boolean, default: false, required: false }, // hint and error both overlay (= hintAbsolute + errorAbsolute)
        // position of error message relative to input (left or right)
        errorPosition: { type: String as PropType<ErrorPosition>, default: "right", required: false },
        // optional style override for error message container
        errorStyle:    { type: String, default: '', required: false },
        // style for the hint + error row, e.g. padding to keep it clear of something beside it (TextArea's outside counter)
        messagesStyle: { type: String, default: '', required: false },
    });
</script>

<template>
    <div class="relative flex flex-col gap-1 transition-300"
        :class="slim ? 'text-xs' : 'text-sm'">

        <!-- LABEL -->
        <InputsHelpersLabel :input-id="inputId" :label="label" :description="description" :required="required" :slim="slim">
            <!-- only forwarded when provided, so an empty slot does not render an empty label -->
            <template v-if="$slots.label" #label> <slot name="label"/> </template>
            <template v-if="$slots.description" #description> <slot name="description"/> </template>
        </InputsHelpersLabel>

        <slot name="input"/>

        <!-- HINT + ERROR MESSAGE (one line, opposite sides); #below slot = hint content -->
        <Transition name="fade" mode="out-in" appear>
            <InputsHelpersMessages v-if="hint || errorMessage" :input-id="inputId" :slim="slim" :hint="hint" :style="messagesStyle"
                :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                :error-position="errorPosition" :error-style="errorStyle">
                <template v-if="$slots.below" #hint> <slot name="below"/> </template>
            </InputsHelpersMessages>
        </Transition>

    </div>
</template>