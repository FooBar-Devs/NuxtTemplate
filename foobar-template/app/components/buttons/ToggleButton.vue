<script setup lang="ts">
    const props = defineProps({
        // v-model value
        modelValue:    { type: Boolean, default: false, required: false },
        manualUpdate:  { type: Boolean, default: false, required: false }, // clicking only emits toggle; the parent updates the value itself

        // icons
        onIcon:        { type: String,  default: 'line-md:moon-loop',  required: false }, // Iconify icon shown while on
        offIcon:       { type: String,  default: 'line-md:sunny-loop', required: false }, // Iconify icon shown while off

        // look & state
        altAnimation:  { type: Boolean, default: false, required: false }, // cross-fade icons instead of sliding them
        slim:          { type: Boolean, default: false, required: false }, // smaller size (24px instead of 32px)
        disabled:      { type: Boolean, default: false, required: false }, // disables the toggle
        label:         { type: String,  default: '',    required: false }, // accessible name (aria-label) for the icon-only button
    });

    // Vue v-model emit definition
    const emit = defineEmits<{
        (e: 'update:modelValue', value: boolean): void;
        (e: 'toggle', value: boolean): void; // new value, also emitted with manualUpdate
    }>();

    // Handles toggle button click
    const onClick = () => {
        if (props.disabled) return;
        const newValue = !props.modelValue;
        if (!props.manualUpdate) emit('update:modelValue', newValue);
        emit('toggle', newValue);
    };

    // icon positions: slide (the hidden icon waits outside the button) or cross-fade
    const onIconClass = computed(() => props.altAnimation
        ? (props.modelValue ? 'opacity-100' : 'opacity-0')
        : (props.modelValue ? 'right-1/2 translate-x-1/2' : 'right-12'));

    const offIconClass = computed(() => props.altAnimation
        ? (props.modelValue ? 'opacity-0' : 'opacity-100')
        : (props.modelValue ? 'left-12' : 'left-1/2 -translate-x-1/2'));
</script>

<template>
    <button type="button" @click="onClick"
        :disabled="disabled"
        :aria-pressed="modelValue"
        :aria-label="label || undefined"
        class="relative flex-center overflow-hidden rounded-full cursor-pointer transition-300 outline-none
            bg-TBD-bg-dark text-TBD-bg-light dark:bg-TBD-bg-light dark:text-TBD-bg-dark
            not-disabled:hover:brightness-125 disabled:opacity-25 disabled:cursor-not-allowed
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-TBD-primary-light dark:focus-visible:outline-TBD-primary-dark"
        :class="slim ? 'size-6 text-sm' : 'size-8'">

        <!-- ON ICON (slides in from the left / fades in) -->
        <Icon :name="onIcon" aria-hidden="true"
            class="absolute transition-300 scale-130 pointer-events-none" :class="onIconClass"/>

        <!-- OFF ICON (slides out to the right / fades out) -->
        <Icon :name="offIcon" aria-hidden="true"
            class="absolute transition-300 scale-130 pointer-events-none" :class="offIconClass"/>

    </button>
</template>
