<script lang="ts">
    // Line colours as text colour; solid strokes paint bg-current, dashed / dotted ones border-current
    // (module-level: built once). [normal, slim]
    const LineColors = {
        neutral:   ['text-TBD-text-dark/25 dark:text-TBD-text-light/25', 'text-TBD-text-dark/10 dark:text-TBD-text-light/10'],
        primary:   ['text-TBD-primary-light dark:text-TBD-primary-dark', 'text-TBD-primary-light/50 dark:text-TBD-primary-dark/50'],
        secondary: ['text-TBD-secondary-light dark:text-TBD-secondary-dark', 'text-TBD-secondary-light/50 dark:text-TBD-secondary-dark/50'],
        error:     ['text-TBD-error-light dark:text-TBD-error-dark', 'text-TBD-error-light/50 dark:text-TBD-error-dark/50'],
        warning:   ['text-TBD-warning-light dark:text-TBD-warning-dark', 'text-TBD-warning-light/50 dark:text-TBD-warning-dark/50'],
        confirm:   ['text-TBD-confirm-light dark:text-TBD-confirm-dark', 'text-TBD-confirm-light/50 dark:text-TBD-confirm-dark/50'],
    } as const;

    export type LineColor = keyof typeof LineColors;

</script>

<script setup lang="ts">
    const props = defineProps({
        // line orientation
        vertical:   { type: Boolean, default: false, required: false },

        // look
        slim:       { type: Boolean, default: false, required: false }, // subtle style: 1px and lighter colour (unless thickness is set)
        thickness:  { type: Number,  default: -1,    required: false }, // px; -1 = automatic (4, slim 1), any other value wins over slim
        variant:    { type: String as PropType<'solid' | 'dashed' | 'dotted'>, default: 'solid', required: false },
        color:      { type: String as PropType<LineColor>, default: 'neutral', required: false },

        // layout
        inset:      { type: Number,  default: 0,     required: false }, // px cut off at both ends (dividers inside cards / lists)
    });

    const slots = useSlots();

    const size = computed(() => props.thickness >= 0 ? props.thickness : (props.slim ? 1 : 4));
    const colorClass = computed(() => (LineColors[props.color] ?? LineColors.neutral)[props.slim ? 1 : 0]);

    // one stroke (the whole line, or one side of a labelled line)
    // solid: a filled pill of the given thickness (rounded ends); dashed / dotted: a border of that width on an empty box
    // (borders can not have round ends). Either way thickness is the stroke width.
    const strokeClass = computed(() => [
        colorClass.value,
        'shrink-0',
        props.variant === 'solid' ? 'bg-current rounded-full' : 'border-current',
    ]);

    // size along the line: a plain line fills its parent's width (or stretches to the row height when vertical).
    // Not flex-grow: in a flex column that would grow a horizontal line's box vertically.
    const plainClass = computed(() => props.vertical ? 'self-stretch' : 'w-full');

    const strokeStyle = computed(() => {
        const px = `${size.value}px`;
        if (props.variant === 'solid')
            return props.vertical ? { width: px, minHeight: '100%' } : { height: px };
        return props.vertical
            ? { width: '0', minHeight: '100%', borderLeftWidth: px, borderLeftStyle: props.variant }
            : { height: '0', borderTopWidth: px, borderTopStyle: props.variant };
    });

    // inset: margins at both ends; horizontal lines are w-full, so the width shrinks by the same amount
    const insetStyle = computed(() => props.inset
        ? (props.vertical
            ? { marginBlock: `${props.inset}px` }
            : { marginInline: `${props.inset}px`, width: `calc(100% - ${props.inset * 2}px)` })
        : undefined);

    // unlabelled lines are separators; labelled ones keep their text readable (no separator role)
    const a11y = computed<{ role?: string; 'aria-orientation'?: 'vertical' | 'horizontal' }>(() =>
        slots.default ? {} : { role: 'separator', 'aria-orientation': props.vertical ? 'vertical' : 'horizontal' });
</script>

<template>
    <!-- LINE WITH A LABEL: stroke, label, stroke -->
    <div v-if="$slots.default" v-bind="a11y" class="flex items-center gap-3 transition-colors duration-300 rounded-full"
        :class="vertical ? 'flex-col self-stretch' : 'w-full'" :style="insetStyle">
        <!-- the two strokes share the space along the labelled line (grow in this row / column) -->
        <span aria-hidden="true" class="grow" :class="strokeClass" :style="strokeStyle"/>
        <span class="shrink-0 whitespace-nowrap text-xs opacity-60">
            <slot/>
        </span>
        <span aria-hidden="true" class="grow" :class="strokeClass" :style="strokeStyle"/>
    </div>

    <!-- PLAIN LINE -->
    <div v-else v-bind="a11y" class="transition-colors duration-300"
        :class="[strokeClass, plainClass]" :style="[strokeStyle, insetStyle]"/>
</template>
