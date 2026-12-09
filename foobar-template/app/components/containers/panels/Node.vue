<!-- @version-of ContainersPanels (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // A node of the ContainersPanels layout: a group, or a split of nodes side by side (row) or stacked (column) with a
    // resize handle (sash) between each pair. Recursive.
    const props = defineProps({
        node:            { type: Object as PropType<PanelsNode>, required: true },
        parentDirection: { type: String as PropType<'row' | 'column' | ''>, default: '', required: false }, // direction of the split around this node
    });

    const ctx = inject(PANELS_CONTEXT)!;
    const { t } = useI18n();

    const split = computed(() => props.node.type === 'split' ? props.node : null);
    const isRow = computed(() => split.value?.direction === 'row');

    // a folded group in a column keeps only its header (tab height + its 1px border, in rem so it follows the text
    // size); the unfolded ones share the space by their sizes. Their grow factors are normalised to sum to exactly 1:
    // a sum below 1 would leave space empty, and a large sum (sizes × 1000) makes the fold of the last unfolded group
    // look like a snap, since the free space only starts to change once its grow drops below 1. With a sum of 1 the
    // grow and basis transitions stay proportional, so folding and unfolding always slide.
    const isCollapsed = (child: PanelsNode) => child.type === 'group' && !!child.collapsed && split.value?.direction === 'column';
    const headerSize = computed(() => ctx.slim.value ? 'calc(1.75rem + 1px)' : 'calc(2.25rem + 1px)');
    const unfoldedTotal = computed(() => split.value
        ? split.value.children.reduce((sum, child, index) => isCollapsed(child) ? sum : sum + (split.value!.sizes[index] ?? 1), 0)
        : 0);
    const childStyle = (child: PanelsNode, index: number) => isCollapsed(child)
        ? { flex: `0 0 ${headerSize.value}` }
        : { flex: `${unfoldedTotal.value ? (split.value!.sizes[index] ?? 1) / unfoldedTotal.value : 1} 1 0px` };

    // #region RESIZE (sash between child i and i + 1)

        const childEls: (HTMLElement | null)[] = [];
        const setChildEl = (index: number) => (el: unknown) => { childEls[index] = el as HTMLElement | null; };

        // size of a child along the split, in px
        const sizeOf = (index: number) => {
            const el = childEls[index];
            if (!el) return 0;
            return isRow.value ? el.getBoundingClientRect().width : el.getBoundingClientRect().height;
        };

        // a sash works between two unfolded children
        const canResize = (index: number) => !!split.value
            && !isCollapsed(split.value.children[index]!) && !isCollapsed(split.value.children[index + 1]!);

        // the smallest group size in px: minSize, or (negative) the header's height (tab height + its 1px border, in
        // rem like the fold, so it follows the text size), so a group can be dragged down to just its header
        const minPx = () => {
            if (ctx.minSize.value >= 0) return ctx.minSize.value;
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            return rem * (ctx.slim.value ? 1.75 : 2.25) + 1;
        };

        // new sizes with the sash moved by delta px (both neighbours stay at least the smallest size)
        function sizesAfter(index: number, delta: number, start: { a: number; b: number; units: number }) {
            const sizes = [...split.value!.sizes];
            const total = start.a + start.b;
            const min = Math.min(minPx(), total / 2);
            const a = Math.min(Math.max(start.a + delta, min), total - min);
            sizes[index] = start.units * (a / total);
            sizes[index + 1] = start.units * ((total - a) / total);
            return sizes;
        }

        const activeSash = ref<number | null>(null);
        let frame: number | null = null;

        // pointer drag of a sash; the layout is committed (v-model, storage) when it ends
        function onSashDown(event: PointerEvent, index: number) {
            if (!canResize(index) || event.button !== 0) return;
            event.preventDefault();
            const target = event.currentTarget as HTMLElement;
            try { target.setPointerCapture(event.pointerId); } catch { /* not an active pointer (synthetic event) */ }
            activeSash.value = index;

            const origin = isRow.value ? event.clientX : event.clientY;
            const start = { a: sizeOf(index), b: sizeOf(index + 1), units: (split.value!.sizes[index] ?? 0) + (split.value!.sizes[index + 1] ?? 0) };
            let last = split.value!.sizes;

            const onMove = (move: PointerEvent) => {
                const delta = (isRow.value ? move.clientX : move.clientY) - origin;
                if (frame !== null) cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => {
                    frame = null;
                    last = sizesAfter(index, delta, start);
                    ctx.resize(split.value!.id, last, false);
                });
            };
            const onUp = () => {
                target.removeEventListener('pointermove', onMove);
                target.removeEventListener('pointerup', onUp);
                target.removeEventListener('pointercancel', onUp);
                if (frame !== null) { cancelAnimationFrame(frame); frame = null; }
                activeSash.value = null;
                ctx.resize(split.value!.id, last, true);
            };
            target.addEventListener('pointermove', onMove);
            target.addEventListener('pointerup', onUp);
            target.addEventListener('pointercancel', onUp);
        }

        // keyboard: arrows move the sash by 16 px (Shift: 64 px)
        function onSashKeydown(event: KeyboardEvent, index: number) {
            if (!canResize(index)) return;
            const back = isRow.value ? 'ArrowLeft' : 'ArrowUp';
            const forward = isRow.value ? 'ArrowRight' : 'ArrowDown';
            if (event.key !== back && event.key !== forward) return;
            event.preventDefault();
            const step = (event.shiftKey ? 64 : 16) * (event.key === back ? -1 : 1);
            const start = { a: sizeOf(index), b: sizeOf(index + 1), units: (split.value!.sizes[index] ?? 0) + (split.value!.sizes[index + 1] ?? 0) };
            ctx.resize(split.value!.id, sizesAfter(index, step, start), true);
        }

        // double click: the two neighbours share their space equally
        function onSashDoubleClick(index: number) {
            if (!canResize(index)) return;
            const sizes = [...split.value!.sizes];
            const half = ((sizes[index] ?? 0) + (sizes[index + 1] ?? 0)) / 2;
            sizes[index] = half;
            sizes[index + 1] = half;
            ctx.resize(split.value!.id, sizes, true);
        }

        // share of the first neighbour, for aria-valuenow
        const sashValue = (index: number) => {
            const sizes = split.value!.sizes;
            const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
            return pair ? Math.round(((sizes[index] ?? 0) / pair) * 100) : 50;
        };

        onBeforeUnmount(() => { if (frame !== null) cancelAnimationFrame(frame); });

    // #endregion
