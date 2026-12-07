import type { Directive } from 'vue';

// v-context-menu="items" or v-context-menu="() => items": right click (or the Menu key / Shift+F10 on the focused
// element) opens the app context menu (useContextMenu) with these items. An empty list keeps the browser's menu.
type Binding = ContextMenuSource | null | undefined;
type El = HTMLElement & { __contextMenu?: { source: Binding; handler: (event: MouseEvent) => void } };

const contextMenuDirective: Directive<El, Binding> = {
    mounted(el, binding) {
        const handler = (event: MouseEvent) => {
            const source = el.__contextMenu?.source;
            if (!source) return;
            const items = visibleContextMenuItems(typeof source === 'function' ? source() : source);
            if (items.length) openContextMenu(event, items);
        };
        el.__contextMenu = { source: binding.value, handler };
        el.addEventListener('contextmenu', handler);
    },
    updated(el, binding) {
        if (el.__contextMenu) el.__contextMenu.source = binding.value;
    },
    beforeUnmount(el) {
        if (el.__contextMenu) el.removeEventListener('contextmenu', el.__contextMenu.handler);
        delete el.__contextMenu;
    },
};

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.directive('context-menu', contextMenuDirective);
});
