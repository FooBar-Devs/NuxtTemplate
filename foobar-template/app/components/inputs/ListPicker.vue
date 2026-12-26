<!-- @version 1.2.2 (InputsListPicker, see utils/componentVersions.ts) -->
<script setup lang="ts" generic="T extends Record<string, unknown>">
    // T: the list item type (questions, groups, slides…); the picker never looks inside an item except for itemKey
    import type { ComponentPublicInstance } from 'vue';
    import { inputBaseProps } from '~/utils/inputs/props';

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value: the list; the picker emits new arrays, and also follows a parent that changes the array in place
        modelValue: { type: Array as PropType<T[]>, default: () => [], required: false },

        // form field props
        name:       { type: String,  default: "",    required: false }, // field name/id (also used for form + validation)

        // items
        newItem:    { type: [Object, Function] as PropType<T | (() => T)>, default: undefined, required: false }, // template copied by Add (or a factory); no Add without it
        itemKey:    { type: String,  default: "id",  required: false }, // unique key of an item; Add and Duplicate put a new id there
        itemLabel:  { type: Function as PropType<(item: T, index: number) => string>, default: null, required: false }, // chip text, default: the position (1, 2, 3…)
        itemWarning: { type: Function as PropType<(item: T, index: number) => string>, default: null, required: false }, // what is wrong with an item ('' = nothing): its chip is orange with a warning badge

        // editing
        min:        { type: Number,  default: 0,     required: false }, // fewest items: Remove is disabled at this count
        max:        { type: Number,  default: -1,    required: false }, // most items: Add / Duplicate are disabled at this count, -1 = no limit
        sortable:   { type: Boolean, default: true,  required: false }, // drag chips (mouse, touch, pen) or Alt + arrows to reorder
        removable:  { type: Boolean, default: true,  required: false }, // shows the Remove button (removes the selected item, Delete key too)
        duplicable: { type: Boolean, default: true,  required: false }, // Duplicate in the chip menu and Ctrl+D (copies the selected item)
        scroll:     { type: Boolean, default: false, required: false }, // chips stay in one row that scrolls sideways (default: they wrap)
        // chip context menu (right click, Menu key, Shift+F10): true = the default actions, false = none,
        // or a function that gets the defaults and returns the items to show
        menu:       {
            type: [Boolean, Function] as PropType<boolean | ((item: T, index: number, defaults: ContextMenuItem[]) => ContextMenuItem[])>,
            default: true,
            required: false,
        },

        // icons
        iconAdd:    { type: String,  default: "tabler:square-plus", required: false }, // Add button icon
        iconRemove: { type: String,  default: "tabler:trash",       required: false }, // Remove button icon
    });

    // index of the selected item (v-model:selected)
    const selected = defineModel<number>('selected', { default: 0 });

    const emit = defineEmits<{
        (e: 'update:modelValue', value: T[]): void;
        (e: 'add', index: number, item: T): void;                   // an item was added (and selected)
        (e: 'duplicate', from: number, index: number, item: T): void; // the item at from was copied to index (and selected)
        (e: 'remove', index: number, item: T): void;                // the item at index was removed
        (e: 'move', from: number, to: number): void;                // an item was dragged, or moved with Alt + arrows / the menu
        (e: 'select', index: number): void;                         // an item was selected by the user
        (e: 'enter', index: number): void;                          // the pointer entered a chip (e.g. to preview the item)
        (e: 'leave', index: number): void;                          // the pointer left a chip
    }>();

    // chip highlight after a change, and the drag start distance (px)
    const FLASH_MS = 700;
    const DRAG_THRESHOLD = 5;
    // a chip dragged this close to the edge of a scrolling row scrolls it, by this much per pointer move (px)
    const DRAG_SCROLL_EDGE = 24;
    const DRAG_SCROLL_STEP = 12;
    // width of the faded edge of a scrolling row (px; the same as in ButtonsTabs)
    const FADE_PX = 32;

    const { t } = useI18n();

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsListPicker'); // given name or a unique fallback

    // Optional form field integration (vee-validate useField): the whole list is the value
    const {
        value: items,  // reactive list
        errorMessage,  // validation error message
        handleBlur,    // blur handler for validation trigger
    } = useField<T[]>(name, undefined, {
        initialValue: [...props.modelValue],
    });

    const list = computed<T[]>(() => items.value ?? []);

    // #region DERIVED

        // ids used to link the label, description and error to the list
        const descriptionId = computed(() => isNonEmptyString(props.description) ? `${name.value}-description` : undefined);
        const errorId = computed(() => errorMessage.value ? `${name.value}-error` : undefined);
        const slots = useSlots();
        const hintId = computed(() => isNonEmptyString(props.hint) || !!slots.below ? `${name.value}-hint` : undefined);
        const describedBy = computed(() => [descriptionId.value, hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

        const locked = computed(() => props.disabled || props.readonly);
        const underMax = computed(() => props.max < 0 || list.value.length < props.max);
        const canAdd = computed(() => !locked.value && props.newItem !== undefined && props.newItem !== null && underMax.value);
        const canDuplicate = computed(() => !locked.value && props.duplicable && underMax.value && list.value.length > 0);
        const canRemove = computed(() => !locked.value && list.value.length > Math.max(props.min, 0));
        const canSort = computed(() => !locked.value && props.sortable && list.value.length > 1);

        // chip texts, built once per change (itemLabel may read item fields, which the computed then tracks)
        const labels = computed(() => list.value.map((item, index) => props.itemLabel ? props.itemLabel(item, index) : String(index + 1)));

        // warnings, as the labels ('' = none)
        const warnings = computed(() => list.value.map((item, index) => props.itemWarning?.(item, index) ?? ''));

        // generated keys for items without their own (kept per object, so a moved item keeps its chip)
        const autoKeys = new WeakMap<object, string>();

        // Stable v-for key of an item
        const keyOf = (item: T): string | number => {
            const key = item?.[props.itemKey];
            if (typeof key === 'string' || typeof key === 'number') return key;
            let generated = autoKeys.get(item);
            if (!generated) autoKeys.set(item, generated = uid());
            return generated;
        };

        // chip size, shared by the chips and the dragged copy
        const chipSize = computed(() => props.slim ? 'h-7 min-w-7 text-xs' : 'h-12 min-w-12 text-lg');

        // Chip colours: selected vs normal; a warning turns its chip orange, an error tints every chip
        const chipLook = (isSelected: boolean, warning = false) => warning && !errorMessage.value
            ? (isSelected ? 'bg-UI-warning-light dark:bg-UI-warning-dark text-UI-text-light dark:text-UI-text-dark'
                : 'bg-UI-warning-light/35 dark:bg-UI-warning-dark/35 text-UI-text-dark dark:text-UI-text-light')
            : isSelected
            ? (errorMessage.value ? 'bg-UI-error-light dark:bg-UI-error-dark text-UI-text-light dark:text-UI-text-dark'
                : 'bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark')
            : (errorMessage.value ? 'bg-UI-error-light/15 dark:bg-UI-error-dark/15 text-UI-error-light dark:text-UI-error-dark'
                : 'bg-UI-bg-dark/15 dark:bg-UI-bg-light/15 text-UI-text-dark dark:text-UI-text-light');

    // #endregion

    // #region ELEMENTS

        const listbox = ref<ComponentPublicInstance | null>(null); // the TransitionGroup (role="listbox")
        const scroller = ref<HTMLElement | null>(null);             // scrolls the chip area sideways (scroll only)
        const area = ref<HTMLElement | null>(null);                 // wrapper of the chips (drop line, delegated events)

        // Chip element at an index (leaving chips of a transition are skipped)
        const chipAt = (index: number) =>
            (listbox.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>(`[data-index="${index}"]:not(.list-picker-leave-active)`) ?? null;

        // Index of the chip an event happened on, or null
        const indexOf = (event: Event): number | null => {
            const chip = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-index]');
            if (!chip || chip.classList.contains('list-picker-leave-active')) return null;
            return Number(chip.dataset.index);
        };

        // Focuses the chip at an index after the DOM has updated
        const focusChip = (index: number) => nextTick(() => chipAt(index)?.focus());

    // #endregion

    // #region FEEDBACK: highlight and screen-reader announcements

        const flashKey = ref<string | number | null>(null);
        let flashTimer: ReturnType<typeof setTimeout> | undefined;

        // Briefly highlights the chip of an item (what was added, moved or duplicated)
        const flash = (item: T) => {
            if (flashTimer) clearTimeout(flashTimer);
            flashKey.value = keyOf(item);
            flashTimer = setTimeout(() => flashKey.value = null, FLASH_MS);
        };

        const announcement = ref('');

        // Announces a change in the live region (cleared first, so the same text is read again)
        const announce = (message: string) => {
            announcement.value = '';
            nextTick(() => announcement.value = message);
        };

    // #endregion

    // #region ACTIONS

        // Central update function (syncs local + parent state, setting the field value also validates)
        const update = (value: T[]) => {
            items.value = value;
            emit('update:modelValue', value);
        };

        // Selects an item (and moves focus to its chip when asked)
        const select = (index: number, focus = false) => {
            if (index < 0 || index >= list.value.length) return;
            selected.value = index;
            emit('select', index);
            if (focus) focusChip(index);
        };

        // Whether an item has a usable key of its own
        const hasKey = (item: T) => typeof item[props.itemKey] === 'string' || typeof item[props.itemKey] === 'number';

        // Inserts an item at an index (with a new key when asked or missing) and selects it
        const insert = (item: T, index: number, newKey: boolean) => {
            if (newKey || !hasKey(item)) (item as Record<string, unknown>)[props.itemKey] = uid();
            const next = [...list.value];
            next.splice(index, 0, item);
            update(next);
            selected.value = index;
            flash(item);
            return item;
        };

        // Adds a copy of newItem at the end and selects it
        const add = () => {
            if (!canAdd.value) return;
            const source = props.newItem as T | (() => T);
            const item = typeof source === 'function' ? source() : cloneDeep(source);
            const index = list.value.length;
            insert(item, index, false); // a key set by a factory is kept
            emit('add', index, item);
            announce(t('ui.listPicker.announce.added', { n: index + 1 }));
        };

        // Copies the selected item right after it and selects the copy
        const duplicateSelected = () => {
            if (!canDuplicate.value) return;
            const from = Math.min(selected.value, list.value.length - 1);
            const item = insert(cloneDeep(list.value[from]!), from + 1, true); // the copy needs its own key
            emit('duplicate', from, from + 1, item);
            announce(t('ui.listPicker.announce.duplicated', { n: from + 1, to: from + 2 }));
        };

        // Removes the selected item and selects its neighbour
        const removeSelected = () => {
            if (!canRemove.value) return;
            const index = Math.min(selected.value, list.value.length - 1);
            const item = list.value[index]!;
            const next = list.value.filter((_, i) => i !== index);
            update(next);
            selected.value = Math.max(0, Math.min(index, next.length - 1));
            emit('remove', index, item);
            announce(t('ui.listPicker.announce.removed', { n: index + 1 }));
            if (next.length) focusChip(selected.value);
        };

        // Moves an item to a new position; the selection follows the selected item
        const move = (from: number, to: number) => {
            const last = list.value.length - 1;
            if (!canSort.value || from === to || from < 0 || to < 0 || from > last || to > last) return;
            const next = [...list.value];
            const [item] = next.splice(from, 1);
            next.splice(to, 0, item!);
            const current = selected.value;
            update(next);
            if (current === from) selected.value = to;
            else if (from < current && to >= current) selected.value = current - 1;
            else if (from > current && to <= current) selected.value = current + 1;
            flash(item!);
            emit('move', from, to);
            announce(t('ui.listPicker.announce.moved', { from: from + 1, to: to + 1 }));
        };

    // #endregion

    // #region CONTEXT MENU

        // Why an action is unavailable (tooltip of a disabled menu item)
        const lockedReason = computed(() => props.disabled ? t('ui.listPicker.reason.disabled') : t('ui.listPicker.reason.readonly'));

        // Default chip menu: duplicate / add, move, remove
        const menuItems = (index: number): ContextMenuItem[] => {
            const last = list.value.length - 1;
            const sortReason = locked.value ? lockedReason.value : t('ui.listPicker.reason.noSort');
            const maxReason = locked.value ? lockedReason.value : t('ui.listPicker.reason.atMax', { max: props.max }, props.max);
            return [
                { label: t('ui.listPicker.duplicate'), icon: 'tabler:copy', shortcut: 'Ctrl+D', hidden: !props.duplicable,
                    disabled: !canDuplicate.value, reason: maxReason, action: duplicateSelected },
                { label: t('ui.listPicker.add'), icon: props.iconAdd, shortcut: 'Insert', hidden: props.newItem === undefined || props.newItem === null,
                    disabled: !canAdd.value, reason: maxReason, action: add },
                { type: 'separator', hidden: !props.sortable },
                { label: t('ui.listPicker.moveLeft'), icon: 'tabler:arrow-left', shortcut: 'Alt+⇐', hidden: !props.sortable,
                    disabled: !canSort.value || index === 0, reason: canSort.value ? t('ui.listPicker.reason.first') : sortReason,
                    action: () => move(index, index - 1) },
                { label: t('ui.listPicker.moveRight'), icon: 'tabler:arrow-right', shortcut: 'Alt+⇒', hidden: !props.sortable,
                    disabled: !canSort.value || index === last, reason: canSort.value ? t('ui.listPicker.reason.last') : sortReason,
                    action: () => move(index, index + 1) },
                { label: t('ui.listPicker.moveStart'), icon: 'tabler:arrow-bar-to-left', shortcut: 'Alt+Home', hidden: !props.sortable,
                    disabled: !canSort.value || index === 0, reason: canSort.value ? t('ui.listPicker.reason.first') : sortReason,
                    action: () => move(index, 0) },
                { label: t('ui.listPicker.moveEnd'), icon: 'tabler:arrow-bar-to-right', shortcut: 'Alt+End', hidden: !props.sortable,
                    disabled: !canSort.value || index === last, reason: canSort.value ? t('ui.listPicker.reason.last') : sortReason,
                    action: () => move(index, last) },
                { type: 'separator', hidden: !props.removable },
                { label: t('ui.listPicker.remove'), icon: props.iconRemove, shortcut: 'Delete', color: 'error', hidden: !props.removable,
                    disabled: !canRemove.value,
                    reason: locked.value ? lockedReason.value : t('ui.listPicker.reason.atMin', { min: props.min }, props.min),
                    action: removeSelected },
            ];
        };

        // Opens the chip menu (at the pointer, or under the chip for the Menu key / Shift+F10)
        const handleContextMenu = (event: MouseEvent) => {
            const index = indexOf(event);
            if (index === null || props.menu === false || props.disabled) return;
            event.preventDefault();
            select(index);
            const defaults = menuItems(index);
            const items = typeof props.menu === 'function' ? props.menu(list.value[index]!, index, defaults) : defaults;
            const chip = chipAt(index);
            const fromKeyboard = event.clientX === 0 && event.clientY === 0;
            openContextMenu(fromKeyboard && chip ? chip : event, items, { label: t('ui.listPicker.menu', { n: index + 1 }) });
        };

    // #endregion

    // #region KEYBOARD AND POINTER (delegated to the chip area)

        // Keyboard: arrows / Home / End select, Alt + them move, Delete removes, Insert / + adds, Ctrl+D duplicates
        const handleKeydown = (event: KeyboardEvent) => {
            const index = indexOf(event);
            if (index === null || props.disabled) return;
            const last = list.value.length - 1;
            const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
            const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
            const edge = event.key === 'Home' || event.key === 'End';

            if ((back || forward || edge) && event.altKey) {
                event.preventDefault();
                const to = edge ? (event.key === 'Home' ? 0 : last) : (back ? index - 1 : index + 1);
                if (to < 0 || to > last || to === index) return;
                move(index, to);
                focusChip(to);
            } else if (back || forward) {
                event.preventDefault();
                select(back ? (index > 0 ? index - 1 : last) : (index < last ? index + 1 : 0), true);
            } else if (edge) {
                event.preventDefault();
                select(event.key === 'Home' ? 0 : last, true);
            } else if (event.key === 'Delete' && props.removable) {
                event.preventDefault();
                removeSelected();
            } else if ((event.key === 'Insert' || event.key === '+') && canAdd.value) {
                event.preventDefault();
                add();
                focusChip(selected.value);
            } else if ((event.ctrlKey || event.metaKey) && (event.key ?? '').toLowerCase() === 'd' && props.duplicable) {
                event.preventDefault(); // also stops the browser's bookmark shortcut
                duplicateSelected();
                focusChip(selected.value);
            }
        };

        // a drag also ends in a click on the chip; that click must not select it again
        let suppressClick = false;

        // Selects the clicked chip
        const handleClick = (event: MouseEvent) => {
            if (suppressClick) return void (suppressClick = false);
            const index = indexOf(event);
            if (index !== null && !props.disabled) select(index);
        };

        // Validates once focus leaves the whole list (moving between chips is not leaving)
        const handleFocusOut = (event: FocusEvent) => {
            const next = event.relatedTarget as Node | null;
            if (!next || !area.value?.contains(next)) handleBlur();
        };

        // hovered chip, for the enter / leave events
        let hovered: number | null = null;

        // Emits enter / leave when the pointer moves to another chip
        const handlePointerOver = (event: PointerEvent) => {
            const index = indexOf(event);
            if (index === hovered) return;
            if (hovered !== null) emit('leave', hovered);
            hovered = index;
            if (index !== null) emit('enter', index);
        };
        // Emits leave when the pointer leaves the chip area
        const handlePointerLeave = () => {
            if (hovered !== null) emit('leave', hovered);
            hovered = null;
        };

    // #endregion

    // #region DRAG TO REORDER (pointer events: mouse, touch and pen)

        type Rect = { left: number; top: number; right: number; bottom: number };

        const drag = ref<{ from: number; dx: number; dy: number; before: number; box: Rect } | null>(null); // active drag (box: where the chip was)
        let pending: { index: number; pointerId: number; startX: number; startY: number } | null = null;
        let rects: Rect[] = []; // chip boxes when the drag started, relative to the chip area

        let startScroll = 0;    // scroll position when the drag started (scroll only)

        // Scrolls the row while a chip is dragged near one of its edges (scroll only)
        const scrollWhileDragging = (x: number) => {
            if (!props.scroll || !scroller.value) return;
            const box = scroller.value.getBoundingClientRect();
            if (x < box.left + DRAG_SCROLL_EDGE) scroller.value.scrollLeft -= DRAG_SCROLL_STEP;
            else if (x > box.right - DRAG_SCROLL_EDGE) scroller.value.scrollLeft += DRAG_SCROLL_STEP;
        };

        // gap between chips in px (gap-1.5 / gap-2)
        const gapPx = computed(() => props.slim ? 6 : 8);

        // Finds where a dragged chip would be inserted: before which index, and where to draw the drop line
        const dropTarget = (x: number, y: number): { before: number; line: { left: number; top: number; height: number } } => {
            // rows of chips (wrapping), the one under the pointer or the closest one
            const rows = new Map<number, number[]>();
            rects.forEach((rect, index) => {
                const row = [...rows.keys()].find((top) => Math.abs(top - rect.top) < (rect.bottom - rect.top) / 2);
                rows.set(row ?? rect.top, [...(rows.get(row ?? rect.top) ?? []), index]);
            });
            const rowIndexes = [...rows.values()].reduce((best, row) => {
                const distance = (r: number[]) => {
                    const box = rects[r[0]!]!;
                    return y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0;
                };
                return distance(row) < distance(best) ? row : best;
            });
            // first chip in that row whose centre is right of the pointer, else after the row's last chip
            const hit = rowIndexes.find((index) => x < (rects[index]!.left + rects[index]!.right) / 2);
            const lastInRow = rowIndexes[rowIndexes.length - 1]!;
            const box = rects[hit ?? lastInRow]!;
            return {
                before: hit ?? lastInRow + 1,
                line: { left: (hit === undefined ? box.right + gapPx.value / 2 : box.left - gapPx.value / 2) - 1, top: box.top, height: box.bottom - box.top },
            };
        };

        const dropLine = ref<{ left: number; top: number; height: number } | null>(null);

        // Starts tracking a press on a chip (the drag itself starts after a few px of movement)
        const handlePointerDown = (event: PointerEvent) => {
            const index = indexOf(event);
            if (index === null || event.button !== 0 || !canSort.value) return;
            pending = { index, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
            window.addEventListener('pointercancel', cancelDrag);
        };

        // Starts the drag past the threshold, then moves the chip and the drop line with the pointer
        const handlePointerMove = (event: PointerEvent) => {
            if (!pending || event.pointerId !== pending.pointerId || !area.value) return;
            const dx = event.clientX - pending.startX;
            const dy = event.clientY - pending.startY;

            if (!drag.value) {
                if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                const origin = area.value.getBoundingClientRect();
                rects = list.value.map((_, index) => {
                    const box = chipAt(index)?.getBoundingClientRect();
                    return box
                        ? { left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left, bottom: box.bottom - origin.top }
                        : { left: 0, top: 0, right: 0, bottom: 0 };
                });
                drag.value = { from: pending.index, dx: 0, dy: 0, before: pending.index, box: rects[pending.index]! };
                startScroll = scroller.value?.scrollLeft ?? 0;
                select(pending.index);
                window.addEventListener('keydown', handleDragKey);
            }

            scrollWhileDragging(event.clientX);
            const origin = area.value.getBoundingClientRect();
            const target = dropTarget(event.clientX - origin.left, event.clientY - origin.top);
            // the chip's place is relative to the area, which moves when the row scrolls
            const scrolled = (scroller.value?.scrollLeft ?? 0) - startScroll;
            drag.value = { ...drag.value!, dx: dx + scrolled, dy, before: target.before };
            // dropping right before or after itself changes nothing: no line
            dropLine.value = target.before === drag.value.from || target.before === drag.value.from + 1 ? null : target.line;
        };

        // Drops the chip where the line is
        const handlePointerUp = (event: PointerEvent) => {
            if (pending && event.pointerId !== pending.pointerId) return;
            const current = drag.value;
            stopDrag();
            if (!current) return;
            suppressClick = true;
            setTimeout(() => suppressClick = false); // in case the browser sends no click
            const to = current.before > current.from ? current.before - 1 : current.before;
            move(current.from, to);
            focusChip(selected.value);
        };

        // Escape cancels a drag
        const handleDragKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            cancelDrag();
        };

        // Cancels a drag: the chip goes back to its place
        const cancelDrag = () => {
            if (drag.value) {
                suppressClick = true;
                setTimeout(() => suppressClick = false);
            }
            stopDrag();
        };

        // Clears the drag state and its listeners
        const stopDrag = () => {
            pending = null;
            drag.value = null;
            dropLine.value = null;
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            window.removeEventListener('pointercancel', cancelDrag);
            window.removeEventListener('keydown', handleDragKey);
        };

    // #endregion

    // #region SYNC

        // Keep internal value in sync if the parent replaces the list or changes it in place (push, splice…)
        watch(() => props.modelValue, (newValue) => {
            const value = newValue ?? [];
            const current = list.value;
            const same = value.length === current.length && value.every((item, index) => item === current[index]);
            if (!same) items.value = [...value];
        }, { deep: 1 });

        // keep the selection inside the list (also a selected index passed in out of range)
        watch([() => list.value.length, selected], ([length]) => {
            const clamped = Math.max(0, Math.min(selected.value, length - 1));
            if (clamped !== selected.value) selected.value = clamped;
        }, { immediate: true });

        // chips hidden before / after the visible part of a scrolling row: that edge fades out and gets an arrow
        const overflow = ref({ start: false, end: false });

        // Reads the scroll position of the row (1px tolerance for fractional sizes)
        const updateOverflow = () => {
            const row = scroller.value;
            const next = props.scroll && row
                ? { start: row.scrollLeft > 1, end: row.scrollLeft + row.clientWidth < row.scrollWidth - 1 }
                : { start: false, end: false };
            if (next.start !== overflow.value.start || next.end !== overflow.value.end) overflow.value = next;
        };
        useResizeObserver([scroller, area], updateOverflow);

        const reducedMotion = usePreferredReducedMotion();

        // Scrolls the row by px (smoothly, unless the user asked for less motion)
        const scrollRow = (left: number) => scroller.value?.scrollBy({ left, behavior: reducedMotion.value === 'reduce' ? 'auto' : 'smooth' });

        // Scrolls by most of the visible row (the arrows)
        const scrollPage = (direction: -1 | 1) => scrollRow(direction * Math.round((scroller.value?.clientWidth ?? 0) * 0.8));

        // Scrolls the row so the selected chip is visible and not under a faded edge (only the row, never the page)
        const revealSelected = () => {
            const row = scroller.value;
            const chip = chipAt(selected.value);
            if (!props.scroll || !row || !chip || drag.value) return;
            const rowBox = row.getBoundingClientRect();
            const box = chip.getBoundingClientRect();
            const before = rowBox.left + FADE_PX - box.left;
            const after = box.right - (rowBox.right - FADE_PX);
            if (before > 0) scrollRow(-before);
            else if (after > 0) scrollRow(after);
        };
        watch([selected, () => list.value.length], revealSelected, { flush: 'post' });
        onMounted(revealSelected);

        // The mouse wheel scrolls the row sideways while there is room (then the page scrolls as usual)
        const handleWheel = (event: WheelEvent) => {
            const row = scroller.value;
            if (!props.scroll || !row || event.shiftKey || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
            if (!(event.deltaY < 0 ? overflow.value.start : overflow.value.end)) return;
            event.preventDefault();
            row.scrollLeft += event.deltaY;
        };

        onBeforeUnmount(() => {
            stopDrag();
            if (flashTimer) clearTimeout(flashTimer);
        });

    // #endregion

    defineExpose({ update, add, duplicateSelected, removeSelected, move, select, focus: () => chipAt(selected.value)?.focus() });
</script>

<template>
    <InputsHelpersInputWrapper :hint="hint" :input-id="name" :label="label" :description="description" :required="required"
        :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute" :errorPosition="errorPosition" :errorStyle="errorStyle" :slim="slim">

        <!-- LABEL SLOT -->
        <template v-if="$slots.label" #label> <slot name="label"/> </template>
        <template v-if="$slots.description" #description> <slot name="description"/> </template>
        <template v-if="$slots.below" #below> <slot name="below"/> </template>

        <!-- INPUT SLOT -->
        <template #input>
            <div class="flex flex-col" :class="slim ? 'gap-1.5' : 'gap-2'">

                <!-- EXTRA CONTROLS (options that belong to the list, e.g. shuffle checkboxes) -->
                <slot name="before"/>

                <div class="flex items-center transition-300" :class="[slim ? 'gap-1.5' : 'gap-2', { 'flex-wrap' : !scroll }]">

                    <!-- REMOVE / ADD -->
                    <ButtonsButton v-if="removable && !readonly" :slim="slim" outline color="error" class="px-0! aspect-square"
                        :disabled="disabled || !canRemove" :aria-label="t('ui.listPicker.remove')" v-tip="t('ui.listPicker.removeTip')"
                        @click="removeSelected">
                        <Icon :name="iconRemove" aria-hidden="true" :class="slim ? 'text-base' : 'text-2xl'"/>
                    </ButtonsButton>
                    <ButtonsButton v-if="newItem !== undefined && newItem !== null && !readonly" :slim="slim" outline class="px-0! aspect-square"
                        :disabled="disabled || !canAdd" :aria-label="t('ui.listPicker.add')" v-tip="t('ui.listPicker.addTip')"
                        @click="add">
                        <Icon :name="iconAdd" aria-hidden="true" :class="slim ? 'text-base' : 'text-2xl'"/>
                    </ButtonsButton>

                    <!-- CUSTOM BUTTONS next to Add / Remove -->
                    <slot name="after"/>

                    <!-- SCROLLER: one row scrolls sideways, an edge that hides more chips fades (padding: room for the focus ring and warning badges);
                        otherwise no box of its own -->
                    <div :class="scroll ? 'relative min-w-0 flex-1 -m-1 -mt-2' : 'contents'">
                    <div ref="scroller" :class="scroll ? 'list-picker-scroller overflow-x-auto overflow-y-hidden p-1 pt-2 pr-2 scrollbar-none' : 'contents'"
                        :style="scroll ? { '--fade-start': overflow.start ? `${FADE_PX}px` : '0px', '--fade-end': overflow.end ? `${FADE_PX}px` : '0px' } : undefined"
                        @wheel="handleWheel" @scroll.passive="updateOverflow">

                        <!-- CHIP AREA: delegated events for every chip, the drop line and the live region -->
                        <div ref="area" class="relative"
                            :class="{ 'w-max' : scroll, 'opacity-25 cursor-not-allowed' : disabled, 'cursor-grabbing *:cursor-grabbing' : drag }"
                            @click="handleClick" @keydown="handleKeydown" @focusout="handleFocusOut"
                            @contextmenu="handleContextMenu" @pointerdown="handlePointerDown"
                            @pointerover="handlePointerOver" @pointerleave="handlePointerLeave">

                            <!-- CHIPS: one per item; roving tabindex, the selected chip is the tab stop -->
                            <TransitionGroup ref="listbox" tag="div" name="list-picker" role="listbox" :id="name"
                                :aria-label="label || t('ui.listPicker.list')"
                                :aria-describedby="describedBy" :aria-required="required || undefined"
                                :aria-invalid="!!errorMessage || undefined" :aria-disabled="disabled || undefined"
                                :aria-readonly="readonly || undefined" aria-orientation="horizontal"
                                class="flex transition-300" :class="[slim ? 'gap-1.5' : 'gap-2', scroll ? '*:shrink-0' : 'flex-wrap']">
                                <div v-for="(item, index) in list" :key="keyOf(item)"
                                    :data-index="index"
                                    role="option" :aria-selected="selected === index"
                                    :aria-label="t('ui.listPicker.item', { n: index + 1, label: [labels[index], warnings[index]].filter(Boolean).join(', ') })"
                                    :tabindex="disabled ? -1 : (selected === index ? 0 : -1)"
                                    class="relative flex-center px-1.5 rounded-md select-none outline-none transition-300
                                        focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                    :class="[
                                        chipSize,
                                        chipLook(selected === index, !!warnings[index]),

                                        // states
                                        { 'cursor-pointer hover:scale-95' : !disabled && !drag },
                                        { 'cursor-grab touch-none' : canSort && !drag },
                                        { 'opacity-40' : drag?.from === index },
                                        { 'ring-2 ring-offset-1 ring-UI-secondary-light dark:ring-UI-secondary-dark' : flashKey === keyOf(item) && drag?.from !== index },
                                    ]">
                                    <slot name="item" :item="item" :index="index" :selected="selected === index">
                                        <span class="tabular-nums">{{ labels[index] }}</span>
                                    </slot>
                                    <!-- WARNING BADGE: over the chip's corner -->
                                    <span v-if="warnings[index]" aria-hidden="true"
                                        class="absolute -top-2 -right-2 z-1 flex-center p-px rounded-2sm pointer-events-none"
                                        :class="selected === index ? 'bg-UI-warning-light dark:bg-UI-warning-dark' : 'bg-UI-warning-light/25 dark:bg-UI-warning-dark/25'">
                                        <Icon name="tabler:alert-triangle-filled" :class="slim ? 'text-sm' : 'text-base'"/>
                                    </span>
                                </div>
                            </TransitionGroup>

                            <!-- DRAGGED CHIP: a copy that follows the pointer. The real chip stays in place (faded): TransitionGroup
                                measures its children on every update and would overwrite a transform on the chip itself -->
                            <div v-if="drag" aria-hidden="true"
                                class="absolute z-20 flex-center px-1.5 rounded-md select-none pointer-events-none scale-105 shadow-dark dark:shadow-light"
                                :class="[chipSize, chipLook(true, !!warnings[drag.from])]"
                                :style="{ left: `${drag.box.left + drag.dx}px`, top: `${drag.box.top + drag.dy}px`, width: `${drag.box.right - drag.box.left}px` }">
                                <slot name="item" :item="list[drag.from]!" :index="drag.from" :selected="true">
                                    <span class="tabular-nums">{{ labels[drag.from] }}</span>
                                </slot>
                            </div>

                            <!-- DROP LINE: where the dragged chip lands -->
                            <span v-if="dropLine" aria-hidden="true"
                                class="absolute w-0.5 rounded-full pointer-events-none bg-UI-primary-light dark:bg-UI-primary-dark"
                                :style="{ left: `${dropLine.left}px`, top: `${dropLine.top}px`, height: `${dropLine.height}px` }"/>

                            <!-- LIVE REGION: added / removed / moved, for screen readers -->
                            <span class="sr-only" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
                        </div>
                    </div>

                    <!-- SCROLL ARROWS: over the row's edges, one per side that hides more chips; keyboard users move with the
                        arrow keys in the list, so they are not in the Tab order -->
                    <template v-if="scroll">
                        <button v-for="side in (['start', 'end'] as const)" :key="side" type="button" tabindex="-1"
                            :aria-label="side === 'start' ? t('ui.listPicker.scrollBack') : t('ui.listPicker.scrollForward')"
                            v-tip="side === 'start' ? t('ui.listPicker.scrollBack') : t('ui.listPicker.scrollForward')"
                            class="absolute top-2 bottom-1 z-3 flex-center rounded-md cursor-pointer transition-300 outline-none backdrop-blur-sm
                                bg-UI-bg-light/80 dark:bg-UI-bg-dark/80"
                            :class="[
                                slim ? 'w-5' : 'w-6',
                                side === 'start' ? 'left-0' : 'right-0',
                                // fades in and out with the edge; hidden it can not be clicked
                                overflow[side] && !drag ? 'opacity-80 hover:opacity-100' : 'opacity-0 pointer-events-none',
                            ]"
                            :aria-hidden="!overflow[side]" @click="scrollPage(side === 'start' ? -1 : 1)">
                            <Icon :name="side === 'start' ? 'tabler:chevron-left' : 'tabler:chevron-right'" class="text-base" aria-hidden="true"/>
                        </button>
                    </template>
                    </div>
                </div>
            </div>
        </template>

    </InputsHelpersInputWrapper>
</template>

<style>
    /* registered, so the faded edges of a scrolling row can be animated */
    @property --fade-start { syntax: '<length>'; inherits: false; initial-value: 0px; }
    @property --fade-end { syntax: '<length>'; inherits: false; initial-value: 0px; }
</style>

<style scoped>
    /* scrolling row: an edge that hides more chips fades out (0px: no fade), and the fade itself eases in and out */
    .list-picker-scroller {
        mask-image: linear-gradient(to right, transparent 0, black var(--fade-start), black calc(100% - var(--fade-end)), transparent 100%);
        transition: --fade-start 0.3s ease, --fade-end 0.3s ease;
    }
    /* chips slide to their new place when the list is reordered */
    /* all properties: this class replaces the chip's own transition-all while it moves, so a size change (slim ⇔ normal)
       or a colour change must keep animating together with the slide */
    .list-picker-move { transition: all 0.3s ease; }
    .list-picker-enter-active, .list-picker-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
    .list-picker-enter-from, .list-picker-leave-to { opacity: 0; transform: scale(0.6); }
    .list-picker-leave-active { position: absolute; }
    @media (prefers-reduced-motion: reduce) {
        .list-picker-move, .list-picker-enter-active, .list-picker-leave-active, .list-picker-scroller { transition: none; }
    }
</style>
