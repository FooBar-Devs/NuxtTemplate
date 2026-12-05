<script lang="ts">
    // Mark colours (module-level: built once for all instances)
    const MarkColors = {
        primary:   { bg: 'bg-TBD-primary-light/20 dark:bg-TBD-primary-dark/20 text-TBD-primary-light dark:text-TBD-primary-dark',
                     ring: 'ring-TBD-primary-light/50 dark:ring-TBD-primary-dark/50' },
        secondary: { bg: 'bg-TBD-secondary-light/20 dark:bg-TBD-secondary-dark/20 text-TBD-secondary-light dark:text-TBD-secondary-dark',
                     ring: 'ring-TBD-secondary-light/50 dark:ring-TBD-secondary-dark/50' },
        error:     { bg: 'bg-TBD-error-light/20 dark:bg-TBD-error-dark/20 text-TBD-error-light dark:text-TBD-error-dark',
                     ring: 'ring-TBD-error-light/50 dark:ring-TBD-error-dark/50' },
        warning:   { bg: 'bg-TBD-warning-light/20 dark:bg-TBD-warning-dark/20 text-TBD-warning-light dark:text-TBD-warning-dark',
                     ring: 'ring-TBD-warning-light/50 dark:ring-TBD-warning-dark/50' },
        confirm:   { bg: 'bg-TBD-confirm-light/20 dark:bg-TBD-confirm-dark/20 text-TBD-confirm-light dark:text-TBD-confirm-dark',
                     ring: 'ring-TBD-confirm-light/50 dark:ring-TBD-confirm-dark/50' },
        // neutral uses the text tokens (like the other components), not the background ones
        neutral:   { bg: 'bg-TBD-text-dark/10 dark:bg-TBD-text-light/10 text-TBD-text-dark/80 dark:text-TBD-text-light/80',
                     ring: 'ring-TBD-text-dark/25 dark:ring-TBD-text-light/25' },
    };

    export type MarkColor = keyof typeof MarkColors;

</script>

<script setup lang="ts">
    const props = defineProps({
        // mark color theme
        color:      { type: String as PropType<MarkColor>, default: 'primary', required: false },

        // style modifiers
        outline:    { type: Boolean, default: false, required: false },   // thin ring in the mark colour
        uppercase:  { type: Boolean, default: true,  required: false },   // upper-case text

        // content
        icon:       { type: String,  default: '',    required: false },   // leading Iconify icon
        removable:  { type: Boolean, default: false, required: false },   // x button that emits remove (tags, filters)
        removeLabel:{ type: String,  default: '', required: false },       // accessible name / tooltip of the x button (default: "Remove", translated)
    });

    const emit = defineEmits<{ (e: 'remove'): void; }>();

    // unknown colour: fall back to primary (and say so in dev)
    const colors = computed(() => {
        const found = MarkColors[props.color];
        if (!found && import.meta.dev) console.warn(`[TextMark] unknown color "${props.color}", using "primary".`);
        return found ?? MarkColors.primary;
    });

    const hasRing = computed(() => props.outline);
</script>

<template>
    <span class="inline-flex items-center w-fit gap-1 rounded-full px-2 pt-0.5 pb-px text-2xs font-semibold whitespace-nowrap transition-colors duration-300"
        :class="[
            colors.bg,
            { 'uppercase' : uppercase },

            // optional outline style
            hasRing ? `${colors.ring} ring-1` : '',
        ]">

        <!-- leading icon -->
        <Icon v-if="icon" :name="icon" aria-hidden="true" class="shrink-0 text-xs"/>

        <slot/>

        <!-- remove -->
        <button v-if="removable" type="button" :aria-label="removeLabel || $t('ui.mark.remove')" v-tip="removeLabel || $t('ui.mark.remove')"
            class="flex-center shrink-0 -mr-1 text-xs rounded-full opacity-60 hover:opacity-100 cursor-pointer transition-opacity
                outline-none focus-visible:ring-1 focus-visible:ring-current"
            @click.stop="emit('remove')">
            <Icon name="tabler:x"/>
        </button>
    </span>
</template>
