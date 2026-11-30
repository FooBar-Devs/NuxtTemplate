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

    // smallest size that keeps the handles grabbable
    const HANDLE_SAFE_SPACE = 32;

    // edge handles are hidden below this side length
    const EDGE_HANDLE_MIN_SIZE = 72;

    // whether the container is large enough to show edge handles (only re-renders when this flips)
    const wideEnough = ref(true);
    const tallEnough = ref(true);

    // Hides an edge handle once the container is too small to safely grab it
    const canShowEdgeHandle = (axis: string) => axis === 'horizontal' ? wideEnough.value : tallEnough.value;

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

    // Visible viewport size (excludes scrollbars)
    const viewportSize = () => ({
        width:  document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
    });

    // Effective minimum size
    const minSize = () => ({
        width:  Math.max(props.minWidth, HANDLE_SAFE_SPACE),
        height: Math.max(props.minHeight, HANDLE_SAFE_SPACE),
    });

    // Applies a size to the refs and directly to the element, so it can be measured right away
    const applySize = (newWidth: number | null, newHeight: number | null) => {
        width.value = newWidth;
        height.value = newHeight;
        if (!container.value) return;
        if (newWidth  != null) container.value.style.width  = `${newWidth}px`;
        if (newHeight != null) container.value.style.height = `${newHeight}px`;
    };

    // Allowed area in viewport coordinates
    interface Bounds { left: number; right: number; top: number; bottom: number }

    // Shrinks the container when it overflows the allowed area. Works for any layout,
    // because it measures where the container actually ended up.
    const keepInBounds = (bounds: Bounds, checkWidth: boolean, checkHeight: boolean) => {
        const el = container.value;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const min = minSize();

        if (checkWidth && width.value != null) {
            const overflow = Math.max(0, rect.right - bounds.right) + Math.max(0, bounds.left - rect.left);
            if (overflow > 0) applySize(Math.max(min.width, width.value - overflow), height.value);
        }

        if (checkHeight && height.value != null) {
            const overflow = Math.max(0, rect.bottom - bounds.bottom) + Math.max(0, bounds.top - rect.top);
            if (overflow > 0) applySize(width.value, Math.max(min.height, height.value - overflow));
        }
    };

    // Resize direction as axis multipliers (-1 = grows towards left/top, 1 = towards right/bottom)
    const DIRECTION_AXES: Record<ResizeDir, { x: -1 | 0 | 1; y: -1 | 0 | 1 }> = {
        'top':          { x:  0, y: -1 },
        'bottom':       { x:  0, y:  1 },
        'left':         { x: -1, y:  0 },
        'right':        { x:  1, y:  0 },
        'top-left':     { x: -1, y: -1 },
        'top-right':    { x:  1, y: -1 },
        'bottom-left':  { x: -1, y:  1 },
        'bottom-right': { x:  1, y:  1 },
    };

    // Active drag state, computed once on pointerdown
    interface DragState {
        axes: { x: number; y: number };
        startX: number;
        startY: number;
        startW: number;
        startH: number;
        minW: number;
        minH: number;
        maxW: number;
        maxH: number;
        bounds: Bounds;
    }

    let drag: DragState | null = null;
    let latestPointer: { x: number; y: number } | null = null;
    let dragFrame = 0;

    // Applies the latest pointer position (at most once per animation frame)
    const applyDrag = () => {
        dragFrame = 0;
        if (!drag || !latestPointer) return;

        const { axes } = drag;
        const deltaX = latestPointer.x - drag.startX;
        const deltaY = latestPointer.y - drag.startY;

        applySize(
            axes.x ? clamp(drag.startW + axes.x * deltaX, drag.minW, drag.maxW) : width.value,
            axes.y ? clamp(drag.startH + axes.y * deltaY, drag.minH, drag.maxH) : height.value,
        );

        // never let the dragged size leave the screen
        keepInBounds(drag.bounds, axes.x !== 0, axes.y !== 0);
    };

    // Begins a drag-resize on pointerdown
    const onPointerDown = (event: PointerEvent, direction: ResizeDir) => {
        const el = container.value;
        if (!el || event.button !== 0) return;

        event.preventDefault();
        event.stopPropagation();

        const min = minSize();
        const parent = el.parentElement;
        const rect = el.getBoundingClientRect();
        const viewport = viewportSize();

        drag = {
            axes: DIRECTION_AXES[direction],
            startX: event.clientX,
            startY: event.clientY,
            startW: el.offsetWidth,
            startH: el.offsetHeight,
            minW: min.width,
            minH: min.height,
            maxW: props.constraintWidthToParent
                ? Math.max(min.width, parent?.offsetWidth ?? Infinity)
                : props.maxWidth === -1 ? Infinity : props.maxWidth,
            maxH: props.constraintHeightToParent
                ? Math.max(min.height, parent?.offsetHeight ?? Infinity)
                : props.maxHeight === -1 ? Infinity : props.maxHeight,
            // the screen, widened only by parts that were already off-screen when the drag started
            bounds: {
                left:   Math.min(0, rect.left),
                top:    Math.min(0, rect.top),
                right:  Math.max(viewport.width, rect.right),
                bottom: Math.max(viewport.height, rect.bottom),
            },
        };
        latestPointer = { x: event.clientX, y: event.clientY };

        const handle = event.currentTarget as HTMLElement;
        handle.setPointerCapture(event.pointerId);

        // keep the resize cursor and block text selection for the whole drag
        document.body.style.cursor = getComputedStyle(handle).cursor;
        document.body.style.userSelect = 'none';

        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', stopDrag);
        window.addEventListener('pointercancel', stopDrag);
    };

    // Stores the latest pointer position and schedules one update per frame
    const onPointerMove = (event: PointerEvent) => {
        if (!drag) return;
        latestPointer = { x: event.clientX, y: event.clientY };
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
    };

    // Stops resizing and removes listeners
    const stopDrag = () => {
        if (dragFrame) {
            cancelAnimationFrame(dragFrame);
            applyDrag(); // apply the final pointer position
        }
        drag = null;
        latestPointer = null;

        document.body.style.cursor = '';
        document.body.style.userSelect = '';

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);
    };

    // Re-fits the container when the browser window gets smaller
    let viewportFrame = 0;
    let lastViewport = { width: 0, height: 0 };

    const onWindowResize = () => {
        if (viewportFrame) return;
        viewportFrame = requestAnimationFrame(() => {
            viewportFrame = 0;
            const el = container.value;
            if (!el || drag || isCollapsing.value) return;

            const viewport = viewportSize();
            const rect = el.getBoundingClientRect();

            // only clamp an edge that was on screen before the window changed size
            keepInBounds({
                left:   Math.min(0, rect.left),
                top:    Math.min(0, rect.top),
                right:  rect.right  <= lastViewport.width  ? viewport.width  : Infinity,
                bottom: rect.bottom <= lastViewport.height ? viewport.height : Infinity,
            }, true, true);

            lastViewport = viewport;
        });
    };

    // Tracks the rendered size for handle visibility without reading layout on every move
    let resizeObserver: ResizeObserver | null = null;

    onMounted(() => {
        const el = container.value;
        if (!el) return;

        lastViewport = viewportSize();

        resizeObserver = new ResizeObserver(([entry]) => {
            const box = entry?.borderBoxSize?.[0];
            const w = box ? box.inlineSize : el.offsetWidth;
            const h = box ? box.blockSize : el.offsetHeight;
            wideEnough.value = w >= EDGE_HANDLE_MIN_SIZE;
            tallEnough.value = h >= EDGE_HANDLE_MIN_SIZE;
        });
        resizeObserver.observe(el);

        window.addEventListener('resize', onWindowResize, { passive: true });

        // an initial size larger than the screen is fitted right away
        keepInBounds({
            left: Math.min(0, el.getBoundingClientRect().left),
            top: Math.min(0, el.getBoundingClientRect().top),
            right: lastViewport.width,
            bottom: Infinity,
        }, true, false);
    });

    onBeforeUnmount(() => {
        if (drag) stopDrag();
        if (viewportFrame) cancelAnimationFrame(viewportFrame);
        if (transitionTimer) clearTimeout(transitionTimer);
        resizeObserver?.disconnect();
        window.removeEventListener('resize', onWindowResize);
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