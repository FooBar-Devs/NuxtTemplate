<script setup lang="ts">
    const props = defineProps({
        // collapse behaviour
        collapsable:   { type: Boolean, default: false, required: false }, // shows a collapse button and enables collapsing
        vertical:      { type: Boolean, default: false, required: false }, // collapses height instead of width

        // styling
        expandedClass: { type: String,  default: "",    required: false }, // classes applied while the block is expanded
        rounded:       { type: Boolean, default: true,  required: false }, // rounded corners
        shadow:        { type: Boolean, default: true,  required: false }, // drop shadow
    });

    // current collapsed state
    const collapse = ref(false);

    // Sets the collapsed state, or toggles it when no value is given
    const triggerCollapse = (value: boolean = !collapse.value) => {
        collapse.value = value;
    };

    defineExpose({ triggerCollapse });
</script>

<template>
    <!-- BLOCK WRAPPER -->
    <div class="relative flex p-8 overflow-hidden transition-500
        text-TBD-text-dark dark:text-TBD-text-light"
        :class="[
            // visual style modifiers
            { 'rounded-2xl' : rounded },
            { 'shadow-dark dark:shadow-light' : shadow },

            // spacing
            collapsable ? 'relative gap-0!' : 'gap-8',

            // collapsable sizing
            { 'flex-col-full w-0 max-w-full' : collapsable && !vertical },
            { 'flex-col-full h-0 max-h-full' : collapsable && vertical },

            // collapsed vs expanded state
            collapsable && collapse
                ? (vertical
                    ? 'min-h-0! max-h-0! p-1.5! overflow-hidden'
                    : 'min-w-0! max-w-0! p-1.5! overflow-hidden')
                : expandedClass,
        ]">

        <!-- BACKGROUND EFFECT -->
        <ContainersBGEffect/>

        <!-- COLLAPSE BUTTON -->
        <InputsCollapseButton v-if="collapsable && !vertical" v-model="collapse"
            class="absolute! top-0 left-0 z-10 h-full"/>
        <InputsCollapseButton v-if="collapsable && vertical" v-model="collapse" flip rotate
            class="absolute! top-0 left-0 z-10 w-full h-3 transition-300"/>

        <slot/>
    </div>
</template>
