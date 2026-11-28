<script setup lang="ts">
    const props = defineProps({
        errorMessage:  { type: String,  default: "",    required: false }, // validation/error text to display
        errorAbsolute: { type: Boolean, default: false, required: false }, // switch between layout modes
        slim:          { type: Boolean, default: false, required: false }, // input size variant (affects absolute positioning)

        // position of error message relative to input (left or right)
        errorPosition: { type: String as PropType<errorPositions>, default: "right", required: false },
        // optional style override for error message container
        errorStyle:    { type: String, default: '', required: false },
    });

    // Reference to the DOM element containing error text
    const errorDiv = ref<HTMLDivElement | null>(null);

    // Stores computed height of error content for smooth expand/collapse animation
    const errorDivHeight = ref(0);

    // Measures actual rendered height of error text
    const updateErrorDivHeight = () => {
        if (errorDiv.value) {
            // scrollHeight gives full content height even if hidden
            errorDivHeight.value = errorDiv.value.scrollHeight;
        }
    };

    // Recalculate height whenever error message changes
    watch(
        () => props.errorMessage,
        async () => {
            await nextTick();       // wait for DOM update before measuring
            updateErrorDivHeight(); // update stored height for animation
        }
    );

    // Initial measurement after component mounts
    onMounted(() => {
        updateErrorDivHeight();
    });
</script>

<template>

    <!-- NON-ABSOLUTE ERROR MODE (pushes layout, animated height) -->
    <div v-if="!errorAbsolute" 
        class="relative overflow-clip text-TBD-error-light dark:text-TBD-error-dark transition-300 -mb-2 text-xs"
        :style="[{ height: errorMessage ? errorDivHeight + 'px' : '0' }, errorStyle]"
        :class="[
            errorMessage ? 'opacity-100' : 'opacity-0',

            // horizontal positioning depending on input size variant
            errorPosition === 'left' ? 'text-left ml-1.5' : 'text-right mr-1.5',

            // vertical positioning depending on input size variant
            slim ? 'bottom-0' : '-bottom-0.5',
        ]">

        <!-- Hidden measurement container (used for height calculation) -->
        <div ref="errorDiv" class="transition-300"
            :class="isNonEmptyString(errorMessage) ? '-mt-0.5 opacity-100' : 'mt-0 opacity-0'"> {{ errorMessage }} </div>
        
    </div>
    
    <!-- ABSOLUTE ERROR MODE -->
    <div v-else class="absolute -bottom-4 text-TBD-error-light dark:text-TBD-error-dark text-xs" 
        :style="errorStyle"
        :class="[
            errorMessage ? 'opacity-100' : 'opacity-0',

            // horizontal positioning depending on input size variant
            errorPosition === 'left' ? 'left-1.5' : 'right-1.5',

            // vertical positioning depending on input size variant
            slim ? '-mb-0.5' : '-mb-1',
        ]">

        <div> {{ errorMessage }} </div>

    </div>

</template>