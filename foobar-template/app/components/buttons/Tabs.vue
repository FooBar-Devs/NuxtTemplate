<!-- @version 1.6.1 (ButtonsTabs, see utils/componentVersions.ts) -->
<script lang="ts">
    import type { VNode } from 'vue';
    import { reactive } from 'vue';

    // Colours of the indicator and the active tab (module-level: built once for all instances)
    const TabColors = {
        primary:   { bg: 'bg-UI-primary-light dark:bg-UI-primary-dark',     text: 'text-UI-primary-light dark:text-UI-primary-dark' },
        secondary: { bg: 'bg-UI-secondary-light dark:bg-UI-secondary-dark', text: 'text-UI-secondary-light dark:text-UI-secondary-dark' },
        error:     { bg: 'bg-UI-error-light dark:bg-UI-error-dark',         text: 'text-UI-error-light dark:text-UI-error-dark' },
        warning:   { bg: 'bg-UI-warning-light dark:bg-UI-warning-dark',     text: 'text-UI-warning-light dark:text-UI-warning-dark' },
        confirm:   { bg: 'bg-UI-confirm-light dark:bg-UI-confirm-dark',     text: 'text-UI-confirm-light dark:text-UI-confirm-dark' },
        neutral:   { bg: 'bg-UI-text-dark/15 dark:bg-UI-text-light/15',     text: 'text-UI-text-dark dark:text-UI-text-light' },
    };

    export type TabColor = keyof typeof TabColors;

    // Drag & drop between tab bars: the dragged tab, where it comes from, how to remove it there, and its panel
    interface TabDrag {
        sourceId: string;                         // instance that started the drag
        group: string;                            // only bars with the same group accept it
        entry: TabItem | string;                  // the original entry from the source's tabs
        value: string | number;
        remove: () => void;                       // removes the tab from the source (emits its update:tabs)
        source?: Element;                         // where a drag from outside the tab bars started (startTabDrag)
    }
    let currentDrag: TabDrag | null = null;

    // the tab being dragged (value and group), for drop targets outside the tab bars (ContainersPanels: split zones)
    export function getTabDrag(): { group: string; value: string | number; source?: Element } | null {
        return currentDrag ? { group: currentDrag.group, value: currentDrag.value, source: currentDrag.source } : null;
    }

    // starts a drag of a tab that is not in a tab bar yet (from a dragstart elsewhere, e.g. a file in a list): bars of
    // the group take it in as if it came from another bar; the one who starts it ends it on dragend (endTabDrag).
    // source: where it starts (ContainersPanels offers no drop zones over the panel it starts in)
    export function startTabDrag(group: string, value: string | number, source?: Element) {
        currentDrag = { sourceId: '', group, entry: String(value), value, remove: () => {}, source };
    }

    // ends the current drag after it was dropped outside a tab bar (the source may be gone before its dragend)
    export function endTabDrag() {
        currentDrag = null;
    }

    // Panel ownership for grouped bars. The bar where a tab first appears owns its panel content and always
    // teleports it into the bar that currently holds the tab, so moving a tab only changes the teleport target:
    // the panel's components (and their state: typed text, scroll, ...) are moved, not re-created.
    const panelRegistry = reactive({
        owner: new Map<string, string>(),    // group + value -> bar that renders the content
        location: new Map<string, string>(), // group + value -> bar that holds the tab (and its host element)
    });
    // tabs being dropped into another bar: the source must not treat them as closed before the target takes over
    const panelsInTransit = new Set<string>();
    const registryKey = (group: string, value: string | number) => `${group}\u0000${value}`;

    // A tab item; plain strings are shorthand for { value: string, label: string }
    export interface TabItem {
        value: string | number;   // emitted with v-model
        label?: string;           // visible text (defaults to the value; '' with an icon = icon-only)
        icon?: string;            // Iconify icon before the label
        iconClass?: string;       // classes of the icon (e.g. its own colour)
        tip?: string;             // tooltip (v-tip); also the accessible name of icon-only tabs
        disabled?: boolean;
        closable?: boolean;       // overrides the closable prop for this tab
        color?: TabColor;         // the tab's own colour: its text while not selected, the indicator while selected
    }
</script>

