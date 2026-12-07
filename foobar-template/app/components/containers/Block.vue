<!-- @version 3.0.0 (ContainersBlock, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { normalizeClass } from 'vue';

    const props = defineProps({
        // collapse behaviour
        collapsable:   { type: Boolean, default: false, required: false }, // shows a collapse button and enables collapsing
        vertical:      { type: Boolean, default: false, required: false }, // collapses height instead of width
        flip:          { type: Boolean, default: false, required: false }, // moves the collapse button to the right (or bottom) edge

        // styling
        expandedClass: { type: String,  default: "",    required: false }, // classes applied while the block is expanded
        rounded:       { type: Boolean, default: true,  required: false }, // rounded corners
        shadow:        { type: Boolean, default: true,  required: false }, // drop shadow
    });

    // collapse animation duration in ms (matches transition-500)
    const DURATION = 500;

    // block root element
    const block = ref<HTMLElement | null>(null);

    // current collapsed state
    const collapse = ref(false);

    // detects w-fit / h-fit passed through the class attribute (fit-to-content mode)
    const attrs = useAttrs();
    const attrClasses = computed(() => ` ${normalizeClass(attrs.class)} `);
    const fitWidth = computed(() => attrClasses.value.includes(' w-fit '));
    const fitHeight = computed(() => attrClasses.value.includes(' h-fit '));

    // id of the latest animation, used to cancel outdated ones
    let animationId = 0;
    let cleanupTimer: ReturnType<typeof setTimeout> | undefined;

    // Animates the collapsed state by tweening max-width / max-height between measured pixel sizes,
    // so fit-content blocks animate smoothly instead of snapping
    const setCollapsed = async (value: boolean) => {
        const el = block.value;
        if (value === collapse.value) return;
        if (!el || !props.collapsable) {
            collapse.value = value;
            return;
        }

        const id = ++animationId;
        if (cleanupTimer) clearTimeout(cleanupTimer);

        const dimension = props.vertical ? 'height' : 'width';
        const maxProp = props.vertical ? 'maxHeight' : 'maxWidth';
        const startSize = el.getBoundingClientRect()[dimension];

        // measure without transitions
        el.style.transition = 'none';
        let targetSize = 0;

        if (!value) {
            // measure the expanded size, then return to the collapsed layout before animating
            el.style[maxProp] = '';
            collapse.value = false;
            await nextTick();
            targetSize = el.getBoundingClientRect()[dimension];
            collapse.value = true;
            await nextTick();
        }
        if (id !== animationId) return;

        // pin the current size, force a reflow, then animate to the target size
        el.style[maxProp] = `${startSize}px`;
        void el.offsetHeight;
        el.style.transition = '';
        collapse.value = value;
        el.style[maxProp] = `${targetSize}px`;

        // once expanded, release the fixed size so the block can follow its content again
        if (!value) {
            cleanupTimer = setTimeout(() => {
                if (id === animationId) el.style[maxProp] = '';
            }, DURATION);
        }
    };

    // Sets the collapsed state, or toggles it when no value is given
    const triggerCollapse = (value: boolean = !collapse.value) => setCollapsed(value);

    onBeforeUnmount(() => {
        if (cleanupTimer) clearTimeout(cleanupTimer);
    });

    defineExpose({ triggerCollapse });
</script>

<template>
    <!-- BLOCK WRAPPER -->
    <div ref="block" class="relative isolate flex p-8 overflow-hidden transition-500
        text-UI-text-dark dark:text-UI-text-light"
        :class="[
            // visual style modifiers
            { 'rounded-lg' : rounded },
            { 'shadow-dark dark:shadow-light' : shadow },

            // spacing
            collapsable ? 'gap-0!' : 'gap-8',

            // collapsable layout
            { 'flex-col' : collapsable },

            // horizontal: starts at zero width (or fits content with w-fit), fills the height
            { 'max-w-full' : collapsable && !vertical },
            { 'w-0' : collapsable && !vertical && !fitWidth },
            { 'h-full' : collapsable && !vertical && !fitHeight },

            // vertical: starts at zero height (or fits content with h-fit), fills the width
            { 'max-h-full' : collapsable && vertical },
            { 'h-0' : collapsable && vertical && !fitHeight },
            { 'w-full' : collapsable && vertical && !fitWidth },

            // collapsed vs expanded state (max size is animated inline)
            collapsable && collapse
                ? (vertical ? 'min-h-0! p-1.5!' : 'min-w-0! p-1.5!')
                : expandedClass,
        ]">

        <!-- BACKGROUND EFFECT -->
        <ContainersBGEffect/>

        <!-- COLLAPSE BUTTON -->
        <ButtonsCollapseButton v-if="collapsable"
            :model-value="collapse"
            @update:model-value="setCollapsed"
            :vertical="vertical"
            :flip="flip"
            class="absolute! z-10 transition-300"
            :class="vertical
                // vertical: top or bottom edge
                ? ['left-0 w-full h-3', flip ? 'bottom-0' : 'top-0']
                // horizontal: left or right edge
                : ['top-0 h-full', flip ? 'right-0' : 'left-0']"/>

        <div class="relative wh-full overflow-y-auto overflow-x-hidden">
            <slot/>
        </div>
    </div>
</template>
