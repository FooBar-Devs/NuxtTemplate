<!-- @version-of AppContextMenu (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // One level of the app context menu (AppContextMenu): a WAI-ARIA menu with actions, checkbox / radio items,
    // separators, headings and submenus. A submenu is the same component, rendered next to this one (not inside:
    // the menu scales in with a transform, which would become the containing block of a fixed child).
    const props = defineProps({
        items:    { type: Array as PropType<ContextMenuItem[]>, required: true },
        level:    { type: Number, default: 0, required: false },                        // 0 = the root menu
        point:    { type: Object as PropType<{ x: number; y: number } | null>, default: null, required: false }, // root: opened at the pointer
        anchor:   { type: Object as PropType<DOMRect | null>, default: null, required: false },                // root: under this element; submenu: beside this item
        focusFirst: { type: Boolean, default: false, required: false },                 // opened from the keyboard
        label:    { type: String, default: '', required: false },                       // accessible name
    });

    const emit = defineEmits<{
        (e: 'back'): void; // ArrowLeft / Escape in a submenu: back to the parent item
    }>();

    // colours of an item by meaning: text, and the highlight while focused
    const COLORS: Record<ContextMenuColor, { text: string; highlight: string }> = {
        primary:   { text: 'text-UI-primary-light dark:text-UI-primary-dark',     highlight: 'bg-UI-primary-light/10 dark:bg-UI-primary-dark/15' },
        secondary: { text: 'text-UI-secondary-light dark:text-UI-secondary-dark', highlight: 'bg-UI-secondary-light/10 dark:bg-UI-secondary-dark/15' },
        confirm:   { text: 'text-UI-confirm-light dark:text-UI-confirm-dark',     highlight: 'bg-UI-confirm-light/10 dark:bg-UI-confirm-dark/15' },
        warning:   { text: 'text-UI-warning-light dark:text-UI-warning-dark',     highlight: 'bg-UI-warning-light/10 dark:bg-UI-warning-dark/15' },
        error:     { text: 'text-UI-error-light dark:text-UI-error-dark',         highlight: 'bg-UI-error-light/10 dark:bg-UI-error-dark/15' },
    };
    const HIGHLIGHT = 'bg-UI-text-dark/10 dark:bg-UI-text-light/10';
    const MARGIN = 8;          // distance kept from the window edges
    const SUBMENU_DELAY = 150; // ms of hovering before a submenu opens / closes

    const menu = useTemplateRef<HTMLElement>('menu');
    const itemEls: (HTMLElement | null)[] = [];

    const entries = computed(() => props.level === 0 ? props.items : visibleContextMenuItems(props.items));
    const focusIndex = ref(-1);
    const openSub = ref<number | null>(null);
    const subAnchor = ref<DOMRect | null>(null);
    const subFocusFirst = ref(false);

    // a column for icons / check marks only when some item uses it (labels stay aligned)
    const hasIndicators = computed(() => entries.value.some((item) =>
        item.type === 'checkbox' || item.type === 'radio' || ('icon' in item && !!item.icon)));

    // #region ITEMS

        type Interactive = Exclude<ContextMenuItem, ContextMenuSeparator | ContextMenuHeading>;
        const isInteractive = (item: ContextMenuItem | undefined): item is Interactive =>
            !!item && item.type !== 'separator' && item.type !== 'heading';
        const isFocusable = (index: number) => {
            const item = entries.value[index];
            return isInteractive(item) && !item.disabled;
        };

        const roleOf = (item: Interactive) =>
            item.type === 'checkbox' ? 'menuitemcheckbox' : item.type === 'radio' ? 'menuitemradio' : 'menuitem';
        const colorOf = (item: Interactive) => (item.type === undefined || item.type === 'action') && item.color ? COLORS[item.color] : null;
        const checkedOf = (item: Interactive) => item.type === 'checkbox' || item.type === 'radio' ? item.checked : undefined;

        // the classes of an item: highlight while focused (or its submenu is open), colour, disabled
        const itemClass = (item: Interactive, index: number) => {
            const color = colorOf(item);
            const highlighted = focusIndex.value === index || openSub.value === index;
            return [
                color?.text ?? '',
                highlighted && !item.disabled ? (color?.highlight ?? HIGHLIGHT) : '',
                item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
            ];
        };

    // #endregion

    // #region POSITION (kept inside the window; flips to the other side when there is no room)

        const position = ref({ left: 0, top: 0 });
        const maxHeight = ref<number | null>(null); // under / above a button with too little room: it scrolls
        const origin = ref('top left');
        const ready = ref(false);

        function place() {
            const el = menu.value;
            if (!el) return;
            const width = el.offsetWidth, height = el.offsetHeight;
            const maxLeft = window.innerWidth - MARGIN - width;
            const maxTop = window.innerHeight - MARGIN - height;
            let left = 0, top = 0, flipX = false, flipY = false;

            if (props.level > 0 && props.anchor) {
                // beside the parent item, its first item level with it (minus the menu's padding)
                left = props.anchor.right - 2;
                top = props.anchor.top - 4;
                if (left > maxLeft) { left = props.anchor.left - width + 2; flipX = true; }
            } else if (props.anchor) {
                // under the element (a button), or above it when there is no room; when it fits on neither side,
                // the side with more room, scrolling (it never covers the button)
                left = props.anchor.left;
                const below = window.innerHeight - MARGIN - (props.anchor.bottom + 4);
                const above = props.anchor.top - 4 - MARGIN;
                flipY = height > below && (height <= above || above > below);
                const room = flipY ? above : below;
                if (height > room) maxHeight.value = room;
                const shown = Math.min(height, room);
                top = flipY ? props.anchor.top - 4 - shown : props.anchor.bottom + 4;
                position.value = { left: Math.max(MARGIN, Math.min(left, maxLeft)), top };
                origin.value = `${flipY ? 'bottom' : 'top'} left`;
                return;
            } else if (props.point) {
                left = props.point.x;
                top = props.point.y;
                if (left > maxLeft) { left = props.point.x - width; flipX = true; }
                if (top > maxTop) { top = props.point.y - height; flipY = true; }
            }

            position.value = {
                left: Math.max(MARGIN, Math.min(left, maxLeft)),
                top: Math.max(MARGIN, Math.min(top, maxTop)),
            };
            origin.value = `${flipY ? 'bottom' : 'top'} ${flipX ? 'right' : 'left'}`;
        }

    // #endregion

    // #region SUBMENU

        let subTimer: ReturnType<typeof setTimeout> | null = null;
        const clearSubTimer = () => { if (subTimer) { clearTimeout(subTimer); subTimer = null; } };

        function openSubmenu(index: number, focusFirst: boolean) {
            clearSubTimer();
            const el = itemEls[index];
            if (!el || entries.value[index]?.type !== 'submenu' || !isFocusable(index)) return;
            subAnchor.value = el.getBoundingClientRect();
            subFocusFirst.value = focusFirst;
            if (openSub.value === index && focusFirst) { openSub.value = null; nextTick(() => { openSub.value = index; }); return; }
            openSub.value = index;
        }

        function closeSubmenu() {
            clearSubTimer();
            openSub.value = null;
        }

        // back from the submenu (ArrowLeft / Escape): its parent item gets the focus again
        function onSubBack() {
            const index = openSub.value;
            closeSubmenu();
            if (index !== null) focusItem(index);
        }

    // #endregion

    // #region FOCUS & KEYBOARD

        function focusItem(index: number) {
            focusIndex.value = index;
            itemEls[index]?.focus({ preventScroll: false });
        }

        // the next focusable item from index in a direction (wraps around)
        function step(from: number, direction: 1 | -1) {
            const count = entries.value.length;
            for (let n = 1; n <= count; n++) {
                const index = (from + direction * n + count * 2) % count;
                if (isFocusable(index)) return index;
            }
            return -1;
        }

        // typing a letter jumps to the next item that starts with it
        function typeahead(key: string) {
            const count = entries.value.length;
            for (let n = 1; n <= count; n++) {
                const index = (focusIndex.value + n + count) % count;
                const item = entries.value[index];
                if (isFocusable(index) && isInteractive(item) && item.label.toLowerCase().startsWith(key)) return focusItem(index);
            }
        }

        function onKeydown(event: KeyboardEvent) {
            // only keys of this level (a submenu is a sibling, but be safe)
            if (event.target !== menu.value && !itemEls.includes(event.target as HTMLElement)) return;
            const current = focusIndex.value;
            const handled = () => { event.preventDefault(); event.stopPropagation(); };

            switch (event.key) {
                case 'ArrowDown': handled(); focusItem(step(current, 1)); return;
                case 'ArrowUp':   handled(); focusItem(step(current === -1 ? 0 : current, -1)); return;
                case 'Home':      handled(); focusItem(step(-1, 1)); return;
                case 'End':       handled(); focusItem(step(0, -1)); return;
                case 'Enter':
                case ' ':         handled(); if (current !== -1) activate(current, true); return;
                case 'ArrowRight':
                    if (current !== -1 && entries.value[current]?.type === 'submenu') { handled(); openSubmenu(current, true); }
                    return;
                case 'ArrowLeft':
                    if (props.level > 0) { handled(); emit('back'); }
                    return;
                case 'Escape':
                    handled();
                    if (props.level > 0) emit('back');
                    else closeContextMenu(true);
                    return;
                case 'Tab':       handled(); closeContextMenu(true); return;
            }
            if (event.key?.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) { handled(); typeahead((event.key ?? '').toLowerCase()); }
        }

    // #endregion

    // #region POINTER

        // hovering an item focuses it; a submenu opens (or another one closes) after a short delay
        function onItemEnter(index: number) {
            if (!isFocusable(index)) { focusIndex.value = -1; menu.value?.focus({ preventScroll: true }); }
            else focusItem(index);
            clearSubTimer();
            if (openSub.value === index) return;
            subTimer = setTimeout(() => {
                if (entries.value[index]?.type === 'submenu' && isFocusable(index)) openSubmenu(index, false);
                else closeSubmenu();
            }, SUBMENU_DELAY);
        }

        // leaving the list (not into its submenu): nothing stays highlighted
        function onMenuLeave() {
            if (openSub.value === null) focusIndex.value = -1;
        }

    // #endregion

    // #region ACTIONS

        // runs an item: a submenu opens; anything else closes the whole menu first (focus goes back), then runs
        function activate(index: number, fromKeyboard = false) {
            const item = entries.value[index];
            if (!isInteractive(item) || item.disabled) return;
            if (item.type === 'submenu') return openSubmenu(index, fromKeyboard);
            closeContextMenu(true);
            if (item.type === 'checkbox') item.action?.(!item.checked);
            else item.action?.();
        }

    // #endregion

    onMounted(() => {
        place();
        // the open animation starts from the placed position
        requestAnimationFrame(() => { ready.value = true; });
        if (props.focusFirst) focusItem(step(-1, 1));
        else if (props.level === 0) menu.value?.focus({ preventScroll: true });
    });

    onBeforeUnmount(clearSubTimer);
</script>

<template>
    <!-- MENU -->
    <div ref="menu" role="menu" tabindex="-1" data-context-menu
        :aria-label="label || undefined" aria-orientation="vertical"
        class="fixed z-1 pointer-events-auto flex flex-col min-w-44 max-w-80 max-h-[calc(100vh-1rem)] p-1 overflow-y-auto overscroll-contain
            rounded-lg text-xs text-UI-text-dark dark:text-UI-text-light
            bg-UI-bg-light dark:bg-UI-bg-dark
            ring-1 ring-UI-text-dark/10 dark:ring-UI-text-light/10 shadow-dark dark:shadow-light
            outline-none transition-[opacity,scale] duration-150 ease-out"
        :class="ready ? 'opacity-100 scale-100' : 'opacity-0 scale-95'"
        :style="{ left: `${position.left}px`, top: `${position.top}px`, transformOrigin: origin, maxHeight: maxHeight ? `${maxHeight}px` : undefined }"
        @keydown="onKeydown" @pointerleave="onMenuLeave" @contextmenu.prevent>

        <template v-for="(item, i) in entries" :key="i">
            <!-- SEPARATOR -->
            <div v-if="item.type === 'separator'" :ref="() => { itemEls[i] = null; }" role="separator"
                class="shrink-0 h-px my-1 mx-1 bg-UI-text-dark/10 dark:bg-UI-text-light/10"/>

            <!-- HEADING -->
            <div v-else-if="item.type === 'heading'" :ref="() => { itemEls[i] = null; }" role="presentation"
                class="shrink-0 px-2 pt-1.5 pb-1 text-2xs font-semibold uppercase tracking-ultrawide opacity-60 whitespace-nowrap">
                {{ item.label }}
            </div>

            <!-- ITEM: action, checkbox, radio or submenu -->
            <div v-else :ref="(el) => { itemEls[i] = el as HTMLElement | null; }"
                :role="roleOf(item)" tabindex="-1"
                :aria-checked="checkedOf(item)"
                :aria-disabled="item.disabled || undefined"
                :aria-haspopup="item.type === 'submenu' ? 'menu' : undefined"
                :aria-expanded="item.type === 'submenu' ? openSub === i : undefined"
                v-tip="item.disabled ? item.reason : undefined"
                class="flex items-center shrink-0 gap-2 h-7 px-2 rounded-md whitespace-nowrap outline-none transition-colors duration-100"
                :class="itemClass(item, i)"
                @pointerenter="onItemEnter(i)" @focus="focusIndex = i" @click="activate(i)">

                <!-- indicator: check mark, radio dot or icon -->
                <span v-if="hasIndicators" aria-hidden="true" class="flex-center shrink-0 size-4">
                    <Icon v-if="item.type === 'checkbox' && item.checked" name="tabler:check" class="text-sm"/>
                    <Icon v-else-if="item.type === 'radio' && item.checked" name="tabler:point-filled" class="text-sm"/>
                    <Icon v-else-if="item.icon" :name="item.icon" class="text-sm" :class="item.iconClass"/>
                </span>

                <span class="grow min-w-0 truncate">{{ item.label }}</span>
                <span v-if="item.shortcut" class="shrink-0 ml-6 opacity-50">{{ item.shortcut }}</span>
                <Icon v-if="item.type === 'submenu'" name="tabler:chevron-right" aria-hidden="true" class="shrink-0 -mr-1 text-sm opacity-60"/>
            </div>
        </template>
    </div>

    <!-- SUBMENU (beside the open item) -->
    <AppContextMenuList v-if="openSub !== null && entries[openSub]?.type === 'submenu'" :key="openSub"
        :items="(entries[openSub] as ContextMenuSubmenu).items" :level="level + 1" :anchor="subAnchor"
        :focus-first="subFocusFirst" :label="(entries[openSub] as ContextMenuSubmenu).label"
        @back="onSubBack"/>
</template>
