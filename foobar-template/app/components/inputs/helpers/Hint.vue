<script setup lang="ts">
    const props = defineProps({
        hint:     { type: String,  default: "",     required: false },               // helper text under the input
        position: { type: String as PropType<'left' | 'right'>, default: "left", required: false }, // text side
        slim:     { type: Boolean, default: false,  required: false },               // input size variant (spacing)
    });

    const slots = useSlots();

    // text or slot content counts
    const visible = computed(() => isNonEmptyString(props.hint) || !!slots.default);
</script>

<template>
    <!-- same box model as the (non-absolute) error message, so both sit on one line; grid rows animate show/hide -->
    <div class="grid text-xs -mb-1 transition-[grid-template-rows,opacity] duration-300 ease-in-out"
        :class="[
            visible ? 'grid-rows-[1fr] opacity-75' : 'grid-rows-[0fr] opacity-0',
            position === 'left' ? 'text-left ml-1.5' : 'text-right mr-1.5',
            slim ? 'mt-px' : 'mt-0.75',
        ]">

        <div class="overflow-hidden min-h-0">
            <div class="-mt-0.5">
                {{ hint }}
                <slot/>
            </div>
        </div>

    </div>
</template>
