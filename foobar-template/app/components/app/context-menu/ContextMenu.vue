<!-- @version 1.0.0 (AppContextMenu, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // The app context menu (useContextMenu: openContextMenu, v-context-menu). Closes on a press outside, Escape,
    // Tab, scrolling, resizing and when the window loses focus.

    // a press outside every menu level closes it (the press goes on to what was pressed, focus stays there); a press
    // on the button that opened it is left to the button (it toggles)
    function onPointerDown(event: PointerEvent) {
        const target = event.target as HTMLElement | null;
        if (target?.closest('[data-context-menu]') || (target && contextMenu.trigger?.contains(target))) return;
        closeContextMenu(false);
    }

    // scrolling anything but the menu itself
    function onScroll(event: Event) {
        if (!(event.target instanceof HTMLElement && event.target.closest('[data-context-menu]'))) closeContextMenu(false);
    }

    const onResize = () => closeContextMenu(false);
    const onBlur = () => closeContextMenu(false);

    // listeners only while the menu is open
    watch(() => contextMenu.open, (open) => {
        const method = open ? 'addEventListener' : 'removeEventListener';
        window[method]('pointerdown', onPointerDown as EventListener, true);
        window[method]('scroll', onScroll, true);
        window[method]('resize', onResize);
        window[method]('blur', onBlur);
    });

    // the route changed: the menu belongs to the old page
    const route = useRoute();
    watch(() => route.fullPath, () => closeContextMenu(false));

    onBeforeUnmount(() => {
        window.removeEventListener('pointerdown', onPointerDown as EventListener, true);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('blur', onBlur);
    });
</script>

<template>
    <!-- LAYER: fades out when the menu closes; lets presses through around the menus (no transform here: the menu
         levels are fixed siblings inside it) -->
    <Transition leave-active-class="transition-opacity duration-100 ease-out" leave-to-class="opacity-0">
        <div v-if="contextMenu.open" :key="contextMenu.id" class="fixed inset-0 z-9500 pointer-events-none">
            <AppContextMenuList :items="contextMenu.items" :label="contextMenu.label"
                :point="contextMenu.anchor ? null : { x: contextMenu.x, y: contextMenu.y }" :anchor="contextMenu.anchor"
                :focus-first="contextMenu.keyboard"/>
        </div>
    </Transition>
</template>
