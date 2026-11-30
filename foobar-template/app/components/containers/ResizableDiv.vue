<script setup lang="ts">
    const props = defineProps({
        // size constraints
        minWidth:                  { type: Number,  default: 0,        required: false }, // minimum width in px
        minHeight:                 { type: Number,  default: 0,        required: false }, // minimum height in px
        maxWidth:                  { type: Number,  default: Infinity, required: false }, // maximum width in px
        maxHeight:                 { type: Number,  default: Infinity, required: false }, // maximum height in px

        // initial size
        initialWidth:              { type: Number,  default: null,     required: false }, // starting width in px
        initialHeight:             { type: Number,  default: null,     required: false }, // starting height in px

        // which sides/corners can be dragged to resize
        resizeTop:                 { type: Boolean, default: false,    required: false }, // top edge can be dragged
        resizeBottom:              { type: Boolean, default: false,    required: false }, // bottom edge can be dragged
        resizeLeft:                { type: Boolean, default: false,    required: false }, // left edge can be dragged
        resizeRight:               { type: Boolean, default: false,    required: false }, // right edge can be dragged

        // handle visibility & style
        hideEdges:                 { type: Boolean, default: false,    required: false }, // hide edge drag handles
        hideCorners:               { type: Boolean, default: false,    required: false }, // hide corner drag handles
        fullEdge:                  { type: Boolean, default: true,     required: false }, // stretch edge handles across the full side vs. a compact centered handle

        // parent constraints
        constraintWidthToParent:   { type: Boolean, default: false,    required: false }, // constrain max width to parent
        constraintHeightToParent:  { type: Boolean, default: false,    required: false }, // constrain max height to parent
    });

    // resizable container element
    const container = ref<HTMLElement | null>(null);

    // current container dimensions
    const width = ref<number | null>(props.initialWidth);
    const height = ref<number | null>(props.initialHeight);
    const renderedWidth = ref(0);
    const renderedHeight = ref(0);
    const expandedWidth = ref<number | null>(props.initialWidth);
    const expandedHeight = ref<number | null>(props.initialHeight);
    const isCollapsing = ref(false);
    let transitionTimer: ReturnType<typeof setTimeout> | undefined;

    // Runs a size mutation on the next frame with a collapsing/expanding transition applied
    const animateSize = async (update: () => void) => {
        if (transitionTimer) clearTimeout(transitionTimer);

        isCollapsing.value = true;
        await nextTick();
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        update();
        transitionTimer = setTimeout(() => {
            isCollapsing.value = false;
        }, 500);
    };

    // Collapses only the width, remembering the previous value for expand()
    const collapseWidth = () => {
        expandedWidth.value = width.value;
        return animateSize(() => { width.value = 0; });
    };

    // Collapses only the height, remembering the previous value for expand()
    const collapseHeight = () => {
        expandedHeight.value = height.value;
        return animateSize(() => { height.value = 0; });
    };

    type ResizeDir = 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

    // Edge handle configuration (top/bottom/left/right)
    const edgeHandles = computed(() => [
        { direction: 'top' as const,    enabled: props.resizeTop,    position: '-top-1.25',    axis: 'horizontal', fullTarget: 'left-6 right-6', compactTarget: 'left-1/2 w-10 -translate-x-1/2' },
        { direction: 'bottom' as const, enabled: props.resizeBottom, position: '-bottom-1.25', axis: 'horizontal', fullTarget: 'left-6 right-6', compactTarget: 'left-1/2 w-10 -translate-x-1/2' },
        { direction: 'left' as const,   enabled: props.resizeLeft,   position: '-left-1.25',   axis: 'vertical',   fullTarget: 'top-6 bottom-6', compactTarget: 'top-1/2 h-10 -translate-y-1/2' },
        { direction: 'right' as const,  enabled: props.resizeRight,  position: '-right-1.25',  axis: 'vertical',   fullTarget: 'top-6 bottom-6', compactTarget: 'top-1/2 h-10 -translate-y-1/2' },
    ]);

    // Corner handle configuration (shown only when both adjacent edges are enabled)
    const cornerHandles = computed(() => [
        { direction: 'top-left' as const,     enabled: props.resizeTop && props.resizeLeft,     cursor: 'cursor-nwse-resize', position: '-top-1 -left-1',     outerPosition: 'top-1.5 left-1.5',     innerBorder: 'rounded-tl-md border-l-2 border-t-2' },
        { direction: 'top-right' as const,    enabled: props.resizeTop && props.resizeRight,    cursor: 'cursor-nesw-resize', position: '-top-1 -right-1',    outerPosition: 'top-1.5 right-1.5',    innerBorder: 'rounded-tr-md border-r-2 border-t-2' },
        { direction: 'bottom-left' as const,  enabled: props.resizeBottom && props.resizeLeft,  cursor: 'cursor-nesw-resize', position: '-bottom-1 -left-1',  outerPosition: 'bottom-1.5 left-1.5',  innerBorder: 'rounded-bl-md border-b-2 border-l-2' },
        { direction: 'bottom-right' as const, enabled: props.resizeBottom && props.resizeRight, cursor: 'cursor-nwse-resize', position: '-bottom-1 -right-1', outerPosition: 'bottom-1.5 right-1.5', innerBorder: 'rounded-br-md border-b-2 border-r-2' },
    ]);

    // Collapses both dimensions to zero
    const collapse = () => {
        expandedWidth.value = width.value;
        expandedHeight.value = height.value;
        return animateSize(() => { width.value = 0; height.value = 0; });
    };

    // Expand helpers restore the last remembered size
    const expandWidth  = () => animateSize(() => { width.value = expandedWidth.value; });
    const expandHeight = () => animateSize(() => { height.value = expandedHeight.value; });
    const expand       = () => animateSize(() => { width.value = expandedWidth.value; height.value = expandedHeight.value; });

    // Resets to the initial props, skipping the animation
    const resetSize = () => {
        if (transitionTimer) clearTimeout(transitionTimer);
        isCollapsing.value = false;
        width.value = props.initialWidth;
        height.value = props.initialHeight;
    };

    // Expose methods for parent components
    defineExpose({
        collapse, collapseWidth, collapseHeight,
        expand, expandWidth, expandHeight,
        resetSize
    });

    const containerStyle = computed(() => ({
        width:  width.value  != null ? `${width.value}px`  : undefined,
        height: height.value != null ? `${height.value}px` : undefined,
    }));

    // Hides an edge handle once the container is too small to safely grab it
    const canShowEdgeHandle = (axis: string) => {
        const sideLength = axis === 'horizontal' ? renderedWidth.value : renderedHeight.value;
        return sideLength >= 72;
    };

    let resizing: ResizeDir | null = null;
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;
    const HANDLE_SAFE_SPACE = 32;
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

    // Begins a drag-resize on pointerdown
    const onPointerDown = (event: PointerEvent, direction: ResizeDir) => {
        if (!container.value || event.button !== 0) return;
        resizing = direction;
        startX = event.clientX;
        startY = event.clientY;
        startW = container.value.offsetWidth;
        startH = container.value.offsetHeight;
        event.preventDefault();
        event.stopPropagation();
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp, { once: true });
        window.addEventListener('pointercancel', onPointerUp, { once: true });
    };

    // Updates dimensions while resizing
    const onPointerMove = (event: PointerEvent) => {
        if (!resizing) return;

        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;

        const minWidth  = Math.max(props.minWidth, HANDLE_SAFE_SPACE);
        const minHeight = Math.max(props.minHeight, HANDLE_SAFE_SPACE);

        const parentWidth  = container.value?.parentElement?.offsetWidth ?? Infinity;
        const parentHeight = container.value?.parentElement?.offsetHeight ?? Infinity;

        const maxWidth  = props.constraintWidthToParent ? Math.max(minWidth, parentWidth) : props.maxWidth == -1 ? Infinity : props.maxWidth;
        const maxHeight = props.constraintHeightToParent ? Math.max(minHeight, parentHeight) : props.maxHeight == -1 ? Infinity : props.maxHeight;

        const movesRight  = resizing === 'right'  || resizing === 'top-right'   || resizing === 'bottom-right';
        const movesLeft   = resizing === 'left'   || resizing === 'top-left'    || resizing === 'bottom-left';
        const movesBottom = resizing === 'bottom' || resizing === 'bottom-left' || resizing === 'bottom-right';
        const movesTop    = resizing === 'top'    || resizing === 'top-left'    || resizing === 'top-right';

        // right handle
        if (movesRight) {
            width.value = clamp(startW + deltaX, minWidth, maxWidth);
        }

        // left handle
        if (movesLeft) {
            const newWidth = clamp(startW - deltaX, minWidth, maxWidth);
            width.value = newWidth;
        }

        // bottom handle
        if (movesBottom) {
            height.value = clamp(startH + deltaY, minHeight, maxHeight);
        }

        // top handle
        if (movesTop) {
            const newHeight = clamp(startH - deltaY, minHeight, maxHeight);
            height.value = newHeight;
        }

        renderedWidth.value  = container.value?.offsetWidth  ?? renderedWidth.value;
        renderedHeight.value = container.value?.offsetHeight ?? renderedHeight.value;
    };

    // Stops resizing and removes listeners
    const onPointerUp = (event: PointerEvent) => {
        resizing = null;

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
    };

    onMounted(() => {
        renderedWidth.value  = container.value?.offsetWidth  ?? 0;
        renderedHeight.value = container.value?.offsetHeight ?? 0;
    });
