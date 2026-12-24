<!-- @version 2.1.1 (ContainersResizableDiv, see utils/componentVersions.ts) -->
<script lang="ts">
    type ResizeDir = 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

    // Handle layout (module-level: the same for every instance). Handles sit inside the edges, so a container with
    // overflow-hidden does not clip them.
    const EDGE_HANDLES = [
        { direction: 'top' as const,    position: 'top-0',    axis: 'horizontal' as const, fullTarget: 'left-6 right-6', compactTarget: 'left-1/2 w-10 -translate-x-1/2' },
        { direction: 'bottom' as const, position: 'bottom-0', axis: 'horizontal' as const, fullTarget: 'left-6 right-6', compactTarget: 'left-1/2 w-10 -translate-x-1/2' },
        { direction: 'left' as const,   position: 'left-0',   axis: 'vertical' as const,   fullTarget: 'top-6 bottom-6', compactTarget: 'top-1/2 h-10 -translate-y-1/2' },
        { direction: 'right' as const,  position: 'right-0',  axis: 'vertical' as const,   fullTarget: 'top-6 bottom-6', compactTarget: 'top-1/2 h-10 -translate-y-1/2' },
    ];

    const CORNER_HANDLES = [
        { direction: 'top-left' as const,     cursor: 'cursor-nwse-resize', position: 'top-0 left-0',     outerPosition: 'top-1 left-1',     innerBorder: 'rounded-tl-md border-l-2 border-t-2' },
        { direction: 'top-right' as const,    cursor: 'cursor-nesw-resize', position: 'top-0 right-0',    outerPosition: 'top-1 right-1',    innerBorder: 'rounded-tr-md border-r-2 border-t-2' },
        { direction: 'bottom-left' as const,  cursor: 'cursor-nesw-resize', position: 'bottom-0 left-0',  outerPosition: 'bottom-1 left-1',  innerBorder: 'rounded-bl-md border-b-2 border-l-2' },
        { direction: 'bottom-right' as const, cursor: 'cursor-nwse-resize', position: 'bottom-0 right-0', outerPosition: 'bottom-1 right-1', innerBorder: 'rounded-br-md border-b-2 border-r-2' },
    ];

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

    const COLLAPSE_MS = 500;          // collapse / expand animation
    const HANDLE_SAFE_SPACE = 32;     // smallest size that keeps the handles grabbable
    const EDGE_HANDLE_MIN_SIZE = 72;  // edge handles are hidden below this side length
    const CORNER_HANDLE_MIN_SIZE = 48; // corner handles are hidden when either side is below this
    const KEY_STEP = 10;              // px per arrow key (1 with Shift)

    export interface ResizeSize { width: number; height: number }
</script>

<script setup lang="ts">
    const props = defineProps({
        // size (v-model:width / v-model:height); null = automatic until resized
        width:                     { type: [Number, null] as PropType<number | null>, default: undefined, required: false },
        height:                    { type: [Number, null] as PropType<number | null>, default: undefined, required: false },

        // size constraints (-1 or Infinity = no maximum)
        minWidth:                  { type: Number,  default: 0,        required: false }, // minimum width in px
        minHeight:                 { type: Number,  default: 0,        required: false }, // minimum height in px
        maxWidth:                  { type: Number,  default: -1,       required: false }, // maximum width in px
        maxHeight:                 { type: Number,  default: -1,       required: false }, // maximum height in px
        aspectRatio:               { type: Number,  default: -1,       required: false }, // keep width / height while resizing (-1 = free)

        // initial size (used when no v-model is bound, and by resetSize / double-click)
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

    const emit = defineEmits<{
        (e: 'update:width', value: number | null): void;
        (e: 'update:height', value: number | null): void;
        (e: 'resize', size: ResizeSize): void;        // every size change (drag, keys, collapse, reset, ...)
        (e: 'resize-start', size: ResizeSize): void;  // a drag began
        (e: 'resize-end', size: ResizeSize): void;    // a drag ended
    }>();

    // resizable container element
    const container = ref<HTMLElement | null>(null);

    // ------------------------------------------------------------------ limits

    const noMax = (value: number) => value === -1 || !Number.isFinite(value);

    // effective limits (min keeps the handles grabbable; max may come from the parent)
    function limits() {
        const parent = container.value?.parentElement;
        const minW = Math.max(props.minWidth, HANDLE_SAFE_SPACE);
        const minH = Math.max(props.minHeight, HANDLE_SAFE_SPACE);
        const maxW = props.constraintWidthToParent ? Math.max(minW, parent?.offsetWidth ?? Infinity) : (noMax(props.maxWidth) ? Infinity : props.maxWidth);
        const maxH = props.constraintHeightToParent ? Math.max(minH, parent?.offsetHeight ?? Infinity) : (noMax(props.maxHeight) ? Infinity : props.maxHeight);
        return { minW, minH, maxW: Math.max(minW, maxW), maxH: Math.max(minH, maxH) };
    }

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

    // clamps a size to the limits (null = automatic stays automatic)
    function clampSize(w: number | null, h: number | null): [number | null, number | null] {
        const l = limits();
        return [w == null ? null : clamp(w, l.minW, l.maxW), h == null ? null : clamp(h, l.minH, l.maxH)];
    }

    // ------------------------------------------------------------------ size state

    const [startW, startH] = [props.width ?? props.initialWidth, props.height ?? props.initialHeight];
    const width = ref<number | null>(startW ?? null);
    const height = ref<number | null>(startH ?? null);
    const expandedWidth = ref<number | null>(width.value);
    const expandedHeight = ref<number | null>(height.value);
    const isCollapsing = ref(false);
    let transitionTimer: ReturnType<typeof setTimeout> | undefined;

    // v-model in: the parent changed the size
    watch(() => props.width, (value) => { if (value !== undefined && value !== width.value) width.value = clampSize(value, null)[0]; });
    watch(() => props.height, (value) => { if (value !== undefined && value !== height.value) height.value = clampSize(null, value)[1]; });

    // v-model out + resize event for every change
    watch([width, height], ([w, h], [oldW, oldH]) => {
        if (w !== oldW) emit('update:width', w);
        if (h !== oldH) emit('update:height', h);
        const el = container.value;
        emit('resize', { width: w ?? el?.offsetWidth ?? 0, height: h ?? el?.offsetHeight ?? 0 });
    });

    // limits changed: keep the current size inside them
    watch(() => [props.minWidth, props.minHeight, props.maxWidth, props.maxHeight], () => {
        if (isCollapsing.value) return;
        const [w, h] = clampSize(width.value, height.value);
        width.value = w;
        height.value = h;
    });

    const currentSize = (): ResizeSize => ({
        width: container.value?.offsetWidth ?? width.value ?? 0,
        height: container.value?.offsetHeight ?? height.value ?? 0,
    });

    // ------------------------------------------------------------------ collapse / expand

    // Runs a size mutation on the next frame with the collapse/expand transition applied
    const animateSize = async (update: () => void) => {
        if (transitionTimer) clearTimeout(transitionTimer);

        isCollapsing.value = true;
        await nextTick();
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        update();
        transitionTimer = setTimeout(() => { isCollapsing.value = false; }, COLLAPSE_MS);
    };

    // an automatic (auto) size can not be animated: pin it to the measured px first
    function pinMeasuredSize(axis: 'width' | 'height') {
        const el = container.value;
        if (!el) return;
        if (axis === 'width' && width.value == null) { width.value = el.offsetWidth; el.style.width = `${el.offsetWidth}px`; }
        if (axis === 'height' && height.value == null) { height.value = el.offsetHeight; el.style.height = `${el.offsetHeight}px`; }
    }

    // Collapses only the width, remembering the previous value for expand()
    const collapseWidth = () => {
        pinMeasuredSize('width');
        expandedWidth.value = width.value;
        return animateSize(() => { width.value = 0; });
    };

    // Collapses only the height, remembering the previous value for expand()
    const collapseHeight = () => {
        pinMeasuredSize('height');
        expandedHeight.value = height.value;
        return animateSize(() => { height.value = 0; });
    };

    // Collapses both dimensions to zero
    const collapse = () => {
        pinMeasuredSize('width');
        pinMeasuredSize('height');
        expandedWidth.value = width.value;
        expandedHeight.value = height.value;
        return animateSize(() => { width.value = 0; height.value = 0; });
    };

    // Expand helpers restore the last remembered (measured) size, within the current limits (they may have changed
    // while collapsed, e.g. a max size that follows the window)
    const expandWidth  = () => animateSize(() => { width.value = clampSize(expandedWidth.value, null)[0]; });
    const expandHeight = () => animateSize(() => { height.value = clampSize(null, expandedHeight.value)[1]; });
    const expand       = () => animateSize(() => { [width.value, height.value] = clampSize(expandedWidth.value, expandedHeight.value); });

    // Resets to the initial props (within the limits), skipping the animation
    const resetSize = () => {
        if (transitionTimer) clearTimeout(transitionTimer);
        isCollapsing.value = false;
        const [w, h] = clampSize(props.initialWidth, props.initialHeight);
        width.value = w;
        height.value = h;
    };

    // Expose methods for parent components
    defineExpose({
        collapse, collapseWidth, collapseHeight,
        expand, expandWidth, expandHeight,
        resetSize,
    });

    const containerStyle = computed(() => ({
        width:  width.value  != null ? `${width.value}px`  : undefined,
        height: height.value != null ? `${height.value}px` : undefined,
        transition: isCollapsing.value ? `width ${COLLAPSE_MS}ms ease, height ${COLLAPSE_MS}ms ease` : undefined,
    }));

    // ------------------------------------------------------------------ handle visibility

    const enabledEdges = computed(() => ({
        top: props.resizeTop, bottom: props.resizeBottom, left: props.resizeLeft, right: props.resizeRight,
    }));
    const edgeEnabled = (direction: 'top' | 'bottom' | 'left' | 'right') => enabledEdges.value[direction];
    const cornerEnabled = (direction: ResizeDir) => {
        const [v, h] = direction.split('-') as ['top' | 'bottom', 'left' | 'right'];
        return enabledEdges.value[v] && enabledEdges.value[h];
    };

    // whether the container is large enough for the handles (only re-renders when these flip)
    const wideEnough = ref(true);
    const tallEnough = ref(true);
    const cornersFit = ref(true);
    const canShowEdgeHandle = (axis: string) => axis === 'horizontal' ? wideEnough.value : tallEnough.value;

    // ------------------------------------------------------------------ applying sizes

    // Visible viewport size (excludes scrollbars)
    const viewportSize = () => ({
        width:  document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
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

    // the screen, widened only by parts that are already off-screen
    function screenBounds(): Bounds {
        const rect = container.value!.getBoundingClientRect();
        const viewport = viewportSize();
        return {
            left:   Math.min(0, rect.left),
            top:    Math.min(0, rect.top),
            right:  Math.max(viewport.width, rect.right),
            bottom: Math.max(viewport.height, rect.bottom),
        };
    }

    // Shrinks the container when it overflows the allowed area. Works for any layout,
    // because it measures where the container actually ended up.
    const keepInBounds = (bounds: Bounds, checkWidth: boolean, checkHeight: boolean) => {
        const el = container.value;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const { minW, minH } = limits();

        if (checkWidth && width.value != null) {
            const overflow = Math.max(0, rect.right - bounds.right) + Math.max(0, bounds.left - rect.left);
            if (overflow > 0) applySize(Math.max(minW, width.value - overflow), height.value);
        }

        if (checkHeight && height.value != null) {
            const overflow = Math.max(0, rect.bottom - bounds.bottom) + Math.max(0, bounds.top - rect.top);
            if (overflow > 0) applySize(width.value, Math.max(minH, height.value - overflow));
        }
    };

    // Resolves a requested size for the axes being changed: aspect ratio, then limits
    function resolveSize(axes: { x: number; y: number }, w: number, h: number, l: ReturnType<typeof limits>): [number, number] {
        const ratio = props.aspectRatio > 0 ? props.aspectRatio : 0;
        if (ratio) {
            // the dragged axis leads (corners: width leads), the other follows
            if (axes.x) h = w / ratio;
            else w = h * ratio;
            // clamp while keeping the ratio
            const cw = clamp(w, Math.max(l.minW, l.minH * ratio), Math.min(l.maxW, l.maxH * ratio));
            return [cw, cw / ratio];
        }
        return [clamp(w, l.minW, l.maxW), clamp(h, l.minH, l.maxH)];
    }

    // ------------------------------------------------------------------ mouse / touch drag

    // Active drag state, computed once on pointerdown
    interface DragState {
        axes: { x: number; y: number };
        startX: number;
        startY: number;
        startW: number;
        startH: number;
        limits: ReturnType<typeof limits>;
        bounds: Bounds;
        cursor: string;
        userSelect: string;
    }

    let drag: DragState | null = null;
    let latestPointer: { x: number; y: number } | null = null;
    let dragFrame = 0;

    // Applies the latest pointer position (at most once per animation frame)
    const applyDrag = () => {
        dragFrame = 0;
        if (!drag || !latestPointer) return;

        const { axes } = drag;
        const w = axes.x ? drag.startW + axes.x * (latestPointer.x - drag.startX) : (width.value ?? drag.startW);
        const h = axes.y ? drag.startH + axes.y * (latestPointer.y - drag.startY) : (height.value ?? drag.startH);
        const [nextW, nextH] = resolveSize(axes, w, h, drag.limits);
        const keepRatio = props.aspectRatio > 0;

        applySize(axes.x || keepRatio ? nextW : width.value, axes.y || keepRatio ? nextH : height.value);

        // never let the dragged size leave the screen
        keepInBounds(drag.bounds, axes.x !== 0 || keepRatio, axes.y !== 0 || keepRatio);
    };

    // Begins a drag-resize on pointerdown
    const onPointerDown = (event: PointerEvent, direction: ResizeDir) => {
        const el = container.value;
        if (!el || event.button !== 0) return;

        event.preventDefault();
        event.stopPropagation();

        drag = {
            axes: DIRECTION_AXES[direction],
            startX: event.clientX,
            startY: event.clientY,
            startW: el.offsetWidth,
            startH: el.offsetHeight,
            limits: limits(),
            bounds: screenBounds(),
            // restored afterwards (instead of wiping whatever was set inline before)
            cursor: document.body.style.cursor,
            userSelect: document.body.style.userSelect,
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

        emit('resize-start', currentSize());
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
        if (drag) {
            document.body.style.cursor = drag.cursor;
            document.body.style.userSelect = drag.userSelect;
        }
        drag = null;
        latestPointer = null;

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);

        emit('resize-end', currentSize());
    };

    // ------------------------------------------------------------------ keyboard

    // Arrows resize by 10px (Shift: 1px) in the handle's direction; Home / End go to the minimum / maximum
    function onHandleKeydown(event: KeyboardEvent, direction: ResizeDir) {
        const el = container.value;
        if (!el) return;
        const axes = DIRECTION_AXES[direction];
        const step = event.shiftKey ? 1 : KEY_STEP;
        const l = limits();
        let w = el.offsetWidth;
        let h = el.offsetHeight;

        switch (event.key) {
            case 'ArrowRight': if (!axes.x) return; w += step * axes.x; break;
            case 'ArrowLeft':  if (!axes.x) return; w -= step * axes.x; break;
            case 'ArrowDown':  if (!axes.y) return; h += step * axes.y; break;
            case 'ArrowUp':    if (!axes.y) return; h -= step * axes.y; break;
            case 'Home': if (axes.x) w = l.minW; if (axes.y) h = l.minH; break;
            case 'End':
                if (axes.x && Number.isFinite(l.maxW)) w = l.maxW;
                if (axes.y && Number.isFinite(l.maxH)) h = l.maxH;
                break;
            default: return;
        }
        event.preventDefault();

        // with an aspect ratio on a corner, the axis of the pressed arrow leads (Home / End: width)
        const lead = event.key === 'ArrowUp' || event.key === 'ArrowDown' ? { x: 0, y: 1 } : { x: 1, y: 0 };
        const [nextW, nextH] = resolveSize(axes.x && axes.y ? lead : axes, w, h, l);
        const keepRatio = props.aspectRatio > 0;
        applySize(axes.x || keepRatio ? nextW : width.value, axes.y || keepRatio ? nextH : height.value);
        keepInBounds(screenBounds(), true, true);
    }

    // value for aria-valuenow / min / max of a handle (width for side / corner handles, height for top / bottom)
    const handleAria = (axis: 'horizontal' | 'vertical' | 'both') => {
        const l = limits();
        const useHeight = axis === 'horizontal';
        const value = useHeight ? (height.value ?? container.value?.offsetHeight ?? 0) : (width.value ?? container.value?.offsetWidth ?? 0);
        const max = useHeight ? l.maxH : l.maxW;
        return {
            'aria-valuenow': Math.round(value),
            'aria-valuemin': useHeight ? l.minH : l.minW,
            'aria-valuemax': Number.isFinite(max) ? max : undefined,
        };
    };

    // ------------------------------------------------------------------ window resize & observers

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
            cornersFit.value = w >= CORNER_HANDLE_MIN_SIZE && h >= CORNER_HANDLE_MIN_SIZE;
        });
        resizeObserver.observe(el);

        window.addEventListener('resize', onWindowResize, { passive: true });

        // the initial size respects the limits, and a size larger than the screen is fitted right away
        const [w, h] = clampSize(width.value, height.value);
        if (w !== width.value || h !== height.value) applySize(w, h);

        // a bound v-model that starts empty (null) gets the size that initialWidth / initialHeight gave
        if (props.width === null && width.value !== null) emit('update:width', width.value);
        if (props.height === null && height.value !== null) emit('update:height', height.value);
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
    <div ref="container" :style="containerStyle" class="relative overflow-hidden">
        <slot/>

        <!-- EDGE HANDLES (focusable separators: arrows resize, Home/End min/max, double-click resets) -->
        <template v-for="handle in EDGE_HANDLES" :key="handle.direction">
            <div v-if="edgeEnabled(handle.direction) && !hideEdges && canShowEdgeHandle(handle.axis)"
                role="separator" tabindex="0" :aria-orientation="handle.axis" :aria-label="$t('ui.resize.handle', { edge: $t(`ui.resize.edges.${handle.direction}`) })"
                v-bind="handleAria(handle.axis)"
                class="group absolute flex-center select-none touch-none z-5 transition-opacity opacity-70 hover:opacity-100 focus-visible:opacity-100
                    outline-none rounded-full focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                :class="[
                    handle.position,
                    handle.axis === 'horizontal' ? 'h-3 cursor-ns-resize' : 'w-3 cursor-ew-resize',
                    fullEdge ? handle.fullTarget : handle.compactTarget,
                ]"
                @pointerdown="onPointerDown($event, handle.direction)"
                @keydown="onHandleKeydown($event, handle.direction)"
                @dblclick="resetSize">

                <div class="pointer-events-none flex-center rounded-full bg-UI-text-light transition-all dark:bg-UI-text-dark"
                    :class="[
                        handle.axis === 'horizontal'
                            ? (fullEdge ? 'h-1 w-16 max-w-full group-hover:w-20' : 'h-1 w-6 group-hover:w-8')
                            : (fullEdge ? 'h-16 max-h-full w-1 group-hover:h-20' : 'h-6 w-1 group-hover:h-8'),
                    ]">

                    <div class="rounded-full bg-UI-text-dark transition-all dark:bg-UI-text-light"
                        :class="[
                            handle.axis === 'horizontal'
                                ? (fullEdge ? 'h-0.5 w-15.5 max-w-full group-hover:w-19.5' : 'h-0.5 w-5.5 group-hover:w-7.5')
                                : (fullEdge ? 'h-15.5 max-h-full w-0.5 group-hover:h-19.5' : 'h-5.5 w-0.5 group-hover:h-7.5'),
                        ]" />
                </div>
            </div>
        </template>

        <!-- CORNER HANDLES (when both adjacent edges are enabled and the box is big enough) -->
        <template v-for="handle in CORNER_HANDLES" :key="handle.direction">
            <div v-if="cornerEnabled(handle.direction) && !hideCorners && cornersFit"
                role="separator" tabindex="0" :aria-label="$t('ui.resize.handle', { edge: $t(`ui.resize.edges.${handle.direction}`) })"
                v-bind="handleAria('both')"
                class="group absolute h-6 w-6 select-none touch-none z-5 opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100
                    outline-none rounded-md focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                :class="[handle.position, handle.cursor]"
                @pointerdown="onPointerDown($event, handle.direction)"
                @keydown="onHandleKeydown($event, handle.direction)"
                @dblclick="resetSize">

                <div class="pointer-events-none absolute h-3.5 w-3.5 border-UI-text-light transition-all group-hover:h-4.5 group-hover:w-4.5 dark:border-UI-text-dark"
                    :class="[handle.outerPosition, handle.innerBorder]">

                    <div class="pointer-events-none absolute h-3 w-3 border-UI-text-dark transition-all group-hover:h-4 group-hover:w-4 dark:border-UI-text-light"
                        :class="[handle.innerBorder]" />
                </div>
            </div>
        </template>
    </div>
</template>
