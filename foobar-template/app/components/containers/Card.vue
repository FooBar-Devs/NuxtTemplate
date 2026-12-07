<!-- @version 1.0.0 (ContainersCard, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Small info card: an optional eyebrow, icon, title and text on one of the three surfaces of the UI guidelines.
    // Anything else goes in the default slot (below the text), or replaces the whole content when no header props are set.
    type CardVariant = 'field' | 'glass' | 'solid';
    type CardShadow = 'none' | 'normal' | 'strong' | 'pixelated';
    type CardInner = 'none' | 'normal' | 'strong';

    const props = defineProps({
        // surface: field = translucent bg + input ring (info cards) · glass = card background + border (panels) · solid = second background
        variant:   { type: String as PropType<CardVariant>, default: 'field', required: false },
        // glass layer (ContainersBGEffect: the user's card opacity and blur); not used by solid (opaque)
        blur:      { type: Boolean, default: true,  required: false },
        // drop shadow; true = 'normal', false = 'none'; not set = the variant's default (field, solid: normal · glass: none)
        shadow:    { type: [Boolean, String] as PropType<boolean | CardShadow>, default: undefined, required: false },
        inner:     { type: [Boolean, String] as PropType<boolean | CardInner>,  default: 'none',    required: false }, // inner shadow; true = 'normal'
        rounded:   { type: String as PropType<'none' | 'md' | 'lg' | 'xl'>, default: 'lg', required: false },
        padding:   { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'lg', required: false }, // p-2 · p-3 · p-4
        row:       { type: Boolean, default: false, required: false },              // lays the content out in a row (e.g. a swatch next to text)
        as:        { type: String,  default: 'div', required: false },              // root element (section, li, article…)

        // header
        eyebrow:   { type: String,  default: '',    required: false },              // small uppercase label above the title
        icon:      { type: String,  default: '',    required: false },              // icon name (e.g. tabler:palette)
        badge:     { type: Boolean, default: false, required: false },              // icon in a tinted square next to the text, instead of inline with the title
        title:     { type: String,  default: '',    required: false },
        text:      { type: String,  default: '',    required: false },              // description under the title
    });

    const slots = useSlots();
    const hasHeader = computed(() => !!(props.eyebrow || props.icon || props.title || props.text || slots.title));

    // the surface without any shadow (shadows are separate, so every variant can turn them on or off)
    const surface = computed(() => ({
        field: 'bg-UI-bg-light/50 dark:bg-UI-bg-dark/25 input-ring',
        glass: 'border border-UI-bg-dark/10 dark:border-UI-bg-light/10',
        solid: 'bg-UI-bg-light dark:bg-UI-bg-dark',
    })[props.variant]);

    const shadowLevel = computed<CardShadow>(() => {
        if (props.shadow === undefined) return props.variant === 'glass' ? 'none' : 'normal';
        if (typeof props.shadow === 'boolean') return props.shadow ? 'normal' : 'none';
        return props.shadow;
    });
    const shadowClass = computed(() => ({
        none: '',
        normal: 'shadow-dark dark:shadow-light',
        strong: 'shadow-strong-dark dark:shadow-strong-light',
        pixelated: 'shadow-pixel-dark dark:shadow-pixel-light',
    })[shadowLevel.value]);

    const innerLevel = computed<CardInner>(() =>
        typeof props.inner === 'boolean' ? (props.inner ? 'normal' : 'none') : props.inner);
    const innerClass = computed(() => ({
        none: '',
        normal: 'inset-shadow-dark dark:inset-shadow-light',
        strong: 'inset-shadow-strong-dark dark:inset-shadow-strong-light',
    })[innerLevel.value]);

    const radius = computed(() => ({ none: 'rounded-none', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl' })[props.rounded]);
    const space = computed(() => ({ sm: 'p-2', md: 'p-3', lg: 'p-4' })[props.padding]);
</script>

<template>
    <component :is="as" class="relative isolate flex transition-300"
        :class="[
            surface, radius, space, shadowClass,
            row ? 'flex-row items-center gap-3' : 'flex-col gap-1.5',
        ]">
        <ContainersBGEffect v-if="blur && variant !== 'solid'" :class="variant == 'field' ? 'inset-px' : ''"/>

        <!-- BADGE LAYOUT: tinted icon square, text beside it -->
        <div v-if="hasHeader && badge && icon" class="flex gap-3">
            <span aria-hidden="true" class="flex-center shrink-0 size-9 rounded-lg
                bg-UI-primary-light/15 text-UI-primary-light dark:bg-UI-primary-dark/15 dark:text-UI-primary-dark">
                <Icon :name="icon" class="text-xl"/>
            </span>
            <div class="flex flex-col gap-0.5 min-w-0">
                <p v-if="eyebrow" class="text-2xs uppercase tracking-ultrawide font-bold opacity-75">{{ eyebrow }}</p>
                <p v-if="title || $slots.title" class="text-base font-bold"><slot name="title">{{ title }}</slot></p>
                <p v-if="text" class="text-xs leading-5 opacity-80">{{ text }}</p>
                <slot/>
            </div>
        </div>

        <!-- STACKED LAYOUT: eyebrow, icon + title, text, slot -->
        <template v-else-if="hasHeader">
            <p v-if="eyebrow" class="text-2xs uppercase tracking-ultrawide font-bold opacity-75">{{ eyebrow }}</p>
            <div v-if="icon || title || $slots.title" class="flex items-center gap-2">
                <Icon v-if="icon" :name="icon" aria-hidden="true" class="shrink-0 text-xl text-UI-primary-light dark:text-UI-primary-dark"/>
                <p class="text-base font-bold"><slot name="title">{{ title }}</slot></p>
            </div>
            <p v-if="text" class="text-xs opacity-80">{{ text }}</p>
            <slot/>
        </template>

        <!-- CONTENT ONLY -->
        <slot v-else/>

        <!-- INNER SHADOW: an overlay above the glass layer and the content (on the root it would sit under the glass tint) -->
        <span v-if="innerClass" aria-hidden="true" class="absolute inset-0 rounded-[inherit] pointer-events-none" :class="innerClass"/>
    </component>
</template>
