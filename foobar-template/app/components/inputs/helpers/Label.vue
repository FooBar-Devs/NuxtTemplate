<!-- @version 2.0.0 (InputsHelpersLabel, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const props = defineProps({
        // label content
        label:                { type: String,  default: "",    required: false }, // main label text
        description:          { type: String,  default: "",    required: false }, // helper/description text

        // field state & size
        required:             { type: Boolean, default: false, required: false }, // shows required indicator (*)
        slim:                 { type: Boolean, default: false, required: false }, // compact input variant
        inputId:              { type: String,  default: "",    required: false }, // id of the input this label belongs to (sets for, and the description id)
        as:                   { type: String as PropType<'label' | 'span'>, default: "label", required: false }, // 'span' when already inside a <label> (no nested labels)

        // custom styling props
        descriptionClass:     { type: String,  default: "",    required: false }, // custom description classes
        descriptionMarkClass: { type: String,  default: "",    required: false }, // custom description required mark classes
    });

    const slots = useSlots();

    // text or slot content counts
    const hasLabel = computed(() => isNonEmptyString(props.label) || !!slots.label);
    const hasDescription = computed(() => isNonEmptyString(props.description) || !!slots.description);

    // only the label text is the <label> (the input's accessible name); the description is linked via aria-describedby
    const rootTag = computed(() => props.as === 'span' ? 'span' : 'div');
    const labelTag = computed(() => props.as === 'span' ? 'span' : 'label');
</script>

<template>
	<component :is="rootTag" v-if="hasLabel || hasDescription"
        class="font-bold relative transition-300"
        :class="slim ? 'text-xs' : 'text-sm'">

        <component :is="labelTag" v-if="hasLabel" :for="labelTag === 'label' && inputId ? inputId : undefined"
            class="relative"
            :class="hasDescription ? (slim ? '-bottom-0.5' : 'bottom-0') : ''">

            <!-- MAIN LABEL TEXT -->
            {{ label }}
            <slot name="label"/>

            <!-- REQUIRED MARK (when label exists); aria-hidden: inputs set aria-required -->
            <span v-if="required" aria-hidden="true"
                class="relative text-UI-error-light dark:text-UI-error-dark transition-300">
                <span class="text-lg absolute transition-300"
                    :class="slim ? '-top-1.75' : '-top-1.5'">*</span>
            </span>
        </component>

		<!-- DESCRIPTION / HELPER TEXT -->
		<div v-if="hasDescription" :id="inputId ? `${inputId}-description` : undefined"
            class="relative font-normal opacity-75 transition-300"
            :class="[
                descriptionClass,
                hasLabel ? (slim ? 'top-0.5' : 'top-0') : 'top-0.75'
            ]">

			{{ description }}
			<slot name="description"/>

			<!-- REQUIRED MARK (fallback when no label, only description) -->
			<span v-if="required && !hasLabel" aria-hidden="true"
                class="relative text-UI-error-light dark:text-UI-error-dark transition-300">
				<span class="text-lg absolute transition-300"
                    :class="[descriptionMarkClass, slim ? '-top-1.75' : '-top-1.25']">*</span>
			</span>

		</div>

	</component>
</template>
