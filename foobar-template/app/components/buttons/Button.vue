<!-- @version 2.1.1 (ButtonsButton, see utils/componentVersions.ts) -->
<script lang="ts">
    // Colour maps are module-level: built once, shared by every button instance

    // Solid button background styles
    const ButtonBackground = {
        primary: "bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark",
        secondary: "bg-UI-secondary-light dark:bg-UI-secondary-dark text-UI-text-light dark:text-UI-text-dark",
        error: "bg-UI-error-light/75 dark:bg-UI-error-dark/75 text-UI-text-light dark:text-UI-text-dark",
        warning: "bg-UI-warning-light/75 dark:bg-UI-warning-dark/75 text-UI-text-light dark:text-UI-text-dark",
        confirm: "bg-UI-confirm-light/75 dark:bg-UI-confirm-dark/75 text-UI-text-light dark:text-UI-text-dark",
        neutral: `bg-UI-text-dark/10 dark:bg-UI-text-light/10
            text-UI-text-dark/80 dark:text-UI-text-light/80
            not-disabled:hover:text-UI-text-dark dark:not-disabled:hover:text-UI-text-light`,
    };

    // Hover overlay styles for filled buttons
    const ButtonHover = {
        primary: "bg-UI-secondary-light dark:bg-UI-secondary-dark",
        secondary: "bg-UI-primary-light dark:bg-UI-primary-dark",
        error: "bg-UI-error-light dark:bg-UI-error-dark",
        warning: "bg-UI-warning-light dark:bg-UI-warning-dark",
        confirm: "bg-UI-confirm-light dark:bg-UI-confirm-dark",
        neutral: "bg-UI-bg-dark/10 dark:bg-UI-bg-light/10",
    };

    // Outline button styles (ring + text); status colours go from 75% to full on hover
    const ButtonOutline = {
        primary: {
            ring: "ring-UI-primary-light not-disabled:hover:ring-UI-secondary-light dark:ring-UI-primary-dark dark:not-disabled:hover:ring-UI-secondary-dark",
            text: "text-UI-primary-light dark:text-UI-primary-dark not-group-disabled/button:group-hover/button:text-UI-secondary-light dark:not-group-disabled/button:group-hover/button:text-UI-secondary-dark"
        },
        secondary: {
            ring: "ring-UI-secondary-light not-disabled:hover:ring-UI-primary-light dark:ring-UI-secondary-dark dark:not-disabled:hover:ring-UI-primary-dark",
            text: "text-UI-secondary-light dark:text-UI-secondary-dark not-group-disabled/button:group-hover/button:text-UI-primary-light dark:not-group-disabled/button:group-hover/button:text-UI-primary-dark"
        },
        error: {
            ring: "ring-UI-error-light/75 not-disabled:hover:ring-UI-error-light dark:ring-UI-error-dark/75 dark:not-disabled:hover:ring-UI-error-dark",
            text: "text-UI-error-light/75 not-group-disabled/button:group-hover/button:text-UI-error-light dark:text-UI-error-dark/75 dark:not-group-disabled/button:group-hover/button:text-UI-error-dark"
        },
        warning: {
            ring: "ring-UI-warning-light/75 not-disabled:hover:ring-UI-warning-light dark:ring-UI-warning-dark/75 dark:not-disabled:hover:ring-UI-warning-dark",
            text: "text-UI-warning-light/75 not-group-disabled/button:group-hover/button:text-UI-warning-light dark:text-UI-warning-dark/75 dark:not-group-disabled/button:group-hover/button:text-UI-warning-dark"
        },
        confirm: {
            ring: "ring-UI-confirm-light/75 not-disabled:hover:ring-UI-confirm-light dark:ring-UI-confirm-dark/75 dark:not-disabled:hover:ring-UI-confirm-dark",
            text: "text-UI-confirm-light/75 not-group-disabled/button:group-hover/button:text-UI-confirm-light dark:text-UI-confirm-dark/75 dark:not-group-disabled/button:group-hover/button:text-UI-confirm-dark"
        },
        neutral: {
            ring: "ring-UI-text-dark/60 not-disabled:hover:ring-UI-text-dark dark:ring-UI-text-light/60 dark:not-disabled:hover:ring-UI-text-light",
            text: "text-UI-text-dark/75 not-group-disabled/button:group-hover/button:text-UI-text-dark dark:text-UI-text-light/75 dark:not-group-disabled/button:group-hover/button:text-UI-text-light"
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

    // size classes: a text button keeps its height, and grows around its text when a narrow width wraps it
    const sizeClass = computed(() => {
        if (props.icon) return props.slim ? 'min-w-7 min-h-7 p-0 text-xs' : 'min-w-12 min-h-12 p-0 text-sm';
        return props.slim ? 'min-h-7 py-1 px-3 text-xs' : 'min-h-12 py-2 px-6 text-sm';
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
        class="inline-flex items-center justify-center active:scale-95 disabled:opacity-25 disabled:cursor-not-allowed backdrop-blur-sm
            transition-300 group/button relative overflow-hidden rounded-md cursor-pointer outline-none
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-UI-primary-light dark:focus-visible:outline-UI-primary-dark"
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
        <div class="relative flex-center-full text-center transition-300 [&_svg]:shrink-0 [&_.iconify]:shrink-0"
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
