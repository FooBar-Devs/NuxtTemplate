<script setup lang="ts">
    const props = defineProps({
        // label content
        label:                { type: String,  default: " ",   required: false }, // main label text (space means "empty")
        description:          { type: String,  default: " ",   required: false }, // helper/description text

        // field state & size
        required:             { type: Boolean, default: false, required: false }, // shows required indicator (*)
        slim:                 { type: Boolean, default: false, required: false }, // compact input variant

        // custom styling props
        descriptionClass:     { type: String,  default: "",    required: false }, // custom description classes
        descriptionMarkClass: { type: String,  default: "",    required: false }, // custom description required mark classes
    });
</script>

<template>
	<label v-if="isNonEmptyString(label) || isNonEmptyString(description)" 
        class="font-bold relative transition-300"
        :class="[
            slim ? 'text-xs' : 'text-sm'
        ]">

        <span class="relative"
            :class="[
                isNonEmptyString(description) ? (slim ? '-bottom-0.5' : 'bottom-0') : ''
            ]">
            <!-- MAIN LABEL TEXT -->
            {{ label }}

            <slot name="label"/>
        </span>

		<!-- REQUIRED MARK (when label exists) -->
		<span v-if="required && isNonEmptyString(label)" 
            class="relative text-TBD-error-light dark:text-TBD-error-dark transition-300">
            
			<span class="text-lg absolute transition-300"
                :class="slim ? '-top-1.75' : '-top-1.5'">*</span>

		</span>

		<!-- DESCRIPTION / HELPER TEXT -->
		<div v-if="isNonEmptyString(description)" 
            class="relative font-normal opacity-75 transition-300"
            :class="[
                descriptionClass,
                isNonEmptyString(label) ? (slim ? 'top-0.5' : 'top-0') : 'top-0.75'
            ]">

			{{ description }}

			<slot name="description"/>

			<!-- REQUIRED MARK (fallback when no label, only description) -->
			<span v-if="required && !isNonEmptyString(label)" 
                class="relative text-TBD-error-light dark:text-TBD-error-dark transition-300">

				<span class="text-lg absolute transition-300"
                    :class="[descriptionMarkClass, slim ? '-top-1.75' : '-top-1.25']">*</span>
                
			</span>

		</div>
        
	</label>
</template>