// Zoom & pan for an element inside a container (wheel towards the cursor, drag to pan, pinch, double-click, keys).
// The zoomed element gets `style` (transform with origin 0 0); the container gets the handlers.
// Zoom 1 is the content fitted to the container; a min below 1 lets it zoom out further (it stays centred then).
export function useImageZoom(container: Ref<HTMLElement | null>, options: {
    enabled: () => boolean;      // whether zooming is allowed right now
    min?: () => number;          // minimum zoom (default 1)
    max?: () => number;          // maximum zoom (default 8)
    doubleClickZoom?: () => number; // zoom level of a double-click (default 2)
}) {
    const zoom = ref(1);
    const x = ref(0);
    const y = ref(0);
    const dragging = ref(false);
    const reducedMotion = usePreferredReducedMotion();

    const min = () => options.min?.() ?? 1;
    const max = () => options.max?.() ?? 8;

    // pointers currently down (for pan and pinch) and drag distance (to tell a drag from a click)
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinchDistance = 0;
    let pinchMid = { x: 0, y: 0 };

    const size = () => ({ width: container.value?.clientWidth ?? 0, height: container.value?.clientHeight ?? 0 });

    // zoomed in: keep the content covering the container (no empty space at the edges); zoomed out: keep it centred
    function clampPan() {
        const { width, height } = size();
        if (zoom.value <= 1) {
            x.value = (width - width * zoom.value) / 2;
            y.value = (height - height * zoom.value) / 2;
            return;
        }
        x.value = Math.min(0, Math.max(width - width * zoom.value, x.value));
        y.value = Math.min(0, Math.max(height - height * zoom.value, y.value));
    }

    // zooms to `level` keeping the point (px, py) of the container under the same spot
    function setZoom(level: number, px?: number, py?: number) {
        const { width, height } = size();
        const next = Math.min(max(), Math.max(min(), level));
        const cx = px ?? width / 2;
        const cy = py ?? height / 2;

        x.value = cx - (cx - x.value) * (next / zoom.value);
        y.value = cy - (cy - y.value) * (next / zoom.value);
        zoom.value = next;
        clampPan();
    }

    // back to the fitted size (zoom 1, or the nearest allowed level)
    const reset = () => { zoom.value = Math.min(max(), Math.max(min(), 1)); clampPan(); };
    const zoomIn = () => setZoom(zoom.value * 1.5);
    const zoomOut = () => setZoom(zoom.value / 1.5);

    // point of an event relative to the container
    function localPoint(event: { clientX: number; clientY: number }) {
        const rect = container.value?.getBoundingClientRect();
        return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
    }

    function onWheel(event: WheelEvent) {
        if (!options.enabled()) return;
        event.preventDefault();
        const point = localPoint(event);
        setZoom(zoom.value * Math.exp(-event.deltaY * 0.0015), point.x, point.y);
    }

    function onPointerDown(event: PointerEvent) {
        if (!options.enabled()) return;
        (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size === 1) moved = 0;
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
            pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
            pinchMid = localPoint({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
        }
        dragging.value = true;
    }

    function onPointerMove(event: PointerEvent) {
        const last = pointers.get(event.pointerId);
        if (!last) return;
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        moved += Math.abs(dx) + Math.abs(dy);

        if (pointers.size === 2) {
            // pinch: zoom by the distance change around the midpoint, pan by the midpoint movement
            const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            const mid = localPoint({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
            x.value += mid.x - pinchMid.x;
            y.value += mid.y - pinchMid.y;
            if (pinchDistance) setZoom(zoom.value * (distance / pinchDistance), mid.x, mid.y);
            pinchDistance = distance;
            pinchMid = mid;
        } else if (zoom.value > 1) {
            x.value += dx;
            y.value += dy;
            clampPan();
        }
    }

    function onPointerUp(event: PointerEvent) {
        pointers.delete(event.pointerId);
        if (pointers.size < 2) pinchDistance = 0;
        if (pointers.size === 0) dragging.value = false;
    }

    function onDoubleClick(event: MouseEvent) {
        if (!options.enabled()) return;
        if (zoom.value !== 1) return reset();
        const point = localPoint(event);
        setZoom(options.doubleClickZoom?.() ?? 2, point.x, point.y);
    }

    // + / - / 0 zoom, arrows pan while zoomed; returns true when the key was used
    function onKeydown(event: KeyboardEvent): boolean {
        if (!options.enabled()) return false;
        const step = 40;
        switch (event.key) {
            case '+': case '=': zoomIn(); break;
            case '-': case '_': zoomOut(); break;
            case '0': reset(); break;
            case 'ArrowLeft':  if (zoom.value <= 1) return false; x.value += step; clampPan(); break;
            case 'ArrowRight': if (zoom.value <= 1) return false; x.value -= step; clampPan(); break;
            case 'ArrowUp':    if (zoom.value <= 1) return false; y.value += step; clampPan(); break;
            case 'ArrowDown':  if (zoom.value <= 1) return false; y.value -= step; clampPan(); break;
            default: return false;
        }
        event.preventDefault();
        return true;
    }

    // true when the last pointer interaction was a drag (so a click handler can ignore it)
    const wasDragged = () => moved > 4;

    const style = computed(() => ({
        transform: `translate(${x.value}px, ${y.value}px) scale(${zoom.value})`,
        transformOrigin: '0 0',
        transition: dragging.value || reducedMotion.value === 'reduce' ? 'none' : 'transform 150ms ease-out',
    }));

    // the container size changed (resize, fullscreen): keep the pan valid
    useResizeObserver(container, clampPan);

    return {
        zoom, x, y, dragging, style,
        setZoom, zoomIn, zoomOut, reset, wasDragged,
        handlers: { onWheel, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onDoubleClick },
        onKeydown,
    };
}