<script setup lang="ts">
    const props = defineProps({
        // v-model value: the selected tab's value
        modelValue: { type: [String, Number] as PropType<string | number>, default: undefined, required: false },

        // tabs: TabItem objects or plain strings
        tabs:       { type: Array as PropType<Array<TabItem | string>>, default: () => [], required: false },

        // look & layout
        variant:    { type: String as PropType<'segmented' | 'underline' | 'panel'>, default: 'segmented', required: false }, // pill group, underlined tabs, or editor-like panel tabs (VS Code)
        color:      { type: String as PropType<TabColor>, default: 'primary', required: false }, // indicator / active tab colour
        slim:       { type: Boolean, default: false, required: false }, // compact size (28px like slim inputs/buttons, otherwise 48px)
        stretch:    { type: Boolean, default: false, required: false }, // tabs share the full width (or height when vertical)
        fill:       { type: Boolean, default: false, required: false }, // the tab list takes the free space, tabs keep their size (a drag dropped anywhere beside the tabs lands at the end)
        vertical:   { type: Boolean, default: false, required: false }, // tabs stacked vertically
        wrap:       { type: Boolean, default: false, required: false }, // horizontal: tabs that do not fit wrap onto more rows instead of scrolling
        evenly:     { type: Boolean, default: false, required: false }, // with wrap: the tabs are spread evenly over the rows they need (6 tabs: 3 + 3 instead of 4 + 2; 7: 4 + 3)
        grid:       { type: Boolean, default: false, required: false }, // horizontal: equal-width columns (as many as fit), so a tab on a new row is as wide as the ones above
        gridMin:    { type: Number,  default: 32,    required: false }, // grid: the narrowest column in spacing units (4px each; 32 = 128px)

        // behaviour
        activation: { type: String as PropType<'auto' | 'manual'>, default: 'auto', required: false }, // arrows select (auto) or only move focus (manual: Enter/Space selects)
        keepMounted:{ type: Boolean, default: false, required: false }, // visited panels stay mounted (hidden), keeping their state
        closable:   { type: Boolean, default: false, required: false }, // close (x) button on each tab (Delete key too); emits close
        disabled:   { type: Boolean, default: false, required: false }, // disables every tab
        draggable:  { type: Boolean, default: false, required: false }, // tabs can be reordered by dragging (v-model:tabs)
        group:      { type: String,  default: '',    required: false }, // draggable bars with the same group exchange tabs (panels move along)
        // right click / Menu key on a tab: the app context menu. true = Close, Close others, Close to the right (when
        // tabs can be closed); a function gets the tab and those items and returns the menu; false = the browser's menu
        menu:       { type: [Boolean, Function] as PropType<boolean | ((tab: TabItem, items: ContextMenuItem[]) => ContextMenuItem[])>, default: true, required: false },

        // accessibility
        name:       { type: String,  default: '',    required: false }, // id prefix for tabs and panels (generated when empty)
        label:      { type: String,  default: '',    required: false }, // aria-label of the tab list
    });

    const emit = defineEmits<{
        (e: 'update:modelValue', value: string | number): void;
        (e: 'change', value: string | number, previous: string | number | undefined): void;
        (e: 'close', value: string | number): void;
        (e: 'update:tabs', tabs: Array<TabItem | string>): void; // after a drag (reorder, tab moved in or out)
    }>();

    const slots = useSlots();
    const { t } = useI18n();
    const fallbackId = useId();
    const prefix = computed(() => props.name || `tabs-${fallbackId}`);

    // ------------------------------------------------------------------ tabs & selection

    const items = computed<TabItem[]>(() => props.tabs.map((tab) =>
        typeof tab === 'string' ? { value: tab, label: tab } : tab));

    // identity of the tab list; inline :tabs arrays are new on every parent render, this only changes with the values
    const signature = computed(() => items.value.map((tab) => String(tab.value)).join('\u0000'));

    if (import.meta.dev) watch(signature, () => {
        const values = items.value.map((tab) => tab.value);
        const duplicates = values.filter((value, i) => values.indexOf(value) !== i);
        if (duplicates.length) console.warn(`[ButtonsTabs:${prefix.value}] duplicate tab values: ${[...new Set(duplicates)].join(', ')}`);
    }, { immediate: true });

    const isDisabled = (tab: TabItem) => props.disabled || !!tab.disabled;
    const isClosable = (tab: TabItem) => !isDisabled(tab) && (tab.closable ?? props.closable);

    const indexOf = (value: string | number | undefined) => items.value.findIndex((tab) => tab.value === value);
    const firstEnabled = computed(() => items.value.findIndex((tab) => !isDisabled(tab)));

    // selected index: v-model when it matches a tab, otherwise the first enabled tab (never "nothing selected")
    const activeIndex = computed(() => {
        const index = indexOf(props.modelValue);
        return index !== -1 ? index : firstEnabled.value;
    });
    const activeValue = computed(() => items.value[activeIndex.value]?.value);

    // ids are index-based: values may contain spaces or characters that are invalid in ids
    const tabId = (index: number) => `${prefix.value}-tab-${index}`;
    const panelId = (index: number) => `${prefix.value}-panel-${index}`;

    function select(index: number) {
        const tab = items.value[index];
        if (!tab || isDisabled(tab) || index === activeIndex.value) return;
        const previous = activeValue.value;
        emit('update:modelValue', tab.value);
        emit('change', tab.value, previous);
    }

    function close(index: number) {
        const tab = items.value[index];
        if (tab && isClosable(tab)) emit('close', tab.value);
    }

    // ------------------------------------------------------------------ context menu

    // the default items: close this one, the others, the ones to the right (only when some tab can be closed)
    function closeItems(index: number): ContextMenuItem[] {
        if (!items.value.some(isClosable)) return [];
        const tab = items.value[index]!;
        const others = items.value.filter((other, i) => i !== index && isClosable(other));
        const right = items.value.filter((other, i) => i > index && isClosable(other));
        const closeAll = (list: TabItem[]) => list.forEach((other) => emit('close', other.value));
        return [
            { label: t('ui.tabs.closeTab'), icon: 'tabler:x', shortcut: 'Delete', disabled: !isClosable(tab), reason: t('ui.tabs.notClosable'), action: () => close(index) },
            { label: t('ui.tabs.closeOthers'), disabled: !others.length, reason: t('ui.tabs.noOthers'), action: () => closeAll(others) },
            { label: t('ui.tabs.closeRight'), disabled: !right.length, reason: t('ui.tabs.noneRight'), action: () => closeAll(right) },
        ];
    }

    // right click (or the Menu key / Shift+F10 on the focused tab); no items = the browser's own menu
    function onContextMenu(event: MouseEvent, index: number) {
        const tab = items.value[index];
        if (!tab || !props.menu || isDisabled(tab)) return;
        const defaults = closeItems(index);
        const menu = typeof props.menu === 'function' ? props.menu(tab, defaults) : defaults;
        if (visibleContextMenuItems(menu).length) openContextMenu(event, menu, { label: displayLabel(tab) || tab.tip || String(tab.value) });
    }

    // text shown in the tab ('' = icon-only) and the accessible name for icon-only tabs
    const displayLabel = (tab: TabItem) => tab.label ?? (tab.icon ? '' : String(tab.value));
    const ariaLabel = (tab: TabItem) => displayLabel(tab) === '' ? (tab.tip || String(tab.value)) : undefined;

    // ------------------------------------------------------------------ keyboard (roving focus)

    const tabEls: (HTMLButtonElement | null)[] = []; // by tab index (function refs keep the order)
    const wrapperEls: (HTMLElement | null)[] = [];   // tab + close button (measured for the indicator)

    // tab in the tab order: the focused one in manual mode, otherwise the selected one
    const focusIndex = ref(-1);
    const rovingIndex = computed(() =>
        props.activation === 'manual' && focusIndex.value !== -1 && items.value[focusIndex.value] ? focusIndex.value : activeIndex.value);

    function onKeydown(event: KeyboardEvent) {
        const current = Math.max(0, tabEls.findIndex((el) => el === document.activeElement));

        if ((event.key === 'Delete' || event.key === 'Backspace') && items.value[current] && isClosable(items.value[current]!)) {
            event.preventDefault();
            close(current);
            return;
        }

        const next = props.vertical ? 'ArrowDown' : 'ArrowRight';
        const prev = props.vertical ? 'ArrowUp' : 'ArrowLeft';
        if (![next, prev, 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();

        const enabled = items.value.map((tab, i) => ({ tab, i })).filter(({ tab }) => !isDisabled(tab)).map(({ i }) => i);
        if (!enabled.length) return;
        const position = Math.max(0, enabled.indexOf(current));

        let target = position;
        if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = enabled.length - 1;
        else if (event.key === next) target = (position + 1) % enabled.length;
        else target = (position - 1 + enabled.length) % enabled.length;

        const index = enabled[target]!;
        focusIndex.value = index;
        tabEls[index]?.focus();
        if (props.activation === 'auto') select(index);
    }

    // ------------------------------------------------------------------ sliding indicator

    const listRef = ref<HTMLElement | null>(null);
    // grid and wrap only apply to a horizontal bar; a grid wraps onto rows too (indicator per row, no scrolling)
    const isGrid = computed(() => props.grid && !props.vertical);
    const isWrapping = computed(() => (props.wrap || isGrid.value) && !props.vertical);
    // grid: equal columns, as many as fit (never wider than the list)
    const gridStyle = computed(() => isGrid.value
        ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, calc(var(--spacing) * ${props.gridMin})), 1fr))` }
        : {});
    const indicator = ref({ x: 0, y: 0, width: 0, height: 0, ready: false });
    const animate = ref(false); // off for the first placement, so it does not grow in from the corner

    let frame: number | null = null;

    function measure() {
        const el = wrapperEls[activeIndex.value];
        if (!el) { indicator.value.ready = false; return; }
        const next = { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight, ready: true };
        const cur = indicator.value;
        if (cur.ready && cur.x === next.x && cur.y === next.y && cur.width === next.width && cur.height === next.height) return;
        const first = !cur.ready;
        indicator.value = next;
        if (first) requestAnimationFrame(() => requestAnimationFrame(() => { animate.value = true; }));
    }

    // at most one measurement per frame (resize callbacks fire continuously while tabs animate)
    function scheduleMeasure() {
        if (frame !== null) return;
        frame = requestAnimationFrame(() => { frame = null; measure(); updateOverflow(); });
    }

    // ------------------------------------------------------------------ overflow hint (not wrapping)

    // more tabs hidden before / after the visible part of a scrolling list: that edge fades out
    const overflow = ref({ start: false, end: false });
    const FADE_PX = 32;

    // reads the scroll position of the list (1px tolerance for fractional sizes)
    function updateOverflow() {
        const el = listRef.value;
        if (el && el.clientWidth !== balancedWidth) balanceRows();
        if (!el || isWrapping.value) return void (overflow.value = { start: false, end: false });
        const [pos, size, total] = props.vertical
            ? [el.scrollTop, el.clientHeight, el.scrollHeight]
            : [el.scrollLeft, el.clientWidth, el.scrollWidth];
        const next = { start: pos > 1, end: pos + size < total - 1 };
        if (next.start !== overflow.value.start || next.end !== overflow.value.end) overflow.value = next;
        const box = { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
        const cur = listBox.value;
        if (box.x !== cur.x || box.y !== cur.y || box.width !== cur.width || box.height !== cur.height) listBox.value = box;
    }

    // ------------------------------------------------------------------ even rows (wrap + evenly)

    // evenly: indexes of the tabs a line break follows (empty: natural wrapping), and the list's row gap, which the
    // break carries instead (an empty flex line would add a second gap)
    const breaks = ref<number[]>([]);
    const rowGap = ref('0px');
    const measuringRows = ref(false); // stretch and transitions are off while the natural tab widths are measured
    let balancedWidth = -1; // list width of the last balance, so only a width change balances again

    // row ends when every row takes up to perRow tabs that still fit the width (perRow = tab count: natural wrapping)
    function fillRows(widths: number[], perRow: number, available: number, gap: number): number[] {
        const ends: number[] = [];
        let used = 0, count = 0;
        widths.forEach((w, i) => {
            if (count > 0 && (count === perRow || used + gap + w > available + 0.5)) { ends.push(i - 1); used = 0; count = 0; }
            used += (count > 0 ? gap : 0) + w;
            count++;
        });
        return ends;
    }

    // keeps the rows the tabs take when they wrap naturally and fills them evenly: ceil(tabs / rows) per row
    // (10 tabs as 5 + 4 + 1 become 4 + 4 + 2); never more rows than natural wrapping
    async function balanceRows() {
        const el = listRef.value;
        balancedWidth = el?.clientWidth ?? -1;
        if (!el || !isWrapping.value || isGrid.value || !props.evenly || items.value.length < 2) return void (breaks.value = []);

        // natural layout without stretch and transitions, so the tabs are measured at their own, final width
        breaks.value = [];
        measuringRows.value = true;
        await nextTick();
        const tabs = wrapperEls.slice(0, items.value.length).filter((tab): tab is HTMLElement => !!tab);
        const rows = new Set(tabs.map((tab) => Math.round(tab.offsetTop))).size;
        const style = getComputedStyle(el);
        const available = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const gap = parseFloat(style.columnGap) || 0;
        const widths = tabs.map((tab) => tab.getBoundingClientRect().width);
        rowGap.value = style.rowGap === 'normal' ? '0px' : style.rowGap;
        measuringRows.value = false;
        if (rows < 2) return;

        // the smallest per-row count that still fits in the natural number of rows
        for (let perRow = Math.ceil(widths.length / rows); perRow <= widths.length; perRow++) {
            const ends = fillRows(widths, perRow, available, gap);
            if (ends.length + 1 > rows) continue;
            breaks.value = ends;
            await nextTick();
            // safety net: rounding made a row overflow, so fall back to natural wrapping
            if (new Set(tabs.map((tab) => Math.round(tab.offsetTop))).size > rows) breaks.value = [];
            return;
        }
    }

    // fade mask on the edges that have more tabs behind them
    const overflowStyle = computed(() => {
        const { start, end } = overflow.value;
        if (!start && !end) return undefined;
        const side = props.vertical ? 'to bottom' : 'to right';
        const mask = `linear-gradient(${side}, ${start ? 'transparent' : 'black'} 0, black ${start ? FADE_PX : 0}px, black calc(100% - ${end ? FADE_PX : 0}px), ${end ? 'transparent' : 'black'} 100%)`;
        return { maskImage: mask, WebkitMaskImage: mask };
    });

    // scroll arrows over the list's edges (absolute, so the list keeps its size): one per side that hides more tabs.
    // Placed from the list's box inside the tab bar (the list scrolls, so they can not live inside it)
    const listBox = ref({ x: 0, y: 0, width: 0, height: 0 });
    const arrowStyle = (side: 'start' | 'end') => {
        const { x, y, width, height } = listBox.value;
        if (props.vertical) return { left: `${x}px`, width: `${width}px`, top: side === 'start' ? `${y}px` : `${y + height}px`, transform: side === 'end' ? 'translateY(-100%)' : undefined };
        return { top: `${y}px`, height: `${height}px`, left: side === 'start' ? `${x}px` : `${x + width}px`, transform: side === 'end' ? 'translateX(-100%)' : undefined };
    };

    // scrolls the list by most of its visible size (step: a small nudge, e.g. while a dragged tab hovers an arrow)
    function scrollList(direction: -1 | 1, step?: number) {
        const el = listRef.value;
        if (!el) return;
        const amount = step ?? Math.round((props.vertical ? el.clientHeight : el.clientWidth) * 0.8);
        el.scrollBy({ [props.vertical ? 'top' : 'left']: direction * amount, behavior: step ? 'auto' : 'smooth' });
    }

    // a vertical wheel scrolls a horizontal list that overflows (no Shift needed); the page scrolls once it is at its end
    function onWheel(event: WheelEvent) {
        const el = listRef.value;
        if (!el || props.vertical || isWrapping.value || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        const canScroll = event.deltaY < 0 ? overflow.value.start : overflow.value.end;
        if (!canScroll) return;
        event.preventDefault();
        el.scrollLeft += event.deltaY;
    }

    // observe the list and every tab: tab sizes animate (e.g. toggling stretch), so the indicator follows each change
    let resizeObserver: ResizeObserver | null = null;

    function observeTabs() {
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(scheduleMeasure);
        if (listRef.value) resizeObserver.observe(listRef.value);
        if (listRef.value?.parentElement) resizeObserver.observe(listRef.value.parentElement);
        for (const el of wrapperEls) if (el) resizeObserver.observe(el);
        scheduleMeasure();
    }

    // Keeps the selected tab visible when the list scrolls (many tabs). Scrolls only the list: scrollIntoView would also
    // scroll the page (and every other scrolling ancestor) whenever a tab is picked.
    function revealActive() {
        const list = listRef.value;
        const tab = wrapperEls[activeIndex.value];
        if (!list || !tab) return;
        const listRect = list.getBoundingClientRect();
        const tabRect = tab.getBoundingClientRect();
        // how far the tab sticks out of the list on one axis (negative: before it, positive: after it, 0: inside)
        const outside = (start: number, end: number, listStart: number, listEnd: number) =>
            start < listStart ? start - listStart : end > listEnd ? Math.min(end - listEnd, start - listStart) : 0;
        const left = outside(tabRect.left, tabRect.right, listRect.left, listRect.right);
        const top = outside(tabRect.top, tabRect.bottom, listRect.top, listRect.bottom);
        if (!left && !top) return;
        list.scrollBy({ left, top, behavior: animate.value ? 'smooth' : 'auto' });
    }

    // stretch on / off: the list jumps between full and fit size (fit-content cannot be transitioned), so its size
    // is animated between the measured px values; the tabs grow / shrink with it
    let stopListResize: (() => void) | null = null;

    // the list's size once the tabs' own transitions have ended (a tab's height animating from h-full would be
    // measured against the not yet sized list): jump them to their end, measure, put them back in the same frame
    function finalSize(el: HTMLElement, prop: 'width' | 'height') {
        const running = el.getAnimations({ subtree: true });
        const times = running.map((animation) => animation.currentTime);
        for (const animation of running) {
            const end = animation.effect?.getComputedTiming().endTime;
            if (typeof end === 'number') animation.currentTime = end;
        }
        const size = el.getBoundingClientRect()[prop];
        running.forEach((animation, i) => { animation.currentTime = times[i] ?? null; });
        return size;
    }
    async function animateListSize() {
        const el = listRef.value;
        stopListResize?.();
        if (!el || !animate.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const prop = props.vertical ? 'height' : 'width';
        const from = el.getBoundingClientRect()[prop];
        await nextTick();
        const to = finalSize(el, prop);
        if (Math.abs(from - to) < 1) return;

        el.style.transition = 'none';
        el.style[prop] = `${from}px`;
        void el.offsetWidth; // apply the start size before the transition
        el.style.transition = `${prop} 300ms ease-out`;
        el.style[prop] = `${to}px`;

        const stop = () => {
            el.removeEventListener('transitionend', onEnd);
            clearTimeout(timer);
            el.style.transition = '';
            el.style[prop] = '';
            stopListResize = null;
            scheduleMeasure();
        };
        const onEnd = (event: TransitionEvent) => { if (event.target === el && event.propertyName === prop) stop(); };
        const timer = setTimeout(stop, 400); // in case transitionend does not fire
        el.addEventListener('transitionend', onEnd);
        stopListResize = stop;
    }

    watch(() => props.stretch, animateListSize);
    watch(activeIndex, () => nextTick(() => { scheduleMeasure(); revealActive(); }));
    watch([() => props.vertical, () => props.slim, () => props.stretch, () => props.variant, () => props.grid, () => props.gridMin], () => nextTick(scheduleMeasure));
    watch(signature, () => nextTick(observeTabs));
    watch([signature, () => props.evenly, () => props.wrap, () => props.grid, () => props.vertical, () => props.slim, () => props.variant, () => props.stretch], () => nextTick(balanceRows));
    onMounted(() => nextTick(() => { observeTabs(); revealActive(); }));
    onBeforeUnmount(() => {
        stopListResize?.();
        resizeObserver?.disconnect();
        if (frame !== null) cancelAnimationFrame(frame);
    });

    // transitionend bubbles from every element; only tab/wrapper size transitions matter
    function onTransitionEnd(event: TransitionEvent) {
        if (event.target !== event.currentTarget && (event.target as HTMLElement).dataset.tabWrapper !== undefined) scheduleMeasure();
    }

    const indicatorStyle = computed(() => {
        const { x, y, width, height } = indicator.value;
        // wrapped rows: the line follows the active tab's row too (underline: its bottom edge, panel: its top edge)
        if ((props.variant === 'underline' || props.variant === 'panel') && isWrapping.value)
            return props.variant === 'underline'
                ? { transform: `translate(${x}px, ${y + height - 2}px)`, width: `${width}px` }
                : { transform: `translate(${x}px, ${y}px)`, width: `${width}px` };
        if (props.variant === 'underline' || props.variant === 'panel')
            return props.vertical
                ? { transform: `translateY(${y}px)`, height: `${height}px` }
                : { transform: `translateX(${x}px)`, width: `${width}px` };
        return { transform: `translate(${x}px, ${y}px)`, width: `${width}px`, height: `${height}px` };
    });

    // colour of the selected tab (its own color, else the color prop); the indicator slides into it
    const activeColor = computed<TabColor>(() => items.value[activeIndex.value]?.color ?? props.color);
    const colors = computed(() => TabColors[activeColor.value] ?? TabColors.primary);
    // text on the segmented pill: light on colours, normal text on the neutral pill
    const onPillText = computed(() => activeColor.value === 'neutral' ? colors.value.text : 'text-UI-text-light dark:text-UI-text-dark');

    // size of a tab button: same total height as inputs and buttons, 48px / 28px slim (segmented subtracts its 2px
    // padding). With stretch the button fills its share: the full height when vertical (the height becomes a minimum),
    // the full width when horizontal.
    const TAB_SIZES = {
        segmented: { height: ['h-10', 'h-5'], minHeight: ['min-h-10', 'min-h-5'], rest: ['px-4 text-sm', 'px-2.5 text-xs'] },
        underline: { height: ['h-12', 'h-7'], minHeight: ['min-h-12', 'min-h-7'], rest: ['px-4 text-sm', 'px-2.5 text-xs'] },
        panel:     { height: ['h-9', 'h-7'],  minHeight: ['min-h-9', 'min-h-7'],  rest: ['px-3 text-xs rounded-none', 'px-2.5 text-xs rounded-none'] },
    } as const;
    const tabSizeClass = computed(() => {
        const size = TAB_SIZES[props.variant] ?? TAB_SIZES.segmented;
        const at = props.slim ? 1 : 0;
        // the minimum height stays on: a tab animating between h-full and its height never dips below it
        if (!props.stretch) return [size.minHeight[at], size.height[at], size.rest[at]];
        return props.vertical ? [size.minHeight[at], 'h-full', size.rest[at]] : [size.minHeight[at], size.height[at], 'w-full', size.rest[at]];
    });

    // ------------------------------------------------------------------ panels

    // ------------------------------------------------------------------ drag & drop (reorder, move between groups)

    type PanelRender = (props: Record<string, unknown>) => VNode[];

    // this bar's panel slot for a tab: its named slot or the default slot
    const panelSlotOf = (tab: TabItem) => (slots[String(tab.value)] ?? slots.default) as PanelRender | undefined;

    const isDraggable = (tab: TabItem) => props.draggable && !isDisabled(tab);
    const dropIndex = ref<number | null>(null);          // insertion position while something is dragged over
    const draggingIndex = ref<number | null>(null);       // tab of this bar being dragged

    function removeAt(index: number) {
        const next = props.tabs.filter((_, i) => i !== index);
        const removed = items.value[index];
        emit('update:tabs', next);
        // the selected tab left: select its neighbour
        if (removed && removed.value === activeValue.value) {
            const neighbour = next[Math.min(index, next.length - 1)];
            if (neighbour !== undefined) emit('update:modelValue', typeof neighbour === 'string' ? neighbour : neighbour.value);
        }
    }

    function onDragStart(event: DragEvent, index: number) {
        const tab = items.value[index];
        if (!tab || !isDraggable(tab)) return;
        draggingIndex.value = index;
        currentDrag = {
            sourceId: prefix.value,
            group: props.group,
            entry: props.tabs[index]!,
            value: tab.value,
            remove: () => removeAt(items.value.findIndex((item) => item.value === tab.value)),
        };
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', String(tab.value));
        }
    }

    // whether the current drag may be dropped here
    function accepts(): boolean {
        if (!props.draggable || !currentDrag) return false;
        if (currentDrag.sourceId === prefix.value) return true;              // reorder
        if (!props.group || currentDrag.group !== props.group) return false; // other bar: same group only
        return !items.value.some((tab) => tab.value === currentDrag!.value); // no duplicate values
    }

    // insertion index from the pointer position (before / after the middle of each tab)
    function insertionIndex(event: DragEvent): number {
        for (let i = 0; i < wrapperEls.length; i++) {
            const el = wrapperEls[i];
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            const middle = props.vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2;
            if ((props.vertical ? event.clientY : event.clientX) < middle) return i;
        }
        return items.value.length;
    }

    function onDragOver(event: DragEvent) {
        if (!accepts()) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
        dropIndex.value = insertionIndex(event);
    }

    function onDragLeave(event: DragEvent) {
        if (!listRef.value?.contains(event.relatedTarget as Node | null)) dropIndex.value = null;
    }

    function onDrop(event: DragEvent) {
        const drag = currentDrag;
        const target = dropIndex.value ?? insertionIndex(event);
        dropIndex.value = null;
        if (!drag || !accepts()) return;
        event.preventDefault();

        if (drag.sourceId === prefix.value) {
            // reorder within this bar
            const from = items.value.findIndex((tab) => tab.value === drag.value);
            if (from === -1 || target === from || target === from + 1) return;
            const next = [...props.tabs];
            const [moved] = next.splice(from, 1);
            next.splice(target > from ? target - 1 : target, 0, moved!);
            emit('update:tabs', next);
        } else {
            // moved in from another bar: insert, select, remove it there; then point its panel content here
            const key = registryKey(props.group, drag.value);
            panelsInTransit.add(key);
            const next = [...props.tabs];
            next.splice(target, 0, drag.entry);
            emit('update:tabs', next);
            emit('update:modelValue', drag.value);
            drag.remove();
            // after the DOM update, so this bar's host element for the tab exists when the owner teleports into it
            nextTick(() => {
                panelRegistry.location.set(key, prefix.value);
                panelsInTransit.delete(key);
            });
        }
        currentDrag = null;
    }

    function onDragEnd() {
        draggingIndex.value = null;
        dropIndex.value = null;
        currentDrag = null;
    }

    // drop line position (between tabs)
    const dropLineStyle = computed(() => {
        const index = dropIndex.value;
        if (index === null) return null;
        const el = wrapperEls[Math.min(index, items.value.length - 1)];
        if (!el) return props.vertical ? { top: '2px' } : { left: '2px' };
        const after = index >= items.value.length;
        return props.vertical
            ? { top: `${(after ? el.offsetTop + el.offsetHeight : el.offsetTop) - 1}px` }
            : { left: `${(after ? el.offsetLeft + el.offsetWidth : el.offsetLeft) - 1}px` };
    });

    // ------------------------------------------------------------------ grouped panels (content keeps its state across bars)

    const grouped = computed(() => !!props.group);
    const keyOf = (value: string | number) => registryKey(props.group, value);

    // host key of the holder's panel (its data-tab-host), where the owner teleports the content
    const hostId = (barId: string, value: string | number) => `${barId}-host-${String(value).replace(/[^\w-]/g, '_')}`;

    // last known tab objects of panels this bar owns (slot props after the tab moved elsewhere)
    const ownedTabs = shallowRef(new Map<string | number, TabItem>());
    let held = new Set<string | number>();

    watch([signature, grouped], () => {
        if (!grouped.value) return;
        const values = new Set(items.value.map((tab) => tab.value));
        const tabs = new Map(ownedTabs.value);

        for (const tab of items.value) {
            const key = keyOf(tab.value);
            // first bar to show a tab (with a panel) owns its content
            if (!panelRegistry.owner.has(key) && panelSlotOf(tab)) panelRegistry.owner.set(key, prefix.value);
            if (!panelRegistry.location.has(key)) panelRegistry.location.set(key, prefix.value);
            if (panelRegistry.owner.get(key) === prefix.value) tabs.set(tab.value, tab);
        }

        // tabs that left this bar without being dropped elsewhere (closed): forget them
        for (const value of held) {
            if (values.has(value)) continue;
            const key = keyOf(value);
            if (panelsInTransit.has(key)) continue;
            if (panelRegistry.location.get(key) === prefix.value) {
                panelRegistry.location.delete(key);
                panelRegistry.owner.delete(key);
            }
        }
        held = values;

        for (const value of [...tabs.keys()]) {
            const key = keyOf(value);
            if (panelsInTransit.has(key)) continue;
            if (panelRegistry.owner.get(key) !== prefix.value || !panelRegistry.location.has(key)) tabs.delete(value);
        }
        ownedTabs.value = tabs;
    }, { immediate: true });

    // content this bar renders (and teleports to wherever each tab lives)
    const ownedPanels = computed(() => {
        if (!grouped.value) return [];
        return [...ownedTabs.value.values()]
            .filter((tab) => panelRegistry.owner.get(keyOf(tab.value)) === prefix.value && panelRegistry.location.has(keyOf(tab.value)))
            .map((tab) => ({ tab, to: `[data-tab-host="${hostId(panelRegistry.location.get(keyOf(tab.value))!, tab.value)}"]` }));
    });

    onBeforeUnmount(() => {
        if (!grouped.value) return;
        for (const [key, owner] of [...panelRegistry.owner]) if (owner === prefix.value) panelRegistry.owner.delete(key);
        for (const [key, location] of [...panelRegistry.location]) if (location === prefix.value) panelRegistry.location.delete(key);
    });

    // ------------------------------------------------------------------ panels

    // a named slot per tab value (#images, #theme, ...), the default slot, or (grouped) panels owned by another bar
    const hasPanels = computed(() => !!slots.default || items.value.some((tab) => !!slots[String(tab.value)])
        || (grouped.value && items.value.some((tab) => panelRegistry.owner.has(keyOf(tab.value)))));

    // keepMounted: panels that were shown once stay mounted
    const visited = ref(new Set<string | number>());
    watch(activeValue, (value) => { if (value !== undefined) visited.value.add(value); }, { immediate: true });
    watch(signature, () => {
        const values = new Set(items.value.map((tab) => tab.value));
        for (const value of visited.value) if (!values.has(value)) visited.value.delete(value);
    });

    const isPanelRendered = (tab: TabItem, index: number) =>
        index === activeIndex.value || (props.keepMounted && visited.value.has(tab.value));
</script>

<template>
    <div class="flex min-w-0" :class="vertical ? 'flex-row gap-3' : 'flex-col gap-2'">

        <!-- TAB BAR: #before, the tab list, #after -->
        <div class="relative flex shrink-0 min-w-0 min-h-0 gap-2" :class="vertical ? 'flex-col' : 'flex-row items-center'">
        <slot name="before"/>


        <!-- TAB LIST (scrolls when the tabs do not fit, with a fade on the edge that hides more tabs; wraps with wrap,
             equal-width columns with grid) -->
        <div ref="listRef" role="tablist" :aria-label="label || undefined" :aria-orientation="vertical ? 'vertical' : 'horizontal'"
            class="relative shrink-0 scrollbar-none"
            :class="[
                vertical ? 'flex flex-col overflow-y-auto' : isGrid ? 'grid' : isWrapping ? 'flex flex-row flex-wrap' : 'flex flex-row overflow-x-auto',
                variant === 'segmented'
                    ? 'gap-1 p-1 rounded-lg bg-UI-bg-dark/5 dark:bg-UI-bg-light/5'
                    : variant === 'panel'
                        ? 'gap-0'
                        : [vertical ? 'border-l-2' : 'border-b-2', 'border-UI-text-dark/10 dark:border-UI-text-light/10'],
                // grid: the columns share the full width
                stretch || isGrid ? (vertical ? 'h-full grow' : 'w-full grow')
                    : fill ? (vertical ? 'grow min-h-0' : 'grow basis-0 min-w-0') // from 0, so it scrolls instead of growing over what is beside it
                    : (vertical ? 'h-fit max-h-full' : 'w-fit max-w-full'),

                // no tabs: keep the size of one tab (28px / 48px tall) and some width, so the bar stays visible
                // and can still receive dragged tabs (vertical: one tab tall, a tab column wide)
                items.length === 0
                    ? (slim ? 'min-h-7' : 'min-h-12') + ' ' + (vertical ? (slim ? 'min-w-24' : 'min-w-32') : (slim ? 'min-w-24' : 'min-w-36'))
                    : '',
            ]"
            :style="[overflowStyle, gridStyle, breaks.length ? { rowGap: '0px' } : {}]"
            @keydown="onKeydown" @transitionend="onTransitionEnd" @scroll.passive="updateOverflow" @wheel="onWheel"
            @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">

            <!-- drop line while dragging a tab over this bar -->
            <span v-if="dropLineStyle" aria-hidden="true" class="absolute z-2 pointer-events-none rounded-full bg-UI-primary-light dark:bg-UI-primary-dark"
                :class="vertical ? 'left-0 right-0 h-0.5' : 'top-0 bottom-0 w-0.5'" :style="dropLineStyle"/>

            <!-- sliding indicator (pill or underline) -->
            <span v-if="indicator.ready" aria-hidden="true"
                class="absolute pointer-events-none ease-out"
                :class="[
                    animate ? 'motion-safe:transition-all motion-safe:duration-300' : '',
                    colors.bg,
                    variant === 'segmented'
                        ? 'top-0 left-0 rounded-md'
                        // panel: an accent line on the active tab's top edge (left edge when vertical), above its background
                        : variant === 'panel'
                            ? ['z-2', vertical ? 'left-0 top-0 w-0.5' : 'top-0 left-0 h-0.5']
                        // inside the edge: the scrolling list would clip anything outside its padding box;
                        // wrapped rows place it from the top (translate to the active row's bottom edge)
                        : (vertical ? 'left-0 top-0 w-0.5' : isWrapping ? 'top-0 left-0 h-0.5' : 'bottom-0 left-0 h-0.5'),
                ]"
                :style="indicatorStyle"/>

            <!-- TAB (+ close button) -->
            <template v-for="(tab, i) in items" :key="tab.value">
            <div :ref="(el) => { wrapperEls[i] = el as HTMLElement | null; }"
                data-tab-wrapper class="relative z-1 flex shrink-0"
                :draggable="isDraggable(tab) ? 'true' : undefined"
                @dragstart="onDragStart($event, i)" @dragend="onDragEnd" @contextmenu="onContextMenu($event, i)"
                :class="[
                    { 'opacity-40' : draggingIndex === i },
                    { 'cursor-grab active:cursor-grabbing' : isDraggable(tab) },
                    { 'grow' : stretch && !measuringRows },
                    { 'min-w-0' : isGrid }, // grid: the tab fills its cell and never widens the column
                    measuringRows ? 'transition-none' : 'transition-300', // evenly measures the final widths
                    stretch && vertical ? 'items-stretch' : 'items-center', // vertical stretch: the button fills the wrapper's height
                    // panel tabs: square, separated by hairlines; the active one takes the panel's background
                    variant === 'panel'
                        ? [vertical ? 'border-b' : 'border-r', 'border-UI-text-dark/10 dark:border-UI-text-light/10',
                            i === activeIndex ? 'bg-UI-bg-light/70 dark:bg-UI-bg-dark/70' : (isDisabled(tab) ? '' : 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5')]
                        : 'rounded-md',
                    // hover background for inactive segmented tabs
                    variant === 'segmented' && i !== activeIndex && !isDisabled(tab) ? 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5' : '',
                ]">

                <button :ref="(el) => { tabEls[i] = el as HTMLButtonElement | null; }" type="button" role="tab"
                    :id="tabId(i)"
                    :aria-selected="i === activeIndex"
                    :aria-controls="hasPanels ? panelId(i) : undefined"
                    :aria-label="ariaLabel(tab)"
                    :tabindex="i === rovingIndex ? 0 : -1"
                    :disabled="isDisabled(tab)"
                    v-tip="tab.tip"
                    class="relative flex gap-1 grow whitespace-nowrap font-semibold transition-300 outline-none rounded-md
                        focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark
                        disabled:opacity-30 disabled:cursor-not-allowed not-disabled:cursor-pointer"
                    :class="[
                        // same total height as inputs and buttons: 48px / 28px slim (segmented subtracts its 4px padding)
                        tabSizeClass,
                        { 'pr-1!' : isClosable(tab) },
                        vertical ? 'items-center justify-start' : 'flex-center', // vertical tabs are left-aligned (also with stretch)
                        i === activeIndex
                            ? (variant === 'segmented' ? onPillText : variant === 'panel' ? '' : colors.text)
                            : ['opacity-70 not-disabled:hover:opacity-100', tab.color ? TabColors[tab.color]?.text : ''],
                    ]"
                    @click="select(i)" @focus="focusIndex = i">

                    <!-- custom tab content -->
                    <slot name="tab" :tab="tab" :active="i === activeIndex">
                        <Icon v-if="tab.icon" :name="tab.icon" :class="[slim ? 'text-base' : 'text-lg', tab.iconClass]"/>
                        {{ displayLabel(tab) }}
                    </slot>
                </button>

                <!-- close (Delete on the focused tab does the same; not in the tab order) -->
                <button v-if="isClosable(tab)" type="button" tabindex="-1"
                    :aria-label="$t('ui.tabs.close', { name: displayLabel(tab) || tab.tip || tab.value })" v-tip="$t('ui.tabs.closeTip')"
                    class="relative flex-center self-center shrink-0 rounded cursor-pointer transition-300 opacity-60 hover:opacity-100"
                    :class="[
                        slim ? 'size-4 mr-1 text-xs' : 'size-5 mr-2 text-sm',
                        i === activeIndex ? (variant === 'segmented' ? onPillText : variant === 'panel' ? '' : colors.text) : '',
                    ]"
                    @click.stop="close(i)">
                    <Icon name="tabler:x"/>
                </button>
            </div>

            <!-- evenly: line break that ends a row (as tall as the row gap, which the list drops meanwhile) -->
            <span v-if="breaks.includes(i)" aria-hidden="true" class="basis-full" :style="{ height: rowGap }"/>
            </template>
        </div>


        <!-- SCROLL ARROWS: over the list's edges (absolute), one per side that hides more tabs; keyboard users move
             with the arrow keys in the list, so they are not in the Tab order -->
        <template v-if="!isWrapping">
            <button v-for="side in (['start', 'end'] as const)" v-show="overflow[side]" :key="side" type="button" tabindex="-1"
                :aria-label="side === 'start' ? $t('ui.tabs.scrollBack') : $t('ui.tabs.scrollForward')"
                v-tip="side === 'start' ? $t('ui.tabs.scrollBack') : $t('ui.tabs.scrollForward')"
                class="absolute z-3 flex-center rounded-md cursor-pointer transition-300 outline-none backdrop-blur-sm
                    bg-UI-bg-light/80 dark:bg-UI-bg-dark/80 opacity-80 hover:opacity-100"
                :class="vertical ? (slim ? 'h-5' : 'h-6') : (slim ? 'w-5' : 'w-6')"
                :style="arrowStyle(side)"
                @click="scrollList(side === 'start' ? -1 : 1)" @dragover="scrollList(side === 'start' ? -1 : 1, 12)">
                <Icon v-if="side === 'start'" :name="vertical ? 'tabler:chevron-up' : 'tabler:chevron-left'" aria-hidden="true" class="text-base"/>
                <Icon v-else :name="vertical ? 'tabler:chevron-down' : 'tabler:chevron-right'" aria-hidden="true" class="text-base"/>
            </button>
        </template>

        <slot name="after"/>
        </div>

        <!-- PANELS (only when panel slots are given); keepMounted keeps visited panels, hidden.
            Grouped bars: the panel is an (always mounted) host; the owning bar teleports the content into it -->
        <template v-if="hasPanels">
            <template v-for="(tab, i) in items" :key="tab.value">
                <div v-if="grouped || isPanelRendered(tab, i)" v-show="i === activeIndex"
                    role="tabpanel" :id="panelId(i)" :aria-labelledby="tabId(i)"
                    :data-tab-host="grouped ? hostId(prefix, tab.value) : undefined"
                    :tabindex="0" class="flex flex-col outline-none min-w-0 min-h-0 grow">
                    <template v-if="!grouped">
                        <slot v-if="$slots[String(tab.value)]" :name="String(tab.value)" :tab="tab"/>
                        <slot v-else :active="activeValue" :tab="tab"/>
                    </template>
                </div>
            </template>
        </template>

        <Teleport v-for="panel in ownedPanels" :key="panel.tab.value" :to="panel.to" defer>
            <slot v-if="$slots[String(panel.tab.value)]" :name="String(panel.tab.value)" :tab="panel.tab"/>
            <slot v-else :active="activeValue" :tab="panel.tab"/>
        </Teleport>
    </div>
</template>
