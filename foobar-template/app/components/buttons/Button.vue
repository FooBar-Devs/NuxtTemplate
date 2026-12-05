<script lang="ts">
    // Colour maps are module-level: built once, shared by every button instance

    // Solid button background styles
    const ButtonBackground = {
        primary: "bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark",
        secondary: "bg-TBD-secondary-light dark:bg-TBD-secondary-dark text-TBD-text-light dark:text-TBD-text-dark",
        error: "bg-TBD-error-light/75 dark:bg-TBD-error-dark/75 text-TBD-text-light dark:text-TBD-text-dark",
        warning: "bg-TBD-warning-light/75 dark:bg-TBD-warning-dark/75 text-TBD-text-light dark:text-TBD-text-dark",
        confirm: "bg-TBD-confirm-light/75 dark:bg-TBD-confirm-dark/75 text-TBD-text-light dark:text-TBD-text-dark",
        neutral: `bg-TBD-text-dark/10 dark:bg-TBD-text-light/10
            text-TBD-text-dark/80 dark:text-TBD-text-light/80
            not-disabled:hover:text-TBD-text-dark dark:not-disabled:hover:text-TBD-text-light`,
    };

    // Hover overlay styles for filled buttons
    const ButtonHover = {
        primary: "bg-TBD-secondary-light dark:bg-TBD-secondary-dark",
        secondary: "bg-TBD-primary-light dark:bg-TBD-primary-dark",
        error: "bg-TBD-error-light dark:bg-TBD-error-dark",
        warning: "bg-TBD-warning-light dark:bg-TBD-warning-dark",
        confirm: "bg-TBD-confirm-light dark:bg-TBD-confirm-dark",
        neutral: "bg-TBD-bg-dark/10 dark:bg-TBD-bg-light/10",
    };

    // Outline button styles (ring + text); status colours go from 75% to full on hover
    const ButtonOutline = {
        primary: {
            ring: "ring-TBD-primary-light not-disabled:hover:ring-TBD-secondary-light dark:ring-TBD-primary-dark dark:not-disabled:hover:ring-TBD-secondary-dark",
            text: "text-TBD-primary-light dark:text-TBD-primary-dark not-group-disabled/button:group-hover/button:text-TBD-secondary-light dark:not-group-disabled/button:group-hover/button:text-TBD-secondary-dark"
        },
        secondary: {
            ring: "ring-TBD-secondary-light not-disabled:hover:ring-TBD-primary-light dark:ring-TBD-secondary-dark dark:not-disabled:hover:ring-TBD-primary-dark",
            text: "text-TBD-secondary-light dark:text-TBD-secondary-dark not-group-disabled/button:group-hover/button:text-TBD-primary-light dark:not-group-disabled/button:group-hover/button:text-TBD-primary-dark"
        },
        error: {
            ring: "ring-TBD-error-light/75 not-disabled:hover:ring-TBD-error-light dark:ring-TBD-error-dark/75 dark:not-disabled:hover:ring-TBD-error-dark",
            text: "text-TBD-error-light/75 not-group-disabled/button:group-hover/button:text-TBD-error-light dark:text-TBD-error-dark/75 dark:not-group-disabled/button:group-hover/button:text-TBD-error-dark"
        },
        warning: {
            ring: "ring-TBD-warning-light/75 not-disabled:hover:ring-TBD-warning-light dark:ring-TBD-warning-dark/75 dark:not-disabled:hover:ring-TBD-warning-dark",
            text: "text-TBD-warning-light/75 not-group-disabled/button:group-hover/button:text-TBD-warning-light dark:text-TBD-warning-dark/75 dark:not-group-disabled/button:group-hover/button:text-TBD-warning-dark"
        },
        confirm: {
            ring: "ring-TBD-confirm-light/75 not-disabled:hover:ring-TBD-confirm-light dark:ring-TBD-confirm-dark/75 dark:not-disabled:hover:ring-TBD-confirm-dark",
            text: "text-TBD-confirm-light/75 not-group-disabled/button:group-hover/button:text-TBD-confirm-light dark:text-TBD-confirm-dark/75 dark:not-group-disabled/button:group-hover/button:text-TBD-confirm-dark"
        },
        neutral: {
            ring: "ring-TBD-text-dark/60 not-disabled:hover:ring-TBD-text-dark dark:ring-TBD-text-light/60 dark:not-disabled:hover:ring-TBD-text-light",
            text: "text-TBD-text-dark/75 not-group-disabled/button:group-hover/button:text-TBD-text-dark dark:text-TBD-text-light/75 dark:not-group-disabled/button:group-hover/button:text-TBD-text-light"
        }
    };

    export type ButtonColor = keyof typeof ButtonBackground;
</script>

