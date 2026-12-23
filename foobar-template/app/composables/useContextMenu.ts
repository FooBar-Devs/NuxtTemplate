// Context menu (AppContextMenu in app.vue): one menu for the whole app, opened from code or with v-context-menu.
// Exports are global (auto-imported).
//
//     <div v-context-menu="() => [{ label: 'Copy', icon: 'tabler:copy', shortcut: 'Ctrl+C', action: copy }]">…</div>
//     openContextMenu(event, items);       // right click (contextmenu event): at the pointer
//     openContextMenu(buttonEl, items);    // a "⋯" button: under the button (the same button again closes it)
//
//     items: [
//         { label: 'Rename', icon: 'tabler:pencil', action: rename },
//         { label: 'Delete', color: 'error', disabled: locked, reason: 'Locked themes cannot be deleted', action: remove },
//         { type: 'separator' },
//         { type: 'heading', label: 'View' },
//         { type: 'checkbox', label: 'Slim', checked: slim.value, action: (checked) => slim.value = checked },
//         { type: 'radio', label: 'Grid', checked: view.value === 'grid', action: () => view.value = 'grid' },
//         { type: 'submenu', label: 'Export', icon: 'tabler:download', items: [...] },
//     ]
//
// Shortcuts are only shown (the app binds the keys itself). Items with hidden: true are left out.

// #region TYPES

    export type ContextMenuColor = 'primary' | 'secondary' | 'confirm' | 'warning' | 'error';

    type ContextMenuItemBase = {
        label: string;
        icon?: string;               // Tabler icon in front of the label
        iconClass?: string;          // classes of the icon (e.g. its own colour)
        shortcut?: string;           // shown on the right, e.g. 'Ctrl+C'
        disabled?: boolean;
        reason?: string;             // tooltip of a disabled item: why it cannot be used
        hidden?: boolean;            // left out (handy for conditional items)
    };

    export type ContextMenuAction = ContextMenuItemBase & {
        type?: 'action';
        color?: ContextMenuColor;    // meaning: error for destructive, warning for disruptive…
        action?: () => void;
    };

    export type ContextMenuCheckbox = ContextMenuItemBase & {
        type: 'checkbox';
        checked: boolean;
        action?: (checked: boolean) => void; // receives the new state
    };

    export type ContextMenuRadio = ContextMenuItemBase & {
        type: 'radio';
        checked: boolean;            // radios next to each other form a group; the caller keeps one checked
        action?: () => void;
    };

    export type ContextMenuSubmenu = ContextMenuItemBase & {
        type: 'submenu';
        items: ContextMenuItem[];
    };

    export type ContextMenuSeparator = { type: 'separator'; hidden?: boolean };
    export type ContextMenuHeading = { type: 'heading'; label: string; hidden?: boolean };

    export type ContextMenuItem =
        | ContextMenuAction | ContextMenuCheckbox | ContextMenuRadio | ContextMenuSubmenu
        | ContextMenuSeparator | ContextMenuHeading;

    // items, or a function that builds them when the menu opens (current state, no stale copies)
    export type ContextMenuSource = ContextMenuItem[] | (() => ContextMenuItem[]);

    export type ContextMenuOptions = {
        label?: string;              // accessible name of the menu
    };

// #endregion

// #region STATE

    type ContextMenuState = {
        open: boolean;
        id: number;                  // a new menu each time (resets submenus, focus)
        items: ContextMenuItem[];
        label: string;
        x: number;                   // where it opens (viewport px)
        y: number;
        anchor: DOMRect | null;      // opened from an element: placed under it (or above when there is no room)
        keyboard: boolean;           // opened from the keyboard: the first item gets the focus
        trigger: HTMLElement | null; // the button that opened it (a press on it toggles, it does not close-and-reopen)
        returnFocus: HTMLElement | null;
    };

    export const contextMenu = reactive<ContextMenuState>({
        open: false, id: 0, items: [], label: '', x: 0, y: 0, anchor: null, keyboard: false, trigger: null, returnFocus: null,
    });

    // last input: keyboard or pointer (a menu opened with the Menu key / Shift+F10 focuses its first item)
    let lastInputKeyboard = false;
    if (import.meta.client) {
        window.addEventListener('keydown', () => { lastInputKeyboard = true; }, true);
        window.addEventListener('pointerdown', () => { lastInputKeyboard = false; }, true);
    }

// #endregion

// #region API

    // the items without hidden ones and without separators at the ends or next to each other
    export function visibleContextMenuItems(items: ContextMenuItem[]): ContextMenuItem[] {
        const shown = items.filter((item) => !item.hidden);
        return shown.filter((item, i) => item.type !== 'separator'
            || (i > 0 && i < shown.length - 1 && shown[i - 1]!.type !== 'separator'));
    }

    // Opens the menu: at the pointer (a mouse event), or under an element (a button, or a keyboard contextmenu).
    // Opened again from the same button while open, it closes (a toggle).
    export function openContextMenu(target: MouseEvent | HTMLElement, source: ContextMenuSource, options: ContextMenuOptions = {}) {
        if (target instanceof HTMLElement && contextMenu.open && contextMenu.trigger === target) return closeContextMenu(true);
        const items = visibleContextMenuItems(typeof source === 'function' ? source() : source);
        if (!items.length) return;

        let anchor: DOMRect | null = null;
        let x = 0, y = 0;
        if (target instanceof MouseEvent) {
            target.preventDefault();
            target.stopPropagation();
            const el = target.currentTarget instanceof HTMLElement ? target.currentTarget : null;
            // a contextmenu from the keyboard has no pointer position: use the element
            if (target.clientX === 0 && target.clientY === 0 && el) anchor = el.getBoundingClientRect();
            else { x = target.clientX; y = target.clientY; }
        } else {
            anchor = target.getBoundingClientRect();
        }

        setTooltip();
        Object.assign(contextMenu, {
            open: true,
            id: contextMenu.id + 1,
            items,
            label: options.label ?? '',
            x, y, anchor,
            keyboard: lastInputKeyboard,
            trigger: target instanceof HTMLElement ? target : null,
            returnFocus: contextMenu.open ? contextMenu.returnFocus : (document.activeElement as HTMLElement | null),
        });
    }

    // Closes the menu; restore = focus goes back where it was before it opened
    export function closeContextMenu(restore = true) {
        if (!contextMenu.open) return;
        const back = contextMenu.returnFocus;
        contextMenu.open = false;
        contextMenu.trigger = null;
        contextMenu.returnFocus = null;
        if (restore && back?.isConnected) back.focus({ preventScroll: true });
    }

// #endregion
