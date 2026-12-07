<!-- @version 1.1.0 (InputsHelpersHint, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const props = defineProps({
        hint:         { type: String,  default: "",     required: false },               // helper text under the input
        hintAbsolute: { type: Boolean, default: false,  required: false },               // overlays below the input (fades) instead of pushing layout
        position:     { type: String as PropType<'left' | 'right'>, default: "left", required: false }, // text side
        slim:         { type: Boolean, default: false,  required: false },               // input size variant (spacing)
    });

    const slots = useSlots();

    // text or slot content counts
    const visible = computed(() => isNonEmptyString(props.hint) || !!slots.default);
</script>

<template>
    <!-- NON-ABSOLUTE: same box model as the (non-absolute) error message, so both sit on one line; grid rows animate show/hide -->
    <div v-if="!hintAbsolute" class="grid text-xs -mb-1 transition-[grid-template-rows,opacity] duration-300 ease-in-out"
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

    <!-- ABSOLUTE: overlays below the input like the absolute error message (same offset), fades -->
    <div v-else class="absolute text-xs transition-opacity duration-300 ease-in-out"
        :style="{ top: slim ? 'calc(100% + 0.2rem)' : 'calc(100% + 0.3rem)' }"
        :class="[
            visible ? 'opacity-75' : 'opacity-0 pointer-events-none',
            position === 'left' ? 'text-left left-1.5' : 'text-right right-1.5',
        ]">
        {{ hint }}
        <slot/>
    </div>
</template>