</script>

<template>
    <div ref="container" :style="containerStyle" :class="{ 'transition-500': isCollapsing }" class="relative overflow-hidden">
        <slot/>

        <!-- EDGE HANDLES -->
        <template v-for="handle in edgeHandles" :key="handle.direction">
            <div v-if="handle.enabled && !hideEdges && canShowEdgeHandle(handle.axis)"
                class="group absolute flex-center select-none touch-none z-5 transition-opacity opacity-70 hover:opacity-100"
                :class="[
                    handle.position,
                    handle.axis === 'horizontal' ? 'h-5 cursor-ns-resize' : 'w-5 cursor-ew-resize',
                    fullEdge ? handle.fullTarget : handle.compactTarget,
                ]"
                @pointerdown="onPointerDown($event, handle.direction)">

                <div class="pointer-events-none flex-center rounded-full bg-TBD-text-light transition-all dark:bg-TBD-text-dark"
                    :class="[
                        handle.axis === 'horizontal'
                            ? (fullEdge ? 'h-1 w-16 max-w-full group-hover:w-20' : 'h-1 w-6 group-hover:w-8')
                            : (fullEdge ? 'h-16 max-h-full w-1 group-hover:h-20' : 'h-6 w-1 group-hover:h-8'),
                    ]">

                    <div class="rounded-full bg-TBD-text-dark transition-all dark:bg-TBD-text-light"
                        :class="[
                            handle.axis === 'horizontal'
                                ? (fullEdge ? 'h-0.5 w-15.5 max-w-full group-hover:w-19.5' : 'h-0.5 w-5.5 group-hover:w-7.5')
                                : (fullEdge ? 'h-15.5 max-h-full w-0.5 group-hover:h-19.5' : 'h-5.5 w-0.5 group-hover:h-7.5'),
                        ]" />
                </div>
            </div>
        </template>

        <!-- CORNER HANDLES (shown when both adjacent edges are enabled) -->
        <template v-for="handle in cornerHandles" :key="handle.direction">
            <div v-if="handle.enabled && !hideCorners"
                class="group absolute h-6 w-6 select-none touch-none z-5 opacity-70 transition-opacity hover:opacity-100"
                :class="[handle.position, handle.cursor]"
                @pointerdown="onPointerDown($event, handle.direction)">

                <div class="pointer-events-none absolute h-3.5 w-3.5 border-TBD-text-light transition-all group-hover:h-4.5 group-hover:w-4.5 dark:border-TBD-text-dark"
                    :class="[handle.outerPosition, handle.innerBorder]">

                    <div class="pointer-events-none absolute h-3 w-3 border-TBD-text-dark transition-all group-hover:h-4 group-hover:w-4 dark:border-TBD-text-light"
                        :class="[handle.innerBorder]" />
                </div>
            </div>
        </template>
    </div>
</template>