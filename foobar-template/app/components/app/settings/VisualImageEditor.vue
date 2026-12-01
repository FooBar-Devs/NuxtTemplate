<script setup lang="ts">
    import type { Directive } from 'vue';

    type Variant = 'light' | 'dark';
    type DragMode = 'move' | 'resize' | 'rotate';

    const props = defineProps({
        // theme variant opened first
        variant:    { type: String as PropType<Variant>, default: 'light', required: false },

        // image selected when the editor opens
        startIndex: { type: Number, default: 0, required: false },
    });

    // editor visibility (v-model:open)
    const open = defineModel<boolean>('open', { default: false });

    const themeStore = useThemeStore();

    // v-tip="'text'": shows the app tooltip (useTooltip) while hovering the element
    const vTip: Directive<HTMLElement, string | undefined> = {
        mounted(el, binding) {
            el.dataset.tip = binding.value ?? '';
            el.addEventListener('mouseenter', () => { if (el.dataset.tip) setTooltip(el.dataset.tip); });
            el.addEventListener('mouseleave', () => setTooltip());
            el.addEventListener('pointerdown', () => setTooltip());
        },
        updated(el, binding) {
            if (el.dataset.tip === (binding.value ?? '')) return;
            el.dataset.tip = binding.value ?? '';
            if (el.matches(':hover')) setTooltip(el.dataset.tip || undefined);
        },
        beforeUnmount(el) {
            if (el.matches(':hover')) setTooltip();
        },
    };

    // max images per theme variant
    const MAX_IMAGES = 10;

    // smallest size an image can be resized to (stage px)
    const MIN_SIZE = 8;

    // 1x1 transparent pixel used for url: 'transparent' images (background-only images)
    const TRANSPARENT_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    const BLEND_MODES = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge',
        'color-burn', 'soft-light', 'hard-light', 'difference', 'exclusion', 'luminosity'];
    // example image for the object-fit previews (portrait, so every mode looks different in a 4:3 frame)
    const FIT_PREVIEW_IMAGE = 'https://upload.wikimedia.org/wikipedia/sco/7/70/Bob_at_Easel.jpg?utm_source=sco.wikipedia.org&utm_campaign=imageinfo&utm_content=original';

    // object-fit options shown as previews (fill is the browser default)
    const FIT_MODES = [
        { value: 'cover',      label: 'Pokrij' },
        { value: 'contain',    label: 'Sadrži' },
        { value: 'fill',       label: 'Rastegni' }
    ];

    // ------------------------------------------------------------------ selection

    const activeVariant = ref<Variant>(props.variant);
    const selected = ref(0);

    const images = computed(() => themeStore.selectedTheme.images[activeVariant.value]);
    const current = computed<ThemeImage | undefined>(() => images.value[selected.value]);
    const declarations = computed(() => parseCssStyle(current.value?.style ?? ''));

    // v-model helpers for the selected image (always strings, write only when an image is selected)
    const currentUrl = computed({
        get: () => current.value?.url ?? '',
        set: (value: string) => { if (current.value) current.value.url = value; },
    });
    const currentStyle = computed({
        get: () => current.value?.style ?? '',
        set: (value: string) => { if (current.value) current.value.style = value; },
    });

    // remounts the property inputs when their source changes outside of them
    const formKey = ref(0);

    // selects an image by index; -1 deselects
    const selectImage = (index: number) => {
        if (index === selected.value) return;
        selected.value = index;
        formKey.value++;
    };

    // clicking the selected row in the list deselects it
    const toggleSelect = (index: number) => selectImage(index === selected.value ? -1 : index);

    const switchVariant = (variant: Variant) => {
        if (variant === activeVariant.value) return;
        zoom.value = 1;
        pan.value = { x: 0, y: 0 };
        activeVariant.value = variant;
        selected.value = 0;
        formKey.value++;
    };

    // the edited variant and the app's light/dark mode always match:
    // switching the tab switches the whole app, and toggling the app mode elsewhere switches the tab
    watch(activeVariant, (variant) => {
        if (open.value && themeStore.isDarkMode !== (variant === 'dark')) {
            themeStore.toggleTheme();
        }
    });
    watch(() => themeStore.isDarkMode, (dark) => {
        if (open.value) {
            switchVariant(dark ? 'dark' : 'light')
        };
    });

    // Resolves the image source the same way the page background does
    const imageSrc = (image: ThemeImage) =>
        image.url === '' ? 'https://picsum.photos/200'
            : image.url === 'transparent' ? TRANSPARENT_PIXEL
                : image.url;

    // File name shown in the image list
    const imageLabel = (image: ThemeImage, index: number) => {
        const name = image.url.split(/[?#]/)[0]?.split('/').pop();
        return image.url && image.url !== 'transparent' && name ? decodeURIComponent(name) : `Slika ${index + 1}`;
    };

    // ------------------------------------------------------------------ history (undo / redo / cancel)

    interface Snapshot { variant: Variant; images: ThemeImage[] }
    const undoStack: Snapshot[] = [];
    const redoStack: Snapshot[] = [];
    const canUndo = ref(false);
    const canRedo = ref(false);
    let lastHistoryKey = '';
    let lastHistoryTime = 0;

    // theme state when the editor was opened (restored by "Odustani")
    let initialImages: ThemeImages | null = null;
    let initialColors: RootColors | null = null;
    let initialName = '';

    const takeSnapshot = (variant: Variant): Snapshot =>
        ({ variant, images: JSONIFY(themeStore.selectedTheme.images[variant]) });

    const syncHistoryFlags = () => {
        canUndo.value = undoStack.length > 0;
        canRedo.value = redoStack.length > 0;
    };

    const clearHistory = () => {
        undoStack.length = 0;
        redoStack.length = 0;
        lastHistoryKey = '';
        syncHistoryFlags();
    };

    // Saves the current images before a change; repeated changes with the same key are merged
    const pushHistory = (key = '') => {
        const now = Date.now();
        if (key && key === lastHistoryKey && now - lastHistoryTime < 800) {
            lastHistoryTime = now;
            return;
        }
        lastHistoryKey = key;
        lastHistoryTime = now;
        undoStack.push(takeSnapshot(activeVariant.value));
        if (undoStack.length > 100) undoStack.shift();
        redoStack.length = 0;
        syncHistoryFlags();
    };

    const restoreSnapshot = (snapshot: Snapshot) => {
        themeStore.selectedTheme.images[snapshot.variant] = JSONIFY(snapshot.images);
        activeVariant.value = snapshot.variant;
        selected.value = Math.min(selected.value, snapshot.images.length - 1);
        lastHistoryKey = '';
        formKey.value++;
    };

    const undo = () => {
        const snapshot = undoStack.pop();
        if (!snapshot) return;
        redoStack.push(takeSnapshot(snapshot.variant));
        restoreSnapshot(snapshot);
        syncHistoryFlags();
    };

    const redo = () => {
        const snapshot = redoStack.pop();
        if (!snapshot) return;
        undoStack.push(takeSnapshot(snapshot.variant));
        restoreSnapshot(snapshot);
        syncHistoryFlags();
    };

    // Discards every change made since the editor was opened and closes it
    const cancel = () => {
        if (initialImages) {
            themeStore.selectedTheme.images.light = JSONIFY(initialImages.light);
            themeStore.selectedTheme.images.dark = JSONIFY(initialImages.dark);
        }
        if (initialColors) themeStore.selectedTheme.colors = JSONIFY(initialColors);
        if (initialName) themeStore.selectedTheme.name = initialName;
        open.value = false;
    };

    // Edits the selected image's CSS while keeping unknown declarations
    const editStyle = (mutate: (d: CssDeclarations) => void, historyKey?: string) => {
        const image = current.value;
        if (!image) return;
        if (historyKey !== undefined) pushHistory(historyKey);
        const d = parseCssStyle(image.style);
        mutate(d);
        image.style = serializeCssStyle(d);
    };

    // ------------------------------------------------------------------ stage

    // the stage is a scaled copy of the real viewport, so percentages and px match the page
    const viewport = ref({ width: 1920, height: 1080 });
    const stageHost = ref<HTMLElement | null>(null);
    const stage = ref<HTMLElement | null>(null);

    // view: the fitted scale times the zoom, plus a pan offset (host px) from the centered position
    const fitScale = ref(0.5);
    const zoom = ref(1);
    const pan = ref({ x: 0, y: 0 });
    const hostSize = ref({ width: 0, height: 0 });

    // floating panels over the canvas; the "fit" view centers the screen in the space between them
    const headerEl = ref<HTMLElement | null>(null);
    const leftPanelEl = ref<HTMLElement | null>(null);
    const rightPanelEl = ref<HTMLElement | null>(null);
    const viewInsets = ref({ left: 0, right: 0, top: 0, bottom: 0 });
    const scale = computed(() => fitScale.value * zoom.value);

    const MIN_ZOOM = 0.1;
    const MAX_ZOOM = 10;

    const updateViewport = () => {
        viewport.value = {
            width: document.documentElement.clientWidth,
            height: document.documentElement.clientHeight,
        };
    };

    // Measures how much of the canvas the floating panels cover
    const measureInsets = () => {
        const host = stageHost.value;
        if (!host) return;
        const hostRect = host.getBoundingClientRect();
        const header = headerEl.value?.getBoundingClientRect();
        const left = leftPanelEl.value?.getBoundingClientRect();
        const right = rightPanelEl.value?.getBoundingClientRect();
        viewInsets.value = {
            top: header ? Math.max(0, header.bottom - hostRect.top) : 0,
            left: left ? Math.max(0, left.right - hostRect.left) : 0,
            right: right ? Math.max(0, hostRect.right - right.left) : 0,
            bottom: 0,
        };
    };

    // free canvas area between the panels
    const freeArea = computed(() => ({
        width: Math.max(1, hostSize.value.width - viewInsets.value.left - viewInsets.value.right),
        height: Math.max(1, hostSize.value.height - viewInsets.value.top - viewInsets.value.bottom),
    }));

    const updateScale = () => {
        const host = stageHost.value;
        if (!host) return;
        hostSize.value = { width: host.clientWidth, height: host.clientHeight };
        measureInsets();
        // "fit" view: the screen fills the full width or height of the free area
        const padding = 16;
        fitScale.value = Math.max(0.01, Math.min(
            (freeArea.value.width - padding) / viewport.value.width,
            (freeArea.value.height - padding) / viewport.value.height,
        ));
    };

    // top-left corner of the screen at a given scale, before panning (centered in the free area)
    const baseOrigin = (atScale: number) => ({
        x: viewInsets.value.left + (freeArea.value.width - viewport.value.width * atScale) / 2,
        y: viewInsets.value.top + (freeArea.value.height - viewport.value.height * atScale) / 2,
    });

    // top-left corner of the screen inside the host
    const stageOrigin = computed(() => {
        const base = baseOrigin(scale.value);
        return { x: base.x + pan.value.x, y: base.y + pan.value.y };
    });

    // Zooms to a new level while keeping the point under (clientX, clientY) in place
    const zoomTo = (value: number, clientX?: number, clientY?: number) => {
        const host = stageHost.value;
        if (!host) return;
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
        const rect = host.getBoundingClientRect();
        const anchorX = clientX !== undefined ? clientX - rect.left : hostSize.value.width / 2;
        const anchorY = clientY !== undefined ? clientY - rect.top : hostSize.value.height / 2;

        // stage point under the anchor, before zooming
        const stageX = (anchorX - stageOrigin.value.x) / scale.value;
        const stageY = (anchorY - stageOrigin.value.y) / scale.value;

        zoom.value = next;
        const newScale = scale.value;
        const base = baseOrigin(newScale);
        pan.value = {
            x: anchorX - stageX * newScale - base.x,
            y: anchorY - stageY * newScale - base.y,
        };
    };

    const zoomBy = (factor: number, clientX?: number, clientY?: number) => zoomTo(zoom.value * factor, clientX, clientY);

    // Fits the whole screen into the free area between the panels
    const resetView = () => {
        updateScale();
        zoom.value = 1;
        pan.value = { x: 0, y: 0 };
    };

    // zoom shown as % of the real size
    const zoomPercent = computed(() => Math.round(scale.value * 100));

    // Ctrl/⌘ + wheel (or touchpad pinch) zooms at the cursor, plain wheel / two-finger scroll pans
    const onWheel = (event: WheelEvent) => {
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? hostSize.value.height : 1;
        const dx = event.deltaX * unit;
        const dy = event.deltaY * unit;
        if (event.ctrlKey || event.metaKey) {
            zoomBy(Math.exp(-dy * 0.0025), event.clientX, event.clientY);
        } else if (event.shiftKey && !dx) {
            pan.value = { x: pan.value.x - dy, y: pan.value.y };
        } else {
            pan.value = { x: pan.value.x - dx, y: pan.value.y - dy };
        }
    };

    // panning by dragging empty space, with the middle mouse button, or while holding Space
    const spaceHeld = ref(false);
    const isPanning = ref(false);
    let panStart = { x: 0, y: 0, panX: 0, panY: 0 };
    let panMoved = false;
    let panCanDeselect = false;

    const onPanMove = (event: PointerEvent) => {
        if (Math.hypot(event.clientX - panStart.x, event.clientY - panStart.y) > 3) panMoved = true;
        pan.value = {
            x: panStart.panX + event.clientX - panStart.x,
            y: panStart.panY + event.clientY - panStart.y,
        };
    };

    const stopPan = () => {
        // a click (no drag) on empty canvas deselects
        if (isPanning.value && !panMoved && panCanDeselect) selectImage(-1);
        isPanning.value = false;
        window.removeEventListener('pointermove', onPanMove);
        window.removeEventListener('pointerup', stopPan);
        window.removeEventListener('pointercancel', stopPan);
    };

    // Starts panning; images and handles stop the event, so this only runs on empty space
    // (or anywhere with Space / the middle button)
    const onHostPointerDown = (event: PointerEvent) => {
        if (event.button !== 0 && event.button !== 1) return;
        event.preventDefault();
        isPanning.value = true;
        panMoved = false;
        panCanDeselect = event.button === 0 && !spaceHeld.value;
        panStart = { x: event.clientX, y: event.clientY, panX: pan.value.x, panY: pan.value.y };
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', onPanMove, { passive: true });
        window.addEventListener('pointerup', stopPan);
        window.addEventListener('pointercancel', stopPan);
    };

    // pan instead of editing while Space or the middle button is used
    const wantsPan = (event: PointerEvent) => spaceHeld.value || event.button === 1;

    // image elements on the stage, by index
    const imageEls: Array<HTMLImageElement | null> = [];
    const setImageEl = (el: unknown, index: number) => {
        imageEls[index] = (el as HTMLImageElement | null) ?? null;
    };

    // ------------------------------------------------------------------ app preview

    // the real app, loaded non-interactively behind/in front of the images to test z-index
    const previewFrame = ref<HTMLIFrameElement | null>(null);
    const previewReady = ref(false);
    const previewSrc = ref('');

    // hides the frame's own background, theme images and settings panel
    const PREVIEW_CSS = `
        html, body { background: transparent !important; }
        [data-app-root] { background: none !important; }
        [data-theme-images], [data-theme-editor-hide] { display: none !important; }
    `;

    // theme colors of the edited variant, as CSS variables
    const variantColors = computed(() => {
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[activeVariant.value].forEach((color) => {
            vars[color.property] = color.value;
            vars[`${color.property}-rgb`] = color.value.replace(/[^\d,]/g, '');
        });
        return vars;
    });

    // Applies the preview styles and the edited variant (light/dark) inside the frame
    const applyPreview = () => {
        const doc = previewFrame.value?.contentDocument;
        if (!doc?.head || !doc.body) return;

        let style = doc.getElementById('theme-preview-style');
        if (!style) {
            style = doc.createElement('style');
            style.id = 'theme-preview-style';
            doc.head.appendChild(style);
        }
        style.textContent = PREVIEW_CSS;

        // the frame switches its own store (so every element follows) and applies these colors:
        // the other variant underneath, the edited variant on top, like the app root
        const other: Variant = activeVariant.value === 'dark' ? 'light' : 'dark';
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[other].forEach((color) => {
            vars[color.property] = color.value;
            vars[`${color.property}-rgb`] = color.value.replace(/[^\d,]/g, '');
        });
        Object.assign(vars, variantColors.value);

        previewFrame.value?.contentWindow?.postMessage(
            { type: 'theme-preview', dark: activeVariant.value === 'dark', vars },
            window.location.origin,
        );
        previewReady.value = true;
    };

    const onPreviewMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.source !== previewFrame.value?.contentWindow) return;
        if (event.data?.type === 'theme-preview-ready') applyPreview();
    };

    watch([activeVariant, variantColors], applyPreview, { deep: true });

    // ------------------------------------------------------------------ geometry

    // selected image box in stage px: center, visual size (incl. scale) and rotation
    interface Box { cx: number; cy: number; w: number; h: number; rot: number }
    const box = ref<Box | null>(null);

    const toNumber = (value: string | undefined) => {
        if (!value) return NaN;
        return value.trim().endsWith('%') ? parseFloat(value) / 100 : parseFloat(value);
    };

    // Reads the individual `scale` property ("2", "200%", "1.5 2")
    const readScale = (d: CssDeclarations) => {
        const value = getCssValue(d, 'scale');
        if (!value || value === 'none') return { x: 1, y: 1 };
        const [first, second] = value.split(/\s+/);
        const x = Number.isFinite(toNumber(first)) ? toNumber(first) : 1;
        const y = Number.isFinite(toNumber(second)) ? toNumber(second) : x;
        return { x: x || 1, y: y || 1 };
    };

    // Reads the individual `rotate` property in degrees
    const readRotation = (d: CssDeclarations) => {
        const match = getCssValue(d, 'rotate').match(/^(-?[\d.]+)\s*(deg|turn|rad)?$/);
        if (!match) return 0;
        const value = parseFloat(match[1] ?? '0');
        if (match[2] === 'turn') return value * 360;
        if (match[2] === 'rad') return value * 180 / Math.PI;
        return value;
    };

    // Measures the selected image on the stage
    const measure = () => {
        const el = imageEls[selected.value];
        const stageEl = stage.value;
        if (!el || !stageEl || !current.value || current.value.hidden) {
            box.value = null;
            return;
        }
        const d = parseCssStyle(current.value.style);
        const s = readScale(d);
        const rect = el.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const k = scale.value;
        box.value = {
            cx: (rect.left + rect.width / 2 - stageRect.left) / k,
            cy: (rect.top + rect.height / 2 - stageRect.top) / k,
            w: el.offsetWidth * Math.abs(s.x),
            h: el.offsetHeight * Math.abs(s.y),
            rot: readRotation(d),
        };
    };

    watch(
        () => [current.value?.style, current.value?.url, current.value?.hidden, selected.value, activeVariant.value, scale.value,
               viewport.value.width, viewport.value.height],
        () => nextTick(measure),
    );

    const percent = (value: number, total: number) => `${Math.round(value / total * 10000) / 100}%`;

    // Rewrites the position as a centered percentage (left/top + translate: -50% -50%),
    // keeping the image exactly where it is. The individual `translate` property is applied
    // before `rotate` / `scale`, so rotating and scaling always happen around the image center.
    // Other transforms (flip, etc.) are kept.
    const normalizePosition = (d: CssDeclarations, b: Box) => {
        ['top', 'right', 'bottom', 'left', 'inset'].forEach((p) => setCssValue(d, p, null));
        const rest = splitCssFunctions(getCssValue(d, 'transform')).filter((f) => !/^translate/i.test(f));
        setCssValue(d, 'transform', rest.join(' ') || null);
        setCssValue(d, 'translate', '-50% -50%');
        setCssValue(d, 'left', percent(b.cx, viewport.value.width));
        setCssValue(d, 'top', percent(b.cy, viewport.value.height));
    };

    // ------------------------------------------------------------------ mouse editing

    interface DragState {
        mode: DragMode;
        start: { x: number; y: number };
        box: Box;
        hx: number;
        hy: number;
        widthAuto: boolean;
        heightAuto: boolean;
        scale: { x: number; y: number };
        // half of the on-screen bounding box (includes rotation), used for snapping while moving
        half: { x: number; y: number };
        // snap targets: canvas edges/center and the edges/centers of the other images
        targets: { x: number[]; y: number[] };
    }

    let drag: DragState | null = null;
    let latestPointer: PointerEvent | null = null;
    let dragFrame = 0;
    const isDragging = ref(false);
    // guide lines (stage px) shown where the selection snapped
    const guides = ref<{ x: number[]; y: number[] }>({ x: [], y: [] });

    // snapping distance in screen px
    const SNAP_DISTANCE = 6;

    // snapping on/off (header toggle); holding Alt temporarily disables it
    const snapping = ref(true);
    const snapActive = (event: PointerEvent) => snapping.value && !event.altKey;

    // Collects snap targets: canvas edges & center, plus edges & centers of the other images
    const collectSnapTargets = () => {
        const { width: vw, height: vh } = viewport.value;
        const targets = { x: [0, vw / 2, vw], y: [0, vh / 2, vh] };
        const stageRect = stage.value?.getBoundingClientRect();
        if (!stageRect) return targets;
        const k = scale.value;

        imageEls.forEach((el, index) => {
            if (!el || index === selected.value || index >= images.value.length || images.value[index]?.hidden) return;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const left = (r.left - stageRect.left) / k;
            const top = (r.top - stageRect.top) / k;
            const width = r.width / k;
            const height = r.height / k;
            targets.x.push(left, left + width / 2, left + width);
            targets.y.push(top, top + height / 2, top + height);
        });
        return targets;
    };

    // Finds the closest target for any of the given points; returns the shift to apply and the target
    const findSnap = (points: number[], targets: number[], threshold: number) => {
        let best: { shift: number; target: number } | null = null;
        for (const point of points) {
            for (const target of targets) {
                const shift = target - point;
                if (Math.abs(shift) <= threshold && (!best || Math.abs(shift) < Math.abs(best.shift)))
                    best = { shift, target };
            }
        }
        return best;
    };

    // Converts a pointer position to stage px
    const toStage = (event: PointerEvent) => {
        const rect = stage.value!.getBoundingClientRect();
        return { x: (event.clientX - rect.left) / scale.value, y: (event.clientY - rect.top) / scale.value };
    };

    const isAuto = (value: string) => !value || value === 'auto';

    // Starts moving, resizing (hx/hy = handle side) or rotating the selected image
    const startDrag = (event: PointerEvent, mode: DragMode, hx = 0, hy = 0) => {
        if (wantsPan(event)) return; // let the event reach the stage host
        if (event.button !== 0 || !box.value || !current.value || !stage.value) return;
        if (current.value.locked || current.value.hidden) return;
        event.preventDefault();
        event.stopPropagation();

        pushHistory();
        const b = { ...box.value };
        const d = parseCssStyle(current.value.style);
        normalizePosition(d, b);
        current.value.style = serializeCssStyle(d);

        const selectedRect = imageEls[selected.value]?.getBoundingClientRect();
        drag = {
            mode, hx, hy,
            start: toStage(event),
            box: b,
            half: {
                x: (selectedRect?.width ?? b.w * scale.value) / 2 / scale.value,
                y: (selectedRect?.height ?? b.h * scale.value) / 2 / scale.value,
            },
            targets: collectSnapTargets(),
            widthAuto: isAuto(getCssValue(d, 'width')),
            heightAuto: isAuto(getCssValue(d, 'height')),
            scale: readScale(d),
        };
        latestPointer = event;
        isDragging.value = true;

        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        window.addEventListener('pointermove', onDragMove, { passive: true });
        window.addEventListener('pointerup', stopDrag);
        window.addEventListener('pointercancel', stopDrag);
    };

    const onDragMove = (event: PointerEvent) => {
        latestPointer = event;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
    };

    // Applies the latest pointer position (once per frame)
    const applyDrag = () => {
        dragFrame = 0;
        if (!drag || !latestPointer) return;

        const event = latestPointer;
        const pointer = toStage(event);
        const dx = pointer.x - drag.start.x;
        const dy = pointer.y - drag.start.y;
        const { width: vw, height: vh } = viewport.value;
        const b = drag.box;

        if (drag.mode === 'move') {
            let cx = b.cx + dx;
            let cy = b.cy + dy;

            // snap edges and center to the canvas and other images (hold Alt to disable)
            guides.value = { x: [], y: [] };
            if (snapActive(event)) {
                const threshold = SNAP_DISTANCE / scale.value;
                const { half, targets } = drag;
                const snapX = findSnap([cx - half.x, cx, cx + half.x], targets.x, threshold);
                const snapY = findSnap([cy - half.y, cy, cy + half.y], targets.y, threshold);
                if (snapX) { cx += snapX.shift; guides.value.x = [snapX.target]; }
                if (snapY) { cy += snapY.shift; guides.value.y = [snapY.target]; }
            }

            editStyle((d) => {
                setCssValue(d, 'left', percent(cx, vw));
                setCssValue(d, 'top', percent(cy, vh));
            });
            return;
        }

        if (drag.mode === 'rotate') {
            let deg = Math.atan2(pointer.y - b.cy, pointer.x - b.cx) * 180 / Math.PI + 90;
            if (event.shiftKey) deg = Math.round(deg / 15) * 15;
            deg = Math.round(((((deg + 180) % 360) + 360) % 360 - 180) * 10) / 10;
            editStyle((d) => setCssValue(d, 'rotate', deg ? `${deg}deg` : null));
            return;
        }

        // resize in the image's rotated frame, keeping the opposite side in place
        const { hx, hy } = drag;
        const rad = b.rot * Math.PI / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;
        // the lock button keeps the aspect ratio; holding Shift temporarily inverts it
        const keepAspect = lockAspect.value !== event.shiftKey;

        let w = b.w;
        let h = b.h;
        const unrotated = Math.abs(b.rot % 360) < 0.01;
        const threshold = SNAP_DISTANCE / scale.value;
        guides.value = { x: [], y: [] };

        if (keepAspect) {
            const factorX = hx ? (b.w + hx * localX) / b.w : 0;
            const factorY = hy ? (b.h + hy * localY) / b.h : 0;
            const factor = hx && hy ? (factorX + factorY) / 2 : (factorX || factorY);
            const minFactor = Math.max(MIN_SIZE / b.w, MIN_SIZE / b.h);
            let f = Math.max(minFactor, factor);

            // snap the dragged edge(s) and scale the other side along (unrotated images only)
            if (snapActive(event) && unrotated) {
                let best: { shift: number; factor: number; axis: 'x' | 'y'; target: number } | null = null;
                if (hx) {
                    const fixed = b.cx - hx * b.w / 2;
                    const snap = findSnap([fixed + hx * b.w * f], drag.targets.x, threshold);
                    if (snap) best = { shift: snap.shift, factor: Math.abs(snap.target - fixed) / b.w, axis: 'x', target: snap.target };
                }
                if (hy) {
                    const fixed = b.cy - hy * b.h / 2;
                    const snap = findSnap([fixed + hy * b.h * f], drag.targets.y, threshold);
                    if (snap && (!best || Math.abs(snap.shift) < Math.abs(best.shift)))
                        best = { shift: snap.shift, factor: Math.abs(snap.target - fixed) / b.h, axis: 'y', target: snap.target };
                }
                if (best && best.factor >= minFactor) {
                    f = best.factor;
                    guides.value[best.axis] = [best.target];
                }
            }

            w = b.w * f;
            h = b.h * f;
        } else {
            if (hx) w = Math.max(MIN_SIZE, b.w + hx * localX);
            if (hy) h = Math.max(MIN_SIZE, b.h + hy * localY);

            // snap the dragged edge (unrotated images only)
            if (snapActive(event) && unrotated) {
                if (hx) {
                    const fixed = b.cx - hx * b.w / 2;
                    const snap = findSnap([fixed + hx * w], drag.targets.x, threshold);
                    if (snap && Math.abs(snap.target - fixed) >= MIN_SIZE) {
                        w = Math.abs(snap.target - fixed);
                        guides.value.x = [snap.target];
                    }
                }
                if (hy) {
                    const fixed = b.cy - hy * b.h / 2;
                    const snap = findSnap([fixed + hy * h], drag.targets.y, threshold);
                    if (snap && Math.abs(snap.target - fixed) >= MIN_SIZE) {
                        h = Math.abs(snap.target - fixed);
                        guides.value.y = [snap.target];
                    }
                }
            }
        }

        const offsetX = hx * (w - b.w) / 2;
        const offsetY = hy * (h - b.h) / 2;
        const cx = b.cx + offsetX * cos - offsetY * sin;
        const cy = b.cy + offsetX * sin + offsetY * cos;

        // with the aspect ratio kept, height: auto stays auto so the image never distorts
        const writeWidth = keepAspect || hx !== 0;
        const writeHeight = keepAspect ? !drag.heightAuto : hy !== 0;
        const s = drag.scale;

        editStyle((d) => {
            if (writeWidth) setCssValue(d, 'width', percent(w / Math.abs(s.x), vw));
            if (writeHeight) setCssValue(d, 'height', percent(h / Math.abs(s.y), vh));
            setCssValue(d, 'left', percent(cx, vw));
            setCssValue(d, 'top', percent(cy, vh));
        });
    };

    const stopDrag = () => {
        if (dragFrame) {
            cancelAnimationFrame(dragFrame);
            applyDrag();
        }
        drag = null;
        latestPointer = null;
        isDragging.value = false;
        guides.value = { x: [], y: [] };
        window.removeEventListener('pointermove', onDragMove);
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);
    };

    // Is a stage point inside the (rotated) selection box?
    const isInsideBox = (point: { x: number; y: number }, b: Box) => {
        const rad = -b.rot * Math.PI / 180;
        const dx = point.x - b.cx;
        const dy = point.y - b.cy;
        const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
        const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
        return Math.abs(localX) <= b.w / 2 && Math.abs(localY) <= b.h / 2;
    };

    // Clicking an image selects it and dragging moves it right away. When images overlap,
    // a click inside the already selected image keeps it selected instead of picking the one on top.
    const onImagePointerDown = (event: PointerEvent, index: number) => {
        if (event.button !== 0 || wantsPan(event)) return;
        const keepSelected = current.value && !current.value.locked && box.value && isInsideBox(toStage(event), box.value);
        if (!keepSelected && index !== selected.value) {
            selectImage(index);
            measure();
        }
        startDrag(event, 'move');
    };

    // resize handles: [hx, hy, cursor]
    const HANDLES: Array<[number, number, string]> = [
        [-1, -1, 'nwse-resize'], [0, -1, 'ns-resize'], [1, -1, 'nesw-resize'],
        [-1,  0, 'ew-resize'],                         [1,  0, 'ew-resize'],
        [-1,  1, 'nesw-resize'], [0,  1, 'ns-resize'], [1,  1, 'nwse-resize'],
    ];

    // ------------------------------------------------------------------ quick properties

    // setters skip unchanged values (inputs emit their value on mount)
    const opacity = computed({
        get: () => {
            const value = getCssValue(declarations.value, 'opacity');
            if (!value) return 100;
            const n = parseFloat(value);
            return Math.round(value.endsWith('%') ? n : n * 100);
        },
        set: (value: number) => value !== opacity.value && editStyle((d) => setCssValue(d, 'opacity', value >= 100 ? null : `${value}%`), 'opacity'),
    });

    const blur = computed({
        get: () => {
            const match = getCssValue(declarations.value, 'filter').match(/blur\(\s*([\d.]+)px\s*\)/);
            return match ? parseFloat(match[1] ?? '0') : 0;
        },
        set: (value: number) => value !== blur.value && editStyle((d) => {
            const filters = splitCssFunctions(getCssValue(d, 'filter')).filter((f) => !/^blur\(/i.test(f));
            if (value > 0) filters.push(`blur(${value}px)`);
            setCssValue(d, 'filter', filters.join(' ') || null);
        }, 'blur'),
    });

    const zIndex = computed({
        get: () => {
            const n = parseInt(getCssValue(declarations.value, 'z-index'));
            return Number.isFinite(n) ? n : 0;
        },
        set: (value: number | null) => (value ?? 0) !== zIndex.value && editStyle((d) => setCssValue(d, 'z-index', value == null ? null : `${Math.round(value)}`), 'z-index'),
    });

    const rotation = computed({
        get: () => Math.round(readRotation(declarations.value) * 10) / 10,
        set: (value: number | null) => (value ?? 0) !== rotation.value && editStyle((d) => {
            // centered position first, so the rotation happens around the image center
            if (box.value) normalizePosition(d, box.value);
            setCssValue(d, 'rotate', value ? `${value}deg` : null);
        }, 'rotate'),
    });

    // no object-fit means the browser default, fill
    const objectFit = computed({
        get: () => getCssValue(declarations.value, 'object-fit') || 'fill',
        set: (value: string) => value !== objectFit.value && editStyle((d) => setCssValue(d, 'object-fit', value === 'fill' ? null : value), 'object-fit'),
    });

    // object-fit only has a visible effect when both width and height are set
    const fitApplies = computed(() =>
        !isAuto(getCssValue(declarations.value, 'width')) && !isAuto(getCssValue(declarations.value, 'height')));


    const blendMode = computed({
        get: () => getCssValue(declarations.value, 'mix-blend-mode') || 'normal',
        set: (value: string) => value !== blendMode.value && editStyle((d) => setCssValue(d, 'mix-blend-mode', value === 'normal' ? null : value), 'blend'),
    });

    const pixelated = computed({
        get: () => getCssValue(declarations.value, 'image-rendering') === 'pixelated',
        set: (value: boolean) => value !== pixelated.value && editStyle((d) => setCssValue(d, 'image-rendering', value ? 'pixelated' : null), 'pixelated'),
    });

    // Toggles a transform function such as scaleX(-1)
    const hasTransform = (fn: string) => splitCssFunctions(getCssValue(declarations.value, 'transform')).includes(fn);
    const toggleTransform = (fn: string) => editStyle((d) => {
        const list = splitCssFunctions(getCssValue(d, 'transform'));
        const next = list.includes(fn) ? list.filter((f) => f !== fn) : [...list, fn];
        setCssValue(d, 'transform', next.join(' ') || null);
    }, '');

    // Places the image in the screen center
    const centerImage = () => {
        if (!box.value) return;
        const { width: vw, height: vh } = viewport.value;
        editStyle((d) => normalizePosition(d, { ...box.value!, cx: vw / 2, cy: vh / 2 }), '');
    };

    // Stretches the image over the whole screen
    const fillScreen = () => editStyle((d) => {
        normalizePosition(d, { cx: viewport.value.width / 2, cy: viewport.value.height / 2, w: 0, h: 0, rot: 0 });
        setCssValue(d, 'width', '100%');
        setCssValue(d, 'height', '100%');
        setCssValue(d, 'object-fit', getCssValue(d, 'object-fit') || 'cover');
        setCssValue(d, 'scale', null);
        setCssValue(d, 'rotate', null);
    }, '');

    // Returns the image to its natural size
    const naturalSize = () => editStyle((d) => {
        setCssValue(d, 'width', 'auto');
        setCssValue(d, 'height', 'auto');
        setCssValue(d, 'scale', null);
    }, '');

    // ------------------------------------------------------------------ position & size inputs (% of the screen)

    const round2 = (n: number) => Math.round(n * 100) / 100;
    const changed = (value: number | null, previous: number) => value != null && Math.abs(value - previous) >= 0.005;

    // keep the aspect ratio when typing a width or height
    const lockAspect = ref(true);

    const posX = computed({
        get: () => box.value ? round2(box.value.cx / viewport.value.width * 100) : 0,
        set: (value: number | null) => {
            if (!box.value || !changed(value, posX.value)) return;
            editStyle((d) => normalizePosition(d, { ...box.value!, cx: value! / 100 * viewport.value.width }), 'pos-x');
        },
    });

    const posY = computed({
        get: () => box.value ? round2(box.value.cy / viewport.value.height * 100) : 0,
        set: (value: number | null) => {
            if (!box.value || !changed(value, posY.value)) return;
            editStyle((d) => normalizePosition(d, { ...box.value!, cy: value! / 100 * viewport.value.height }), 'pos-y');
        },
    });

    const sizeW = computed({
        get: () => box.value ? round2(box.value.w / viewport.value.width * 100) : 0,
        set: (value: number | null) => {
            const b = box.value;
            if (!b || !changed(value, sizeW.value) || value! <= 0) return;
            const { width: vw, height: vh } = viewport.value;
            const w = value! / 100 * vw;
            editStyle((d) => {
                normalizePosition(d, b);
                const s = readScale(d);
                setCssValue(d, 'width', percent(w / Math.abs(s.x), vw));
                if (lockAspect.value && !isAuto(getCssValue(d, 'height')))
                    setCssValue(d, 'height', percent(b.h * (w / b.w) / Math.abs(s.y), vh));
            }, 'size-w');
        },
    });

    const sizeH = computed({
        get: () => box.value ? round2(box.value.h / viewport.value.height * 100) : 0,
        set: (value: number | null) => {
            const b = box.value;
            if (!b || !changed(value, sizeH.value) || value! <= 0) return;
            const { width: vw, height: vh } = viewport.value;
            const h = value! / 100 * vh;
            editStyle((d) => {
                normalizePosition(d, b);
                const s = readScale(d);
                setCssValue(d, 'height', percent(h / Math.abs(s.y), vh));
                if (lockAspect.value && !isAuto(getCssValue(d, 'width')))
                    setCssValue(d, 'width', percent(b.w * (h / b.h) / Math.abs(s.x), vw));
            }, 'size-h');
        },
    });

    // position/size readout in % of the screen
    const readout = computed(() => {
        if (!box.value) return null;
        const { width: vw, height: vh } = viewport.value;
        const round = (n: number) => Math.round(n * 10) / 10;
        return {
            x: round(box.value.cx / vw * 100),
            y: round(box.value.cy / vh * 100),
            w: round(box.value.w / vw * 100),
            h: round(box.value.h / vh * 100),
        };
    });

    // ------------------------------------------------------------------ layers (image list)

    // z-index of an image (auto counts as 0)
    const zOf = (image: ThemeImage) => {
        const n = parseInt(getCssValue(parseCssStyle(image.style), 'z-index'));
        return Number.isFinite(n) ? n : 0;
    };

    // list entries from front to back, split by the app content (z > 0 in front of it, z <= 0 behind it)
    type LayerEntry = { kind: 'image'; index: number; image: ThemeImage } | { kind: 'content' };
    const layerEntries = computed<LayerEntry[]>(() => {
        const sorted = images.value
            .map((image, index) => ({ image, index, z: zOf(image) }))
            .sort((a, b) => b.z - a.z || b.index - a.index);
        const toEntry = ({ image, index }: { image: ThemeImage; index: number }): LayerEntry => ({ kind: 'image', index, image });
        return [
            ...sorted.filter((e) => e.z > 0).map(toEntry),
            { kind: 'content' },
            ...sorted.filter((e) => e.z <= 0).map(toEntry),
        ];
    });

    // Short description of an image for the list
    const imageInfo = (image: ThemeImage) => {
        const d = parseCssStyle(image.style);
        const tags: string[] = [];
        const opacityValue = getCssValue(d, 'opacity');
        const rotateValue = getCssValue(d, 'rotate');
        const blurMatch = getCssValue(d, 'filter').match(/blur\(\s*([\d.]+px)\s*\)/);
        const blendValue = getCssValue(d, 'mix-blend-mode');
        if (opacityValue) tags.push(`prozirnost ${opacityValue}`);
        if (rotateValue) tags.push(`↻ ${rotateValue}`);
        if (blurMatch) tags.push(`blur ${blurMatch[1]}`);
        if (blendValue) tags.push(blendValue);
        if (image.url === 'transparent' || /url\(/.test(getCssValue(d, 'background'))) tags.push('pozadina');
        return {
            z: getCssValue(d, 'z-index') || 'auto',
            size: `${getCssValue(d, 'width') || 'auto'} × ${getCssValue(d, 'height') || 'auto'}`,
            tags,
        };
    };

    // Sets a boolean flag on an image (removed when false to keep the theme JSON clean)
    const toggleFlag = (image: ThemeImage, flag: 'hidden' | 'locked') => {
        pushHistory();
        if (image[flag]) delete image[flag];
        else image[flag] = true;
        if (image === current.value) nextTick(measure);
    };

    // drag & drop reordering in the list
    const draggedLayer = ref<number | null>(null);
    const dropPosition = ref<number | null>(null);

    const onLayerDragStart = (event: DragEvent, index: number) => {
        draggedLayer.value = index;
        event.dataTransfer?.setData('text/plain', String(index));
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    };

    const layerListEl = ref<HTMLElement | null>(null);

    // Handles dragover for the whole list: the drop position is the insertion index before the first
    // row whose middle is below the cursor, so gaps between rows work too. dropEffect must match
    // effectAllowed ('move'), otherwise Firefox refuses the drop.
    const onLayerListDragOver = (event: DragEvent) => {
        if (draggedLayer.value === null) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

        const rows = layerListEl.value?.querySelectorAll<HTMLElement>('[data-layer-position]') ?? [];
        let position = layerEntries.value.length;
        for (const row of rows) {
            const rect = row.getBoundingClientRect();
            if (event.clientY < rect.top + rect.height / 2) {
                position = Number(row.dataset.layerPosition);
                break;
            }
        }
        dropPosition.value = position;
    };

    const onLayerDragEnd = () => {
        draggedLayer.value = null;
        dropPosition.value = null;
    };

    // Moves the dragged image and renumbers z-index: front images get n…1, back images -1…-n
    const onLayerDrop = () => {
        const dragged = draggedLayer.value;
        const position = dropPosition.value;
        onLayerDragEnd();
        if (dragged === null || position === null) return;

        // -1 marks the app content divider
        const order = layerEntries.value.map((entry) => entry.kind === 'content' ? -1 : entry.index);
        const from = order.indexOf(dragged);
        const to = position > from ? position - 1 : position;
        if (from === -1 || to === from) return;
        order.splice(from, 1);
        order.splice(to, 0, dragged);

        const divider = order.indexOf(-1);
        const front = order.slice(0, divider);
        const back = order.slice(divider + 1);

        pushHistory();
        const list = images.value;
        const selectedImage = current.value;
        const setZ = (image: ThemeImage | undefined, z: number) => {
            if (!image) return;
            const d = parseCssStyle(image.style);
            setCssValue(d, 'z-index', `${z}`);
            image.style = serializeCssStyle(d);
        };
        front.forEach((index, i) => setZ(list[index], front.length - i));
        back.forEach((index, i) => setZ(list[index], -(i + 1)));

        // keep the array (DOM) order back → front as well
        const reordered = [...back].reverse().concat([...front].reverse())
            .map((index) => list[index])
            .filter((image): image is ThemeImage => !!image);
        themeStore.selectedTheme.images[activeVariant.value] = reordered;
        selected.value = selectedImage ? reordered.indexOf(selectedImage) : -1;
        formKey.value++;
    };

    // ------------------------------------------------------------------ info popover

    const infoOpen = ref(false);
    const infoRef = ref<HTMLElement | null>(null);
    const infoPopoverRef = ref<HTMLElement | null>(null);
    onClickOutside(infoRef, () => { infoOpen.value = false; }, { ignore: [infoPopoverRef] });

    // ------------------------------------------------------------------ theme (left panel "Tema" tab)

    // left panel tab
    const leftTab = ref<'images' | 'theme'>('images');

    // name typed for saving / creating a theme
    const themeName = ref('');

    const MAX_USER_THEMES = 3;
    const defaultThemeNames = computed(() => defaultColorThemes.map((t) => t.name));
    const userThemeNames = computed(() => themeStore.uiSettings.colorThemes.map((t) => t.name));
    const isUserTheme = computed(() => userThemeNames.value.includes(themeStore.selectedTheme.name));
    const trimmedThemeName = computed(() => themeName.value.trim());
    const nameTaken = computed(() =>
        defaultThemeNames.value.includes(trimmedThemeName.value) || userThemeNames.value.includes(trimmedThemeName.value));

    // unsaved changes compared to the last saved / selected version of the theme
    const themeChanged = computed(() => STRINGIFY(themeStore.selectedTheme) !== STRINGIFY(themeStore.defaultTheme));

    // a user theme can be saved under its own name or a new, unused one
    const canSaveTheme = computed(() => isUserTheme.value && !!trimmedThemeName.value
        && (themeChanged.value || trimmedThemeName.value !== themeStore.selectedTheme.name)
        && (trimmedThemeName.value === themeStore.selectedTheme.name || !nameTaken.value));

    const canCreateTheme = computed(() => !!trimmedThemeName.value && !nameTaken.value
        && themeStore.uiSettings.colorThemes.length < MAX_USER_THEMES);

    const saveThemeTip = computed(() => {
        if (!isUserTheme.value) return 'Zadane teme se ne mogu mijenjati – spremi kao novu temu';
        if (trimmedThemeName.value !== themeStore.selectedTheme.name && nameTaken.value) return 'Tema s tim nazivom već postoji';
        return 'Spremi promjene u ovu temu';
    });

    const createThemeTip = computed(() => {
        if (!trimmedThemeName.value) return 'Upiši naziv nove teme';
        if (nameTaken.value) return 'Tema s tim nazivom već postoji';
        if (themeStore.uiSettings.colorThemes.length >= MAX_USER_THEMES) return `Najviše ${MAX_USER_THEMES} korisničke teme`;
        return 'Spremi trenutno stanje kao novu temu';
    });

    // the editor's undo history only covers images, so it restarts after theme-wide changes;
    // "Odustani" now returns to this saved state instead of the one from opening the editor
    const afterThemeChange = () => {
        clearHistory();
        initialImages = JSONIFY(themeStore.selectedTheme.images);
        initialColors = JSONIFY(themeStore.selectedTheme.colors);
        initialName = themeStore.selectedTheme.name;
        themeName.value = themeStore.selectedTheme.name;
        selected.value = Math.min(selected.value, images.value.length - 1);
        formKey.value++;
    };

    const saveTheme = () => {
        if (!canSaveTheme.value) return;
        themeStore.updateTheme(trimmedThemeName.value);
        afterThemeChange();
    };

    const createTheme = () => {
        if (!canCreateTheme.value) return;
        themeStore.addNewTheme(trimmedThemeName.value);
        afterThemeChange();
    };

    // Restores colors, images and name of the last saved version of the theme
    const resetTheme = () => {
        themeStore.resetTheme();
        afterThemeChange();
    };

    // colors of the edited variant
    const variantColorList = computed(() => themeStore.selectedTheme.colors[activeVariant.value]);

    const isDefaultColor = (color: RootColor) =>
        themeStore.getDefaultColorValue(activeVariant.value, color.property)?.value === color.value;

    // ------------------------------------------------------------------ list actions

    // Deletes an image from the list, keeping the selection on the same image when possible
    const deleteImageAt = (index: number) => {
        pushHistory();
        themeStore.deleteImage(activeVariant.value, index);
        if (selected.value === index) selected.value = -1;
        else if (selected.value > index) selected.value--;
        formKey.value++;
    };

    const addImage = () => {
        if (images.value.length >= MAX_IMAGES) return;
        pushHistory();
        themeStore.addImage(activeVariant.value);
        selectImage(images.value.length - 1);
    };

    const removeImage = () => {
        if (!current.value) return;
        pushHistory();
        themeStore.deleteImage(activeVariant.value, selected.value);
        selected.value = Math.min(selected.value, images.value.length - 1);
        formKey.value++;
    };

    // ------------------------------------------------------------------ keyboard & lifecycle

    const onKeydown = (event: KeyboardEvent) => {
        if (!open.value) return;

        // Esc deselects, a second Esc closes the editor (keeping the changes)
        if (event.key === 'Escape') {
            if (infoOpen.value) infoOpen.value = false;
            else if (selected.value !== -1) selectImage(-1);
            else open.value = false;
            return;
        }

        const target = event.target as HTMLElement | null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;

        // hold Space to pan
        if (event.key === ' ') {
            event.preventDefault();
            spaceHeld.value = true;
            return;
        }

        // zoom: + / - / 0 (fit)
        if (!event.ctrlKey && !event.metaKey && !event.altKey) {
            if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(1.25); return; }
            if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomBy(0.8); return; }
            if (event.key === '0') { event.preventDefault(); resetView(); return; }
        }

        // Ctrl+Z undo, Ctrl+Shift+Z / Ctrl+Y redo
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
            event.preventDefault();
            if (event.shiftKey) redo();
            else undo();
            return;
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
            event.preventDefault();
            redo();
            return;
        }

        // arrow keys nudge the image by 0.1% (Shift: 1%) of the screen
        const arrows: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        };
        const arrow = arrows[event.key];
        if (arrow && box.value && !current.value?.locked) {
            event.preventDefault();
            const step = event.shiftKey ? 1 : 0.1;
            const { width: vw, height: vh } = viewport.value;
            editStyle((d) => normalizePosition(d, {
                ...box.value!,
                cx: box.value!.cx + arrow[0] * step / 100 * vw,
                cy: box.value!.cy + arrow[1] * step / 100 * vh,
            }), 'nudge');
        }
    };

    const onKeyup = (event: KeyboardEvent) => {
        if (event.key !== ' ') return;
        spaceHeld.value = false;
        // keep Space from "clicking" a focused button
        const target = event.target as HTMLElement | null;
        if (!target?.closest('input, textarea, select, [contenteditable="true"]')) event.preventDefault();
    };

    // releases Space if the window loses focus while it is held
    const onWindowBlur = () => { spaceHeld.value = false; };

    const onWindowResize = () => {
        updateViewport();
        updateScale();
    };

    let hostObserver: ResizeObserver | null = null;

    watch(open, async (isOpen) => {
        if (isOpen) {
            activeVariant.value = props.variant;
            // the app's light/dark mode follows the opened variant
            if (themeStore.isDarkMode !== (props.variant === 'dark')) themeStore.toggleTheme();
            selected.value = Math.max(0, Math.min(props.startIndex, images.value.length - 1));
            clearHistory();
            initialImages = JSONIFY(themeStore.selectedTheme.images);
            initialColors = JSONIFY(themeStore.selectedTheme.colors);
            initialName = themeStore.selectedTheme.name;
            themeName.value = themeStore.selectedTheme.name;
            formKey.value++;
            resetView();

            window.addEventListener('keydown', onKeydown);
            window.addEventListener('keyup', onKeyup);
            window.addEventListener('blur', onWindowBlur);
            window.addEventListener('resize', onWindowResize);
            window.addEventListener('message', onPreviewMessage);
            previewReady.value = false;
            const url = new URL(window.location.href);
            url.searchParams.set('theme-preview', '1');
            previewSrc.value = url.toString();
            await nextTick();
            updateViewport();
            updateScale();
            if (stageHost.value) {
                hostObserver = new ResizeObserver(updateScale);
                hostObserver.observe(stageHost.value);
            }
            nextTick(measure);
        } else {
            if (drag) stopDrag();
            if (isPanning.value) stopPan();
            spaceHeld.value = false;
            window.removeEventListener('keydown', onKeydown);
            window.removeEventListener('keyup', onKeyup);
            window.removeEventListener('blur', onWindowBlur);
            window.removeEventListener('resize', onWindowResize);
            window.removeEventListener('message', onPreviewMessage);
            hostObserver?.disconnect();
            hostObserver = null;
        }
    });

    onBeforeUnmount(() => {
        if (drag) stopDrag();
        if (isPanning.value) stopPan();
        window.removeEventListener('keyup', onKeyup);
        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('message', onPreviewMessage);
        window.removeEventListener('keydown', onKeydown);
        window.removeEventListener('resize', onWindowResize);
        hostObserver?.disconnect();
    });
</script>

<template>
    <Teleport to="#app-root">
        <Transition enter-from-class="opacity-0" leave-to-class="opacity-0"
            enter-active-class="transition-300" leave-active-class="transition-300">

            <!-- BACKDROP -->
            <!-- z-5: above the app root, below teleported dropdown lists (z-10) -->
            <div v-if="open" class="fixed wh-full z-200 flex-center p-4 bg-black/50 backdrop-blur-sm"
                @pointerdown.self="open = false">

                <!-- EDITOR WINDOW: the canvas fills it, header and sidebars float above as glass panels -->
                <div class="relative wh-full overflow-hidden rounded-2xl shadow-dark dark:shadow-light
                    text-TBD-text-dark dark:text-TBD-text-light">

                    <!-- STAGE -->
                    <div ref="stageHost" class="absolute inset-0 overflow-hidden touch-none select-none bg-TBD-bg-light dark:bg-TBD-bg-dark"
                        :class="isPanning ? 'cursor-grabbing' : spaceHeld ? 'cursor-grab' : ''"
                        :style="{
                            backgroundImage: 'repeating-conic-gradient(rgb(128 128 128 / .12) 0 25%, transparent 0 50%)',
                            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
                            backgroundPosition: `${pan.x}px ${pan.y}px`,
                        }"
                        @pointerdown="onHostPointerDown"
                        @wheel.prevent="onWheel"
                        @auxclick.prevent>

                        <div class="absolute"
                            :class="{ '*:pointer-events-none': spaceHeld || isPanning }"
                            :style="{
                                left: stageOrigin.x + 'px',
                                top: stageOrigin.y + 'px',
                                width: viewport.width * scale + 'px',
                                height: viewport.height * scale + 'px',
                            }">

                            <!-- scaled copy of the screen (overflow stays visible, so parts outside can be grabbed) -->
                            <div ref="stage" class="absolute top-0 left-0 isolate origin-top-left"
                                :class="activeVariant === 'dark' ? 'dark bg-dark-radial' : 'light bg-light-radial'"
                                :style="{
                                    ...variantColors,
                                    width: viewport.width + 'px',
                                    height: viewport.height + 'px',
                                    transform: `scale(${scale})`,
                                }">

                                <img v-for="(image, i) in images" :key="i" v-show="!image.hidden"
                                    :ref="(el) => setImageEl(el, i)"
                                    :src="imageSrc(image)" alt="" draggable="false"
                                    class="absolute select-none"
                                    :class="image.locked ? 'pointer-events-none' : isDragging ? 'cursor-grabbing' : 'cursor-grab'"
                                    :style="image.style"
                                    @load="i === selected && measure()"
                                    @pointerdown="onImagePointerDown($event, i)"/>

                                <!-- the app itself, non-interactive: images with z-index < 0 sit behind it, > 0 in front -->
                                <iframe v-if="previewSrc" ref="previewFrame" :src="previewSrc"
                                    class="absolute inset-0 z-0 wh-full border-0 bg-transparent pointer-events-none transition-opacity duration-500"
                                    :class="previewReady ? 'opacity-100' : 'opacity-0'"
                                    tabindex="-1" aria-hidden="true" title="Pregled aplikacije"/>

                                <!-- dims everything outside the screen -->
                                <div class="absolute inset-0 pointer-events-none ring-1 ring-TBD-primary-light/50 dark:ring-TBD-primary-dark/50"
                                    style="z-index: 2147483647; box-shadow: 0 0 0 100000px rgb(0 0 0 / 0.55);"/>
                            </div>

                            <!-- snap guides -->
                            <div v-for="x in guides.x" :key="'gx' + x"
                                class="absolute top-[-200%] h-[500%] w-px z-20 bg-TBD-secondary-light dark:bg-TBD-secondary-dark pointer-events-none"
                                :style="{ left: x * scale + 'px' }"/>
                            <div v-for="y in guides.y" :key="'gy' + y"
                                class="absolute left-[-200%] w-[500%] h-px z-20 bg-TBD-secondary-light dark:bg-TBD-secondary-dark pointer-events-none"
                                :style="{ top: y * scale + 'px' }"/>

                            <!-- SELECTION BOX -->
                            <div v-if="box" class="absolute pointer-events-none z-10"
                                :style="{
                                    left: box.cx * scale + 'px',
                                    top: box.cy * scale + 'px',
                                    width: box.w * scale + 'px',
                                    height: box.h * scale + 'px',
                                    transform: `translate(-50%, -50%) rotate(${box.rot}deg)`,
                                }">
                                <div class="absolute inset-0 border-2 border-dashed border-TBD-primary-light dark:border-TBD-primary-dark"/>

                                <!-- locked badge -->
                                <div v-if="current?.locked" class="absolute -top-3 -right-3 flex-center size-6 rounded-full
                                    bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark">
                                    <Icon class="text-sm" name="tabler:lock"/>
                                </div>

                                <template v-else>
                                <!-- rotate knob -->
                                <div class="absolute left-1/2 -top-7 h-7 w-px bg-TBD-primary-light dark:bg-TBD-primary-dark"/>
                                <div class="absolute left-1/2 -top-9 size-4 -translate-x-1/2 rounded-full pointer-events-auto cursor-grab
                                    bg-TBD-bg-light dark:bg-TBD-bg-dark border-2 border-TBD-primary-light dark:border-TBD-primary-dark"
                                    v-tip="'Rotiraj (Shift = 15°)'"
                                    @pointerdown="startDrag($event, 'rotate')"/>

                                <!-- resize handles -->
                                <div v-for="[hx, hy, cursor] in HANDLES" :key="`${hx}${hy}`"
                                    class="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm pointer-events-auto
                                        bg-TBD-bg-light dark:bg-TBD-bg-dark border-2 border-TBD-primary-light dark:border-TBD-primary-dark
                                        hover:scale-125 transition-transform"
                                    :style="{ left: (hx + 1) * 50 + '%', top: (hy + 1) * 50 + '%', cursor }"
                                    @pointerdown="startDrag($event, 'resize', hx, hy)"/>
                                </template>
                            </div>
                        </div>

                        <!-- readout -->
                        <div v-if="readout" class="absolute bottom-3 px-3 py-1 rounded-full text-xs font-mono whitespace-nowrap -translate-x-1/2
                            bg-TBD-bg-light/90 dark:bg-TBD-bg-dark/90 shadow-dark dark:shadow-light pointer-events-none"
                            :style="{ left: viewInsets.left + freeArea.width / 2 + 'px' }">
                            X {{ readout.x }}% · Y {{ readout.y }}% · Š {{ readout.w }}% · V {{ readout.h }}% · {{ rotation }}°
                        </div>
                    </div>

                    <!-- HEADER -->
                    <div ref="headerEl" class="absolute top-0 w-full px-2.5 z-30">
                        <ContainersBlock class="absolute top-1.5 flex items-center gap-3 px-3 py-1.5
                            bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75">

                            <p class="font-bold text-sm whitespace-nowrap">Uređivač slika</p>

                            <!-- variant tabs -->
                            <div class="flex gap-0.5 p-0.5 rounded-lg bg-TBD-bg-dark/5 dark:bg-TBD-bg-light/5">
                                <button v-for="variant, i in (['light', 'dark'] as const)" :key="variant" type="button"
                                    class="flex-center gap-1 px-2.5 h-7 text-xs whitespace-nowrap transition-300 cursor-pointer font-semibold"
                                    :class="[activeVariant === variant
                                        ? 'bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark'
                                        : 'opacity-70 hover:opacity-100',
                                        i === 0 ? 'rounded-l-lg' : i === 1 ? 'rounded-r-lg' : '']"
                                    @click="switchVariant(variant)">
                                    <Icon class="text-base" :name="variant === 'light' ? 'tabler:sun' : 'tabler:moon'"/>
                                    {{ variant === 'light' ? 'Svijetla tema' : 'Tamna tema' }}
                                </button>
                            </div>

                            <!-- help popover -->
                            <div ref="infoRef" class="relative">
                                <button type="button" class="flex-center size-7 rounded-md cursor-pointer transition-300"
                                    :class="infoOpen
                                        ? 'text-TBD-primary-light dark:text-TBD-primary-dark bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10'
                                        : 'opacity-70 hover:opacity-100'"
                                    v-tip="'Upute i prečaci'" @click="infoOpen = !infoOpen">
                                    <Icon class="text-xl" name="tabler:info-circle"/>
                                </button>

                            </div>

                            <div class="grow"/>

                            <!-- snapping toggle -->
                            <button type="button" class="flex-center gap-1 h-7 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-300"
                                :class="snapping
                                    ? 'text-TBD-primary-light dark:text-TBD-primary-dark bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10'
                                    : 'opacity-70 hover:opacity-100 bg-TBD-bg-dark/5 dark:bg-TBD-bg-light/5'"
                                v-tip="snapping ? 'Privlačenje uključeno (Alt ga privremeno isključuje)' : 'Privlačenje isključeno'"
                                @click="snapping = !snapping">
                                <Icon class="text-lg" :name="snapping ? 'tabler:magnet' : 'tabler:magnet-off'"/>
                                Privlačenje
                            </button>

                            <!-- zoom -->
                            <div class="flex items-center gap-0.5 p-0.5 rounded-lg text-2xs bg-TBD-bg-dark/5 dark:bg-TBD-bg-light/5">
                                <button type="button" class="flex-center size-6 rounded-md cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                    v-tip="'Umanji (-)'" @click="zoomBy(0.8)">
                                    <Icon class="text-base" name="tabler:minus"/>
                                </button>
                                <button type="button" class="min-w-11 h-6 px-1.5 rounded-md font-mono cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                    v-tip="'Prilagodi prikaz (0)'" @click="resetView">
                                    {{ zoomPercent }}%
                                </button>
                                <button type="button" class="flex-center size-6 rounded-md cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                    v-tip="'Uvećaj (+)'" @click="zoomBy(1.25)">
                                    <Icon class="text-base" name="tabler:plus"/>
                                </button>
                                <button type="button" class="flex-center size-6 rounded-md cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                    v-tip="'Prilagodi prikaz (0)'" @click="resetView">
                                    <Icon class="text-base" name="tabler:focus-2"/>
                                </button>
                            </div>

                            <div class="flex gap-1.5 shrink-0">
                                <InputsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canUndo" v-tip="'Poništi (Ctrl+Z)'" @click="undo">
                                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-back-up"/> Poništi</span>
                                </InputsButton>
                                <InputsButton slim outline class="h-7! px-3! text-xs!" :disabled="!canRedo" v-tip="'Ponovi (Ctrl+Shift+Z / Ctrl+Y)'" @click="redo">
                                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:arrow-forward-up"/> Ponovi</span>
                                </InputsButton>
                                <InputsButton slim outline color="error" class="h-7! px-4! text-xs!" v-tip="'Odbaci sve promjene i zatvori'" @click="cancel">
                                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:x"/> Odustani</span>
                                </InputsButton>
                                <InputsButton slim class="h-7! px-4! text-xs!" v-tip="'Spremi promjene i zatvori'" @click="open = false">
                                    <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:check"/> Gotovo</span>
                                </InputsButton>
                            </div>
                        </ContainersBlock>

                        <!-- help popover (outside the Block, which clips its content) -->
                        <Transition enter-from-class="opacity-0 -translate-y-1" leave-to-class="opacity-0 -translate-y-1"
                            enter-active-class="transition-300" leave-active-class="transition-300">
                            <div v-if="infoOpen" ref="infoPopoverRef" class="absolute left-108 top-14 z-30 w-120 max-h-[72vh] overflow-y-auto p-4 rounded-xl text-xs
                                bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75 backdrop-blur-lg shadow-dark dark:shadow-light ring-1 ring-TBD-bg-dark/10 dark:ring-TBD-bg-light/10">
                                <p class="font-bold text-sm mb-3">Upute i prečaci</p>
                                <dl class="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 leading-relaxed
                                    [&_kbd]:px-1 [&_kbd]:py-px [&_kbd]:rounded [&_kbd]:font-mono [&_kbd]:text-2xs
                                    [&_kbd]:bg-TBD-bg-dark/10 dark:[&_kbd]:bg-TBD-bg-light/10">
                                    <dt class="font-semibold">Odabir</dt>
                                    <dd>Klik na sliku je odabire. Kad se slike preklapaju, klik zadržava već odabranu.
                                        Klik na prazno ili <kbd>Esc</kbd> poništava odabir (drugi <kbd>Esc</kbd> zatvara uređivač).</dd>

                                    <dt class="font-semibold">Pomicanje</dt>
                                    <dd>Povuci sliku. Strelice pomiču za 0,1 % zaslona, uz <kbd>Shift</kbd> za 1 %.</dd>

                                    <dt class="font-semibold">Veličina</dt>
                                    <dd>Ručke na rubovima i kutovima. Lokot uz širinu/visinu zadržava omjer,
                                        <kbd>Shift</kbd> to privremeno mijenja.</dd>

                                    <dt class="font-semibold">Rotacija</dt>
                                    <dd>Kružić iznad slike, uz <kbd>Shift</kbd> u koracima od 15°.</dd>

                                    <dt class="font-semibold">Poravnanje</dt>
                                    <dd>Rubovi i sredine se privlače na canvas i druge slike, i pri pomicanju i pri promjeni veličine.
                                        Gumb "Privlačenje" ga uključuje i isključuje, <kbd>Alt</kbd> ga privremeno isključuje.</dd>

                                    <dt class="font-semibold">Pogled</dt>
                                    <dd>Kotačić ili dva prsta pomiču pogled, kao i povlačenje praznog prostora,
                                        <kbd>Razmak</kbd> + povlačenje ili srednja tipka miša.
                                        <kbd>Ctrl</kbd> + kotačić zumira, <kbd>+</kbd> / <kbd>−</kbd> zumiraju, <kbd>0</kbd> prilagođava prikaz.</dd>

                                    <dt class="font-semibold">Slojevi</dt>
                                    <dd>Povuci sliku u popisu za promjenu redoslijeda. Iznad "Sadržaj aplikacije" slike su ispred sadržaja (z-index &gt; 0),
                                        ispod su iza njega (z-index &lt; 0). Oko skriva sliku, lokot je zaključava na canvasu.
                                        Bočne ploče se sklapaju tipkom na njihovom rubu.</dd>

                                    <dt class="font-semibold">Povijest</dt>
                                    <dd><kbd>Ctrl</kbd> + <kbd>Z</kbd> poništava, <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>
                                        ili <kbd>Ctrl</kbd> + <kbd>Y</kbd> ponavlja (samo za slike). "Odustani" odbacuje nespremljene promjene slika, boja i naziva.</dd>

                                <dt class="font-semibold">Tema</dt>
                                <dd>Kartica "Tema" u lijevoj ploči: naziv, spremanje, nova tema, resetiranje i boje
                                    trenutne varijante (svijetla/tamna) s pregledom kako izgledaju na komponentama i u prozirnostima.</dd>
                                </dl>
                            </div>
                        </Transition>
                    </div>

                    <!-- LEFT SIDEBAR: image list (layers, front to back) -->
                    <div ref="leftPanelEl" class="absolute left-2 top-14 bottom-2 z-20 flex">
                        <ContainersBlock collapsable
                            :expanded-class="(leftTab === 'theme' ? 'min-w-104' : 'min-w-72') + ' p-3! pl-5! bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75'">

                            <!-- tabs -->
                            <div class="flex gap-0.5 p-0.5 mb-2 shrink-0 rounded-lg bg-TBD-bg-dark/5 dark:bg-TBD-bg-light/5">
                                <button v-for="tab in ([['images', 'Slike', 'tabler:photo'], ['theme', 'Tema', 'tabler:palette']] as const)" :key="tab[0]"
                                    type="button" class="flex-center grow gap-1 h-7 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-300"
                                    :class="leftTab === tab[0]
                                        ? 'bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark'
                                        : 'opacity-70 hover:opacity-100'"
                                    @click="leftTab = tab[0]">
                                    <Icon class="text-base" :name="tab[2]"/> {{ tab[1] }}
                                </button>
                            </div>

                            <template v-if="leftTab === 'images'">
                            <div ref="layerListEl" class="flex flex-col min-w-64 gap-1 grow min-h-0 overflow-y-auto overflow-x-hidden"
                                @dragenter.prevent @dragover="onLayerListDragOver" @drop.prevent="onLayerDrop">
                                <p class="text-xs font-bold uppercase tracking-ultrawide opacity-60 mb-1 whitespace-nowrap">
                                    Slike ({{ images.length }}/{{ MAX_IMAGES }})
                                </p>

                                <div v-for="(entry, position) in layerEntries" :key="entry.kind === 'content' ? 'content' : 'image-' + entry.index"
                                    class="relative" :data-layer-position="position">

                                    <!-- drop indicators (absolute, so the list never shifts while dragging) -->
                                    <div v-if="dropPosition === position"
                                        class="absolute -top-0.75 inset-x-0 h-0.5 rounded-full bg-TBD-primary-light dark:bg-TBD-primary-dark pointer-events-none"/>
                                    <div v-if="dropPosition === layerEntries.length && position === layerEntries.length - 1"
                                        class="absolute -bottom-0.75 inset-x-0 h-0.5 rounded-full bg-TBD-primary-light dark:bg-TBD-primary-dark pointer-events-none"/>

                                    <!-- app content divider -->
                                    <div v-if="entry.kind === 'content'"
                                        class="flex items-center gap-2 py-1.5 text-2xs font-bold uppercase opacity-60 select-none"
                                        v-tip="'Iznad: ispred sadržaja (z > 0) · ispod: iza sadržaja (z < 0)'">
                                        <div class="grow h-px bg-current"/>
                                        <span class="whitespace-nowrap">Sadržaj aplikacije</span>
                                        <div class="grow h-px bg-current"/>
                                    </div>

                                    <!-- image row -->
                                    <div v-else draggable="true"
                                        class="group flex items-center gap-2 p-1.5 rounded-lg border text-left transition-300 cursor-pointer"
                                        :class="[
                                            entry.index === selected
                                                ? 'border-TBD-primary-light dark:border-TBD-primary-dark bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10'
                                                : 'border-transparent hover:bg-TBD-bg-dark/5 dark:hover:bg-TBD-bg-light/5',
                                            { 'opacity-40': draggedLayer === entry.index },
                                        ]"
                                        @click="toggleSelect(entry.index)"
                                        @dragstart="onLayerDragStart($event, entry.index)"
                                        @dragend="onLayerDragEnd">

                                        <Icon class="text-base shrink-0 opacity-40 group-hover:opacity-80" name="tabler:grip-vertical"/>

                                        <img :src="themeStore.getImagePreview(entry.image)" alt="" draggable="false"
                                            class="size-11 shrink-0 object-contain rounded bg-TBD-bg-dark/10 dark:bg-TBD-bg-light/10 pointer-events-none"
                                            :class="{ 'opacity-40': entry.image.hidden }"/>

                                        <div class="flex flex-col min-w-0 grow" :class="{ 'opacity-50': entry.image.hidden }">
                                            <span class="text-xs font-semibold truncate">{{ imageLabel(entry.image, entry.index) }}</span>
                                            <span class="text-2xs opacity-70 truncate font-mono">
                                                z {{ imageInfo(entry.image).z }} · {{ imageInfo(entry.image).size }}
                                            </span>
                                            <span v-if="imageInfo(entry.image).tags.length" class="text-2xs opacity-60 truncate">
                                                {{ imageInfo(entry.image).tags.join(' · ') }}
                                            </span>
                                        </div>

                                        <!-- hide / lock -->
                                        <div class="flex flex-col shrink-0">
                                            <button type="button" class="flex-center size-6 rounded cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                                :class="entry.image.hidden ? 'text-TBD-error-light dark:text-TBD-error-dark' : 'opacity-50 hover:opacity-100'"
                                                v-tip="entry.image.hidden ? 'Prikaži sliku' : 'Sakrij sliku'"
                                                @click.stop="toggleFlag(entry.image, 'hidden')">
                                                <Icon class="text-base" :name="entry.image.hidden ? 'tabler:eye-off' : 'tabler:eye'"/>
                                            </button>
                                            <button type="button" class="flex-center size-6 rounded cursor-pointer hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10"
                                                :class="entry.image.locked ? 'text-TBD-primary-light dark:text-TBD-primary-dark' : 'opacity-50 hover:opacity-100'"
                                                v-tip="entry.image.locked ? 'Otključaj sliku' : 'Zaključaj sliku'"
                                                @click.stop="toggleFlag(entry.image, 'locked')">
                                                <Icon class="text-base" :name="entry.image.locked ? 'tabler:lock' : 'tabler:lock-open'"/>
                                            </button>
                                        </div>

                                        <!-- delete -->
                                        <button type="button" class="flex-center size-6 shrink-0 rounded cursor-pointer opacity-50 transition-300
                                            hover:opacity-100 hover:text-TBD-error-light dark:hover:text-TBD-error-dark hover:bg-TBD-error-light/10 dark:hover:bg-TBD-error-dark/10"
                                            v-tip="'Ukloni sliku'"
                                            @click.stop="deleteImageAt(entry.index)">
                                            <Icon class="text-base" name="tabler:trash"/>
                                        </button>
                                    </div>
                                </div>

                                <p v-if="!images.length" class="text-xs opacity-60 py-4 text-center">Nema slika.</p>

                                <!-- empty space at the end is a drop target too -->
                                <div class="min-h-4 grow"/>
                            </div>

                            <InputsButton slim class="mt-2 h-9! px-4! text-sm! shrink-0" :disabled="images.length >= MAX_IMAGES" @click="addImage">
                                <span class="flex-center gap-1.5 whitespace-nowrap"><Icon class="text-xl" name="tabler:plus"/> Dodaj sliku</span>
                            </InputsButton>
                            </template>

                            <!-- THEME TAB: name, save/reset, colors and color preview -->
                            <div v-else class="flex flex-col gap-3 min-w-96 grow min-h-0 overflow-y-auto overflow-x-hidden pr-1">

                                <!-- name & actions -->
                                <div class="flex flex-col gap-2">
                                    <InputsText slim v-model="themeName" name="visualImageEditorThemeName" label="Naziv teme"
                                        :description="isUserTheme ? 'Korisnička tema' : 'Zadana tema – promjene spremi kao novu temu'"
                                        placeholder="Naziv teme…" :maxlength="40"/>
                                    <div class="grid grid-cols-3 gap-1">
                                        <InputsButton slim class="h-8! px-2!" :disabled="!canSaveTheme" v-tip="saveThemeTip" @click="saveTheme">
                                            <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:device-floppy"/> Spremi</span>
                                        </InputsButton>
                                        <InputsButton slim outline class="h-8! px-2!" :disabled="!canCreateTheme" v-tip="createThemeTip" @click="createTheme">
                                            <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:copy-plus"/> Nova tema</span>
                                        </InputsButton>
                                        <InputsButton slim outline color="warning" class="h-8! px-2!" :disabled="!themeChanged"
                                            v-tip="'Vrati boje, slike i naziv na zadnju spremljenu verziju teme'" @click="resetTheme">
                                            <span class="flex-center gap-1 whitespace-nowrap"><Icon class="text-lg" name="tabler:restore"/> Resetiraj</span>
                                        </InputsButton>
                                    </div>
                                </div>

                                <TextLine slim class="my-0!"/>

                                <!-- colors of the edited variant -->
                                <div class="flex flex-col gap-1.5">
                                    <p class="text-xs font-bold uppercase tracking-ultrawide opacity-60 whitespace-nowrap">
                                        Boje · {{ activeVariant === 'light' ? 'svijetla tema' : 'tamna tema' }}
                                    </p>
                                    <div class="grid grid-cols-2 gap-x-3 gap-y-1.5">
                                        <div v-for="(color, i) in variantColorList" :key="activeVariant + color.property + i"
                                            class="flex items-center gap-1 min-w-0">
                                            <button type="button" class="flex-center shrink-0 cursor-pointer transition-150 hover:rotate-15 active:rotate-90"
                                                :class="isDefaultColor(color) ? 'opacity-20 pointer-events-none' : 'opacity-70 hover:opacity-100'"
                                                v-tip="'Vrati spremljenu boju'"
                                                @click="themeStore.resetColor(activeVariant, color.property)">
                                                <Icon class="text-lg" name="material-symbols:refresh-rounded"/>
                                            </button>
                                            <InputsColor v-model="color.value" :name="`visualEditor_${activeVariant}_${color.property}_${i}`"
                                                :show-picker-mode="false" :mode="i === 0 ? 'gradient' : 'solid'" :show-alpha="i === 0"
                                                :label="color.name"/>
                                        </div>
                                    </div>
                                </div>

                                <TextLine slim class="my-0!"/>

                                <!-- how the colors look in use -->
                                <AppSettingsThemeColorPreview :variant="activeVariant" :colors="variantColors"/>
                            </div>
                        </ContainersBlock>
                    </div>

                    <!-- RIGHT SIDEBAR: properties -->
                    <div ref="rightPanelEl" class="absolute right-2 top-14 bottom-2 z-20 flex">
                        <ContainersBlock collapsable flip expanded-class="min-w-76 p-3! pr-5! bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75">
                            <div class="flex flex-col gap-3 grow min-h-0 min-w-64 overflow-y-auto overflow-x-hidden">
                                <template v-if="current">
                                    <div :key="formKey" class="flex flex-col gap-3 grow">

                                        <InputsText slim v-model="currentUrl" name="visualImageEditorUrl" label="URL slike"
                                            placeholder="https://… ili /images/…" :maxlength="500"/>

                                        <!-- position & size -->
                                        <div class="flex flex-col gap-2">
                                            <div class="grid grid-cols-2 gap-2">
                                                <InputsNumber slim v-model="posX" name="visualImageEditorX" label="X (središte) %"
                                                    :round="2" :increment="0.5" :prevent-null="false"/>
                                                <InputsNumber slim v-model="posY" name="visualImageEditorY" label="Y (središte) %"
                                                    :round="2" :increment="0.5" :prevent-null="false"/>
                                            </div>
                                            <div class="flex items-end gap-1">
                                                <InputsNumber slim v-model="sizeW" name="visualImageEditorW" label="Širina %" class="grow w-0"
                                                    :round="2" :increment="0.5" :min="0.1" :prevent-null="false"/>
                                                <button type="button" class="flex-center size-7 shrink-0 rounded-md cursor-pointer transition-300"
                                                    :class="lockAspect
                                                        ? 'text-TBD-primary-light dark:text-TBD-primary-dark bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10'
                                                        : 'opacity-60 hover:opacity-100'"
                                                     v-tip="lockAspect ? 'Omjer je zaključan (Shift privremeno mijenja)' : 'Omjer je otključan'"
                                                    @click="lockAspect = !lockAspect">
                                                    <Icon class="text-lg" :name="lockAspect ? 'tabler:lock' : 'tabler:lock-open'"/>
                                                </button>
                                                <InputsNumber slim v-model="sizeH" name="visualImageEditorH" label="Visina %" class="grow w-0"
                                                    :round="2" :increment="0.5" :min="0.1" :prevent-null="false"/>
                                            </div>
                                        </div>

                                        <!-- quick layout actions -->
                                        <div class="grid grid-cols-3 gap-1">
                                            <InputsButton slim outline class="h-8! px-2!" @click="centerImage" v-tip="'Centriraj'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:focus-centered"/> Sredina</span>
                                            </InputsButton>
                                            <InputsButton slim outline class="h-8! px-2!" @click="fillScreen" v-tip="'Preko cijelog zaslona'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:maximize"/> Ispuni</span>
                                            </InputsButton>
                                            <InputsButton slim outline class="h-8! px-2!" @click="naturalSize" v-tip="'Izvorna veličina'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:aspect-ratio"/> Izvorno</span>
                                            </InputsButton>
                                            <InputsButton slim :outline="!hasTransform('scaleX(-1)')" class="h-8! px-2!"
                                                @click="toggleTransform('scaleX(-1)')" v-tip="'Zrcali vodoravno'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:flip-vertical"/> Zrcali X</span>
                                            </InputsButton>
                                            <InputsButton slim :outline="!hasTransform('scaleY(-1)')" class="h-8! px-2!"
                                                @click="toggleTransform('scaleY(-1)')" v-tip="'Zrcali okomito'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:flip-horizontal"/> Zrcali Y</span>
                                            </InputsButton>
                                            <InputsButton slim outline color="error" class="h-8! px-2!" @click="removeImage" v-tip="'Ukloni sliku'">
                                                <span class="flex-center gap-1"><Icon class="text-lg" name="tabler:trash"/> Ukloni</span>
                                            </InputsButton>
                                        </div>

                                        <!-- opacity -->
                                        <label class="flex flex-col gap-1 text-xs font-semibold">
                                            <span class="flex justify-between">Prozirnost <span class="opacity-60">{{ opacity }}%</span></span>
                                            <input type="range" min="0" max="100" :value="opacity"
                                                class="accent-TBD-primary-light dark:accent-TBD-primary-dark cursor-pointer"
                                                @input="opacity = Number(($event.target as HTMLInputElement).value)"/>
                                        </label>

                                        <!-- blur -->
                                        <label class="flex flex-col gap-1 text-xs font-semibold">
                                            <span class="flex justify-between">Zamućenje <span class="opacity-60">{{ blur }}px</span></span>
                                            <input type="range" min="0" max="32" :value="blur"
                                                class="accent-TBD-primary-light dark:accent-TBD-primary-dark cursor-pointer"
                                                @input="blur = Number(($event.target as HTMLInputElement).value)"/>
                                        </label>

                                        <div class="grid grid-cols-2 gap-2">
                                            <InputsNumber slim v-model="zIndex" name="visualImageEditorZ" label="Sloj (z-index)"
                                                description="Ispod sadržaja < 0" :round="0" :prevent-null="false"/>
                                            <InputsNumber slim v-model="rotation" name="visualImageEditorRotation" label="Rotacija (°)"
                                                description="Od -180 do 180" :min="-180" :max="180" :round="1" :prevent-null="false"/>
                                        </div>

                                        <!-- object-fit previews -->
                                        <div class="flex flex-col gap-1.5">
                                            <p class="text-xs font-semibold">Prilagodba slike (object-fit)</p>
                                            <div class="grid grid-cols-3 gap-1.5">
                                                <button v-for="mode in FIT_MODES" :key="mode.value" type="button"
                                                    class="flex flex-col items-center gap-1 p-1 rounded-lg border-2 cursor-pointer transition-300"
                                                    :class="objectFit === mode.value
                                                        ? 'border-TBD-primary-light dark:border-TBD-primary-dark bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10'
                                                        : 'border-transparent hover:border-TBD-bg-dark/20 dark:hover:border-TBD-bg-light/20'"
                                                    v-tip="`object-fit: ${mode.value}`"
                                                    @click="objectFit = mode.value">
                                                    <!-- frame with the image box proportions -->
                                                    <div class="relative w-full overflow-hidden rounded ring-1 ring-TBD-bg-dark/20 dark:ring-TBD-bg-light/20"
                                                        :style="{
                                                            aspectRatio: '4 / 3',
                                                            background: 'repeating-conic-gradient(rgb(128 128 128 / .15) 0 25%, transparent 0 50%) 0 0 / 8px 8px',
                                                        }">
                                                        <img :src="FIT_PREVIEW_IMAGE" alt="" draggable="false"
                                                            class="absolute inset-0 wh-full"
                                                            :style="{
                                                                objectFit: mode.value as any,
                                                                imageRendering: pixelated ? 'pixelated' : undefined,
                                                            }"/>
                                                    </div>
                                                    <span class="text-2xs leading-tight" :class="objectFit === mode.value ? 'font-bold' : 'opacity-70'">
                                                        {{ mode.label }}
                                                    </span>
                                                </button>
                                            </div>
                                            <p v-if="!fitApplies" class="text-2xs opacity-60">
                                                Vidljivo tek kad su zadane i širina i visina (npr. "Ispuni" ili unos visine).
                                            </p>
                                        </div>
                                        <div class="flex items-end gap-3">
                                            <InputsDropdown slim v-model="blendMode" :list="BLEND_MODES" name="visualImageEditorBlend"
                                                label="Način miješanja" :show-items-amount="6" class="grow w-0"/>
                                            <InputsCheckBox slim v-model="pixelated" name="visualImageEditorPixelated"
                                                label="Pikselizirano" class="shrink-0 whitespace-nowrap mb-2.5"/>
                                        </div>

                                        <!-- raw CSS -->
                                        <InputsTextArea class="grow h-full" slim v-model="currentStyle" name="visualImageEditorCss"
                                            label="CSS" :maxlength="2000" :height="140"
                                            :show-counter="true" placeholder="width: 20%;"/>
                                    </div>
                                </template>

                                <p v-else class="text-sm opacity-60 text-center py-8">
                                    {{ images.length ? 'Odaberi sliku na canvasu ili u popisu.' : 'Dodaj sliku kako bi je uređivao.' }}
                                </p>
                            </div>
                        </ContainersBlock>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
