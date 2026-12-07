<!-- @version 1.1.0 (TextMark, see utils/componentVersions.ts) -->
<script lang="ts">
    // Mark colours (module-level: built once for all instances)
    const MarkColors = {
        primary:   { bg: 'bg-UI-primary-light/20 dark:bg-UI-primary-dark/20 text-UI-primary-light dark:text-UI-primary-dark',
                     ring: 'ring-UI-primary-light/50 dark:ring-UI-primary-dark/50' },
        secondary: { bg: 'bg-UI-secondary-light/20 dark:bg-UI-secondary-dark/20 text-UI-secondary-light dark:text-UI-secondary-dark',
                     ring: 'ring-UI-secondary-light/50 dark:ring-UI-secondary-dark/50' },
        error:     { bg: 'bg-UI-error-light/20 dark:bg-UI-error-dark/20 text-UI-error-light dark:text-UI-error-dark',
                     ring: 'ring-UI-error-light/50 dark:ring-UI-error-dark/50' },
        warning:   { bg: 'bg-UI-warning-light/20 dark:bg-UI-warning-dark/20 text-UI-warning-light dark:text-UI-warning-dark',
                     ring: 'ring-UI-warning-light/50 dark:ring-UI-warning-dark/50' },
        confirm:   { bg: 'bg-UI-confirm-light/20 dark:bg-UI-confirm-dark/20 text-UI-confirm-light dark:text-UI-confirm-dark',
                     ring: 'ring-UI-confirm-light/50 dark:ring-UI-confirm-dark/50' },
        // neutral uses the text tokens (like the other components), not the background ones
        neutral:   { bg: 'bg-UI-text-dark/10 dark:bg-UI-text-light/10 text-UI-text-dark/80 dark:text-UI-text-light/80',
                     ring: 'ring-UI-text-dark/25 dark:ring-UI-text-light/25' },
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