<script setup lang="ts">
    import type { RouteLocationRaw } from 'vue-router';

    const props = defineProps({
        // button color theme
        color: { type: String as PropType<ButtonColor>, default: "primary", required: false },

        // button style modifiers
        outline:    { type: Boolean, default: false, required: false },     // outline button style
        slim:       { type: Boolean, default: false, required: false },     // compact button size
        underline:  { type: Boolean, default: null,  required: false },     // underline + slight scale of the text on hover; false also removes the links' permanent underline
        icon:       { type: Boolean, default: false, required: false },     // square icon-only button (give it an aria-label)

        // state
        disabled:   { type: Boolean, default: false, required: false },     // disables the button
        loading:    { type: Boolean, default: false, required: false },     // shows a spinner, disables it and sets aria-busy

        // behaviour
        type:       { type: String as PropType<'button' | 'submit' | 'reset'>, default: "button",  required: false },  // native button type
        to:         { type: [String, Object] as PropType<RouteLocationRaw>,    default: undefined, required: false },  // renders a NuxtLink (internal route)
        href:       { type: String, default: undefined, required: false },  // renders a link (external URL)
        target:     { type: String, default: undefined, required: false },  // link target, e.g. _blank

        // visual customization props
        hoverClass: { type: String, default: "", required: false },         // custom hover class
        textClass:  { type: String, default: "", required: false },         // custom text classes
    });

    const NuxtLink = resolveComponent('NuxtLink');
    const isLink = computed(() => props.to !== undefined || props.href !== undefined);

    // hover effect only when asked for; links are always underlined unless underline is explicitly false
    const hasUnderline = computed(() => props.underline === true);
    const linkUnderline = computed(() => isLink.value && props.underline !== false);

    // temporary disabled state used to prevent rapid repeated actions
    const updating = ref(false);
    let updatingTimer: ReturnType<typeof setTimeout> | null = null;

    const isDisabled = computed(() => props.disabled || props.loading || updating.value);

    // Temporarily disables button interaction (seconds); a new call replaces the running one
    const toggleButtonDisable = (duration = 1) => {
        if (updatingTimer) clearTimeout(updatingTimer);
        updating.value = true;
        return new Promise<void>((resolve) => {
            updatingTimer = setTimeout(() => {
                updating.value = false;
                updatingTimer = null;
                resolve();
            }, duration * 1000);
        });
    }

    onBeforeUnmount(() => { if (updatingTimer) clearTimeout(updatingTimer); });

    // Expose method for parent components
    defineExpose({ toggleButtonDisable });

    // size classes
    const sizeClass = computed(() => {
        if (props.icon) return props.slim ? 'min-w-7 min-h-7 p-0 text-xs' : 'min-w-12 min-h-12 p-0';
        return props.slim ? 'h-7 px-3 text-xs' : 'h-12 px-6';
    });
</script>

<template>
    <component :is="isLink ? NuxtLink : 'button'"
        :type="isLink ? undefined : type"
        :disabled="isLink ? undefined : isDisabled"
        :to="isLink ? (to ?? href) : undefined"
        :target="isLink ? target : undefined"
        :aria-disabled="isLink && isDisabled ? 'true' : undefined"
        :tabindex="isLink && isDisabled ? -1 : undefined"
        :aria-busy="loading || undefined"
        class="inline-block active:scale-95 disabled:opacity-25 disabled:cursor-not-allowed backdrop-blur-sm
            transition-300 group/button relative overflow-hidden rounded-md cursor-pointer outline-none
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-TBD-primary-light dark:focus-visible:outline-TBD-primary-dark"
        :class="[
            sizeClass,

            // links can not be :disabled, so style them directly
            { 'opacity-25 cursor-not-allowed pointer-events-none' : isLink && isDisabled },

            // outline vs filled style
            outline
                ? 'ring-1 not-disabled:hover:ring-2 ring-inset ' + ButtonOutline[color].ring
                : ButtonBackground[color]
        ]">

        <!-- HOVER OVERLAY -->
        <div v-if="!outline" class="not-group-disabled/button:group-hover/button:w-full h-full w-1/3 absolute-center transition-500
            opacity-0 not-group-disabled/button:group-hover/button:opacity-100" :class="[hoverClass, ButtonHover[color]]">
        </div>

        <!-- BUTTON CONTENT (kept for its width while loading) -->
        <div class="relative flex-center-full transition-300"
            :class="[
                textClass,

                // optional hover effects
                { 'not-group-disabled/button:group-hover/button:scale-105 not-group-disabled/button:group-hover/button:underline' : hasUnderline },

                // links: permanent underline
                { 'underline underline-offset-2' : linkUnderline },

                // outline vs filled text styles
                outline ? ButtonOutline[color].text : 'font-bold',

                { 'opacity-0' : loading },
            ]">
            <slot/>
        </div>

        <!-- LOADING SPINNER -->
        <Icon v-if="loading" name="tabler:loader-2" aria-hidden="true"
            class="absolute-center animate-spin"
            :class="[slim ? 'text-base' : 'text-xl', outline ? ButtonOutline[color].text : '']"/>

    </component>
</template>
