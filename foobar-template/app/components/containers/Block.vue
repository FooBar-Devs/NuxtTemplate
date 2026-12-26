<!-- @version 4.0.3 (ContainersBlock, see utils/componentVersions.ts) -->

<script setup lang="ts">
    import { normalizeClass } from 'vue';

    const props = defineProps({
        // collapse behaviour
        collapsable:   { type: Boolean, default: false, required: false }, // shows a collapse button and enables collapsing
        vertical:      { type: Boolean, default: false, required: false }, // collapses height instead of width
        flip:          { type: Boolean, default: false, required: false }, // moves the collapse button to the right (or bottom) edge
        fit:           { type: Boolean, default: false, required: false }, // fits the block to its content (w-fit / h-fit) instead of filling the parent
        noPadding:     { type: Boolean, default: false, required: false }, // removes the content padding (the slot pads itself)

        // styling
        expandedClass: { type: String,  default: "",    required: false }, // classes applied while the block is expanded
        rounded:       { type: Boolean, default: true,  required: false }, // rounded corners
        shadow:        { type: Boolean, default: true,  required: false }, // drop shadow
    });

    // collapse animation duration in ms (matches transition-500)
    const DURATION = 500;

    // block root element and its content
    const block = ref<HTMLElement | null>(null);
    const content = ref<HTMLElement | null>(null);

    // current collapsed state
    const collapse = ref(false);

    // detects w-fit / h-fit passed through the class attribute (fit-to-content mode)
    const attrs = useAttrs();
    const attrClasses = computed(() => ` ${normalizeClass(attrs.class)} `);
    const fitWidth = computed(() => (props.fit && !props.vertical) || attrClasses.value.includes(' w-fit '));
    const fitHeight = computed(() => (props.fit && props.vertical) || attrClasses.value.includes(' h-fit '));

    // id of the latest animation, used to cancel outdated ones
    let animationId = 0;
    let cleanupTimer: ReturnType<typeof setTimeout> | undefined;

    // Animates the collapsed state by tweening both min and max size (width or height) between measured pixel sizes.
    // Pinning both keeps the size exact, so fit-content blocks animate smoothly instead of snapping, and a growing
    // or pushing flex sibling can't squash or stretch the block mid-animation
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
        const minProp = `min-${dimension}`;
        const maxProp = `max-${dimension}`;
        const pin = (size: number) => {
            el.style.setProperty(minProp, `${size}px`, 'important');
            el.style.setProperty(maxProp, `${size}px`, 'important');
        };
        const startSize = el.getBoundingClientRect()[dimension];
        // the content keeps its expanded size while the block animates, so it slides in and out instead of squashing
        const inner = content.value;
        const innerMinProp = props.vertical ? 'minHeight' : 'minWidth';
        let innerSize = value && inner ? inner.getBoundingClientRect()[dimension] : 0;

        // measure without transitions
        el.style.transition = 'none';
        let targetSize = 0;

        if (!value) {
            // measure the expanded size in its final layout (fit min size on, nothing pinned),
            // then return to the collapsed layout before animating
            el.style.removeProperty(minProp);
            el.style.removeProperty(maxProp);
            collapse.value = false;
            await nextTick();
            targetSize = el.getBoundingClientRect()[dimension];
            innerSize = inner?.getBoundingClientRect()[dimension] ?? 0;
            collapse.value = true;
            await nextTick();
        }
        if (id !== animationId) return;

        // pin the current size, force a reflow, then animate to the target size
        if (inner && innerSize) inner.style[innerMinProp] = `${innerSize}px`;
        pin(startSize);
        void el.offsetHeight;
        el.style.transition = '';
        collapse.value = value;
        pin(targetSize);

        // when done, unpin: expanded blocks follow their content / layout again, collapsed ones stay at max 0
        cleanupTimer = setTimeout(() => {
            if (id !== animationId) return;
            el.style.removeProperty(minProp);
            if (!value) el.style.removeProperty(maxProp);
            if (inner) inner.style[innerMinProp] = '';
        }, DURATION);
    };

    // Sets the collapsed state, or toggles it when no value is given
    const triggerCollapse = (value: boolean = !collapse.value) => setCollapsed(value);

    onBeforeUnmount(() => {
        if (cleanupTimer) clearTimeout(cleanupTimer);
    });

    defineExpose({ triggerCollapse });
</script>

<template>
    <!-- BLOCK WRAPPER (clip, not hidden: a hidden box can still be scrolled by focus or scrollIntoView, which would
         slide a collapsed block's content and its collapse button out of its strip) -->
    <div ref="block" class="relative isolate flex overflow-clip transition-500
        text-UI-text-dark dark:text-UI-text-light"
        :class="[
            // visual style modifiers
            { 'rounded-lg' : rounded },
            { 'shadow-dark dark:shadow-light' : shadow },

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

            // fit-to-content mode: overrides the default fill behaviour; the min size keeps a pushing sibling
            // from squashing it (while animating, the size is pinned inline instead)
            { 'w-fit' : fit && !vertical },
            { 'h-fit' : fit && vertical },
            { 'min-w-fit' : fit && !vertical && !collapse },
            { 'min-h-fit' : fit && vertical && !collapse },

            // collapsed vs expanded state (max size is animated inline)
            collapsable && collapse
                ? (vertical ? 'min-h-0!' : 'min-w-0!')
                : expandedClass,

            collapsable ? (vertical ? (flip ? 'pb-3' : 'pt-3') : (flip ? 'pr-3' : 'pl-3')) : '',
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

        <!-- CONTENT (inert while collapsed: nothing hidden in it can take the focus) -->
        <div ref="content" class="relative overflow-y-auto overflow-x-hidden" :inert="collapsable && collapse"
            :class="[
                // fills the block by stretching (row) / growing (column), not h-full: a block limited only by max-h has
                // no definite height, so h-full would grow with the content and the overflow would be clipped, not scrolled
                fit ? [vertical ? 'h-fit w-full' : 'w-fit h-full'] : ['w-full min-h-0', collapsable ? 'flex-1' : 'self-stretch'],

                // padding: the collapse button side is smaller (the wrapper adds the button strip there)
                noPadding ? '' :
                !collapsable ? 'p-6' :
                vertical
                    ? (flip ? 'pb-4 pt-6 px-6' : 'pt-4 pb-6 px-6')
                    : (flip ? 'pr-4 pl-6 py-6' : 'pl-4 pr-6 py-6'),
            ]">
            <slot/>
        </div>
    </div>
</template>