</script>

<template>
    <!-- GROUP -->
    <ContainersPanelsGroup v-if="node.type === 'group'" :node="node" :collapsible="parentDirection === 'column'"/>

    <!-- SPLIT: children with a sash between each pair -->
    <div v-else class="flex min-w-0 min-h-0" :class="isRow ? 'flex-row' : 'flex-col'">
        <template v-for="(child, i) in split!.children" :key="child.id">
            <!-- the size animates (folding, keyboard resizing), except while a sash is dragged -->
            <div :ref="setChildEl(i)" class="relative flex min-w-0 min-h-0" :style="childStyle(child, i)"
                :class="activeSash === null ? 'motion-safe:transition-[flex] motion-safe:duration-300 motion-safe:ease-out' : ''">
                <ContainersPanelsNode :node="child" :parent-direction="split!.direction" class="wh-full"/>
            </div>

            <!-- SASH: a hairline with a wider grab area; highlighted on hover, focus and while dragging -->
            <div v-if="i < split!.children.length - 1" role="separator" :tabindex="canResize(i) ? 0 : -1"
                :aria-orientation="isRow ? 'vertical' : 'horizontal'" :aria-label="t('ui.panels.resize')"
                :aria-valuenow="sashValue(i)" aria-valuemin="0" aria-valuemax="100"
                class="group/sash relative z-5 shrink-0 outline-none touch-none
                    bg-UI-text-dark/10 dark:bg-UI-text-light/10"
                :class="[
                    isRow ? 'w-px' : 'h-px',
                    canResize(i) ? (isRow ? 'cursor-col-resize' : 'cursor-row-resize') : 'cursor-default',
                ]"
                @pointerdown="onSashDown($event, i)" @keydown="onSashKeydown($event, i)" @dblclick="onSashDoubleClick(i)">
                <!-- grab area and highlight -->
                <span aria-hidden="true" class="absolute transition-300"
                    :class="[
                        isRow ? 'inset-y-0 -left-1 -right-1' : 'inset-x-0 -top-1 -bottom-1',
                        activeSash === i ? 'bg-UI-primary-light/60 dark:bg-UI-primary-dark/60' : '',
                        canResize(i) ? 'group-hover/sash:bg-UI-primary-light/40 dark:group-hover/sash:bg-UI-primary-dark/40 group-focus-visible/sash:bg-UI-primary-light/60 dark:group-focus-visible/sash:bg-UI-primary-dark/60' : '',
                    ]"/>
            </div>
        </template>
    </div>
</template>
