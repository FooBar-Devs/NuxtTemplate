<script setup lang="ts">
    const props = defineProps({
        // v-model value (true = collapsed)
        modelValue: { type: Boolean, default: false, required: false },

        // state
        disabled:   { type: Boolean, default: false, required: false }, // disables the button

        // orientation & size
        vertical:   { type: Boolean, default: false, required: false }, // horizontal strip on a top/bottom edge (arrow points up/down)
        flip:       { type: Boolean, default: false, required: false }, // mirrors the side: right instead of left edge, bottom instead of top
        slim:       { type: Boolean, default: false, required: false }, // thinner strip (8px instead of 12px)

        // accessibility
        label:      { type: String,  default: "",    required: false }, // aria-label (default: "Sažmi" / "Proširi")
        controls:   { type: String,  default: "",    required: false }, // id of the collapsed element (aria-controls)

        // custom styling
        wrapperClass: { type: String, default: "", required: false },   // custom classes for the button (outer element)
        buttonClass:  { type: String, default: "", required: false },   // custom classes for the visible face
    });

    // Vue v-model emit definition
    const emit = defineEmits<{
        (e: 'update:modelValue', value: boolean): void;
    }>();

    // Central update function
    const update = function (value: boolean) {
        if (!props.disabled) emit('update:modelValue', value);
    };

    // vertical strips point the other way by default (top edge)
    const mirrored = computed(() => props.vertical ? !props.flip : props.flip);

    const ariaLabel = computed(() => props.label || (props.modelValue ? 'Proširi' : 'Sažmi'));
</script>

<template>
    <!-- BUTTON (outer element: size + focus ring; parent sets position and z-index) -->
    <button type="button" @click="update(!modelValue)"
        :disabled="disabled"
        :aria-expanded="!modelValue"
        :aria-label="ariaLabel"
        :aria-controls="controls || undefined"
        class="group relative flex-center transition-500 ease-out outline-none
            not-disabled:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-TBD-primary-light dark:focus-visible:outline-TBD-primary-dark"
        :class="[
            wrapperClass,
            vertical
                ? ['w-full', slim ? 'min-h-2 h-2' : 'min-h-3 h-3']
                : ['h-full', slim ? 'min-w-2 w-2' : 'min-w-3 w-3'],
        ]">

        <!-- FACE (background colours; primary on hover) -->
        <span class="absolute flex-center-full transition-500 ease-out rounded-md
            shadow-inner-dark dark:shadow-inner-light drop-shadow-dark dark:drop-shadow-light
            bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light
            not-group-disabled:group-hover:bg-TBD-primary-light dark:not-group-disabled:group-hover:bg-TBD-primary-dark
            not-group-disabled:group-hover:text-TBD-text-light dark:not-group-disabled:group-hover:text-TBD-text-dark"
            :class="[
                buttonClass,
                // flat side: same rule in both orientations (vertical rotated = horizontal)
                vertical
                    ? (mirrored ? 'rounded-t-none' : 'rounded-b-none')
                    : (mirrored ? 'rounded-r-none' : 'rounded-l-none'),
                // border on the flat side (same rule in both orientations)
                vertical
                    ? (mirrored ? 'border-b' : 'border-t')
                    : (mirrored ? 'border-l' : 'border-r'),
                // border colour on the flat side (same rule in both orientations)
                vertical
                    ? (mirrored ? 'border-TBD-border-dark dark:border-TBD-border-light' : 'border-TBD-border-light dark:border-TBD-border-dark')
                    : (mirrored ? 'border-TBD-border-dark dark:border-TBD-border-light' : 'border-TBD-border-light dark:border-TBD-border-dark'),
            ]">

            <!-- ARROW ICON -->
            <Icon name="material-symbols:arrow-left-rounded" aria-hidden="true"
                class="shrink-0 transition-500 ease-out pointer-events-none"
                :class="[
                    slim ? 'scale-150' : 'scale-200',
                    modelValue ? (slim ? '-scale-x-150' : '-scale-x-200') : '',

                    // orientation
                    { 'rotate-90' : vertical && !mirrored },
                    { '-rotate-90' : vertical && mirrored },
                    { '-rotate-180' : mirrored && !vertical },
                ]"/>

        </span>

    </button>
</template>
