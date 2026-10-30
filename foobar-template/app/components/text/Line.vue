<script setup lang="ts">
    const props = defineProps({
        // line orientation
        vertical:  { type: Boolean, default: false, required: false },

        // line thickness in pixels
        thickness: { type: Number,  default: 4,     required: false },

        // subtle one-pixel line style
        slim:      { type: Boolean, default: false, required: false },
    });
</script>

<template>
    <div class="relative rounded-full transition-500 ease-out"
        :class="[
            slim
                ? 'bg-TBD-bg-dark/10 dark:bg-TBD-bg-light/10'
                : 'bg-TBD-bg-dark/25 dark:bg-TBD-bg-light/25',

            // horizontal vs vertical spacing
            vertical
                ? (slim ? 'mx-1' : 'mx-2')
                : (slim ? 'my-1' : 'my-2'),
        ]"
        :style="[
            // vertical vs horizontal sizing
            { 'min-width': vertical ? `${slim ? 1 : thickness}px` : '100%' },
            { 'min-height': vertical ? '100%' : `${slim ? 1 : thickness}px` },
        ]">
    </div>
</template>