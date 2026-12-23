<!-- @version-of ContainersPanels (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { getTabDrag, endTabDrag } from '~/components/buttons/Tabs.vue';
    import type { TabItem } from '~/components/buttons/Tabs.vue';

    // A group of ContainersPanels: a panel-look tab bar (ButtonsTabs: reorder, move to and from other groups) with the
    // group actions, and the body that shows the active panel. While a tab is dragged, the body shows drop zones:
    // the middle merges the tab into this group, an edge splits the group and puts the tab beside it.
    const props = defineProps({
        node:        { type: Object as PropType<PanelsGroupNode>, required: true },
        collapsible: { type: Boolean, default: false, required: false }, // inside a column split: can fold to its header
        overlay:     { type: Boolean, default: false, required: false }, // the maximized copy above the layout (no split zones)
    });

    const ctx = inject(PANELS_CONTEXT)!;
    const { t } = useI18n();

    const isMaximized = computed(() => ctx.maximized.value === props.node.id);
    const collapsed = computed(() => props.collapsible && !!props.node.collapsed);
    const canSplit = computed(() => props.node.tabs.length > 1);

    // the group's tabs for ButtonsTabs
    const tabs = computed<TabItem[]>(() => props.node.tabs.map((id) => {
        const panel = ctx.definitions.value.get(id);
        return { value: id, label: panel?.title ?? id, icon: panel?.icon, iconClass: panel?.iconClass, tip: panel?.tip, closable: !!panel?.closable };
    }));

    // ButtonsTabs reports reorders and tabs moved in / out
    const onTabs = (next: Array<TabItem | string>) =>
        ctx.setTabs(props.node.id, next.map((tab) => String(typeof tab === 'string' ? tab : tab.value)));

    // #region BODY & DROP ZONES

        const body = useTemplateRef<HTMLElement>('body');
        // also when the node changes under the same component (Reset: a new group id where a group already was)
        watch([body, () => props.node.id], ([el, id], [old, oldId]) => {
            if (old) ctx.registerBody(oldId, old, props.overlay, true);
            if (el) ctx.registerBody(id, el, props.overlay);
        });
        onBeforeUnmount(() => { if (body.value) ctx.registerBody(props.node.id, body.value, props.overlay, true); });

        const zone = ref<PanelsDrop | null>(null);

        // the zone under the pointer: an edge band (a quarter of the size) splits, the middle merges.
        // Not offered when nothing would change (the only tab of this group, or its own group's middle).
        function zoneAt(event: DragEvent): PanelsDrop | null {
            const drag = getTabDrag();
            if (!drag || drag.group !== ctx.name || !body.value) return null;
            const value = String(drag.value);
            const own = props.node.tabs.includes(value);
            const rect = body.value.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;
            const dx = Math.min(x, 1 - x), dy = Math.min(y, 1 - y);
            const edge: PanelsDrop = dx < dy ? (x < 0.5 ? 'left' : 'right') : (y < 0.5 ? 'top' : 'bottom');
            if (Math.min(dx, dy) > 0.25) return own ? null : 'center';
            if (own && props.node.tabs.length === 1) return null;
            return edge;
        }

        function onDragOver(event: DragEvent) {
            zone.value = zoneAt(event);
            if (!zone.value) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
        }

        function onDragLeave(event: DragEvent) {
            if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) zone.value = null;
        }

        function onDrop(event: DragEvent) {
            const drop = zoneAt(event);
            const drag = getTabDrag();
            zone.value = null;
            if (!drop || !drag) return;
            event.preventDefault();
            endTabDrag();
            ctx.move(String(drag.value), props.node.id, drop);
        }

        // the zone the highlight shows: it keeps the last one while fading out, so it does not jump or blink
        const shownZone = ref<PanelsDrop>('center');
        watch(zone, (value) => { if (value) shownZone.value = value; });

        watch(ctx.dragging, (dragging) => { if (!dragging) zone.value = null; });

        // the drop zones' layer while a tab is dragged; not over the panel a drag from outside the tab bars started in
        // (a list in the panel takes its own drops), nor in the maximized copy
        const dropLayer = computed(() => {
            if (!ctx.dragging.value || props.overlay) return false;
            const source = getTabDrag()?.source;
            return !(source && body.value?.contains(source));
        });

        // highlight of the zone: the half of the body the new group would take, or all of it
        const ZONE_CLASS: Record<PanelsDrop, string> = {
            center: 'inset-1',
            left: 'inset-y-1 left-1 right-1/2',
            right: 'inset-y-1 right-1 left-1/2',
            top: 'inset-x-1 top-1 bottom-1/2',
            bottom: 'inset-x-1 bottom-1 top-1/2',
        };

    // #endregion

    // #region ACTIONS

        // the active tab into a new group on the right / below (only with more than one tab)
        const splitActive = (drop: 'right' | 'bottom') => {
            if (canSplit.value && props.node.active) ctx.move(props.node.active, props.node.id, drop);
        };

        const toggleMaximized = () => ctx.toggleMaximized(props.node.id);
        const toggleCollapsed = () => { if (props.collapsible) ctx.toggleCollapsed(props.node.id); };

        // #region MENU (right click on a tab, or the "⋯" button for the shown tab)

            // a group's name in "Move to group": its tabs' titles
            const groupLabel = (group: PanelsGroupNode) =>
                group.tabs.map((id) => ctx.definitions.value.get(id)?.title ?? id).join(', ');

            // every panel that can be added to this group: a closed one opens, an open one gets a copy
            const addItems = (): ContextMenuItem[] => ctx.panels.value.map((panel) => ({
                label: ctx.isOpen(panel.id) ? t('ui.panels.copyOf', { name: panel.title }) : panel.title,
                icon: panel.icon, iconClass: panel.iconClass, action: () => ctx.add(panel.id, props.node.id),
            }));

            // the menu of the bar itself (right click beside the tabs)
            function barMenu(event: MouseEvent): void {
                if (!ctx.editable.value || (event.target as HTMLElement).closest('button, [role="tab"]')) return;
                openContextMenu(event, [
                    { type: 'heading', label: t('ui.panels.add') },
                    ...addItems(),
                    { type: 'separator' },
                    { label: isMaximized.value ? t('ui.panels.restoreShort') : t('ui.panels.maximizeShort'),
                        icon: isMaximized.value ? 'tabler:arrows-minimize' : 'tabler:arrows-maximize', action: toggleMaximized },
                    { label: t('ui.panels.reset'), icon: 'tabler:restore', action: ctx.reset },
                ], { label: t('ui.panels.tabs') });
            }

            // the menu of one tab: copy, add, close, split, move to another group, maximize, fold
            function panelMenu(panelId: string): ContextMenuItem[] {
                const index = props.node.tabs.indexOf(panelId);
                const closable = (id: string) => !!ctx.definitions.value.get(id)?.closable;
                const others = props.node.tabs.filter((id) => id !== panelId && closable(id));
                const right = props.node.tabs.filter((id, i) => i > index && closable(id));
                const groups = panelsGroups(ctx.layout.value).filter((group) => group.id !== props.node.id);
                const anyClosable = props.node.tabs.some(closable);

                return [
                    { label: t('ui.panels.duplicate'), icon: 'tabler:copy', hidden: !ctx.editable.value, action: () => ctx.add(panelsBaseId(panelId), props.node.id) },
                    { type: 'submenu', label: t('ui.panels.add'), icon: 'tabler:plus', hidden: !ctx.editable.value, items: addItems() },
                    ...(ctx.editable.value ? [{ type: 'separator' } as const] : []),
                    { label: t('ui.tabs.closeTab'), icon: 'tabler:x', shortcut: 'Delete', hidden: !anyClosable,
                        disabled: !closable(panelId), reason: t('ui.tabs.notClosable'), action: () => ctx.close(panelId) },
                    { label: t('ui.tabs.closeOthers'), hidden: !anyClosable, disabled: !others.length, reason: t('ui.tabs.noOthers'),
                        action: () => others.forEach(ctx.close) },
                    { label: t('ui.tabs.closeRight'), hidden: !anyClosable, disabled: !right.length, reason: t('ui.tabs.noneRight'),
                        action: () => right.forEach(ctx.close) },
                    { type: 'separator' },
                    { label: t('ui.panels.splitRight'), icon: 'tabler:layout-columns', hidden: props.overlay,
                        disabled: !canSplit.value, reason: t('ui.panels.splitNeedsTwo'), action: () => ctx.move(panelId, props.node.id, 'right') },
                    { label: t('ui.panels.splitDown'), icon: 'tabler:layout-rows', hidden: props.overlay,
                        disabled: !canSplit.value, reason: t('ui.panels.splitNeedsTwo'), action: () => ctx.move(panelId, props.node.id, 'bottom') },
                    { type: 'submenu', label: t('ui.panels.moveTo'), icon: 'tabler:arrows-move', hidden: props.overlay,
                        disabled: !groups.length, reason: t('ui.panels.noOtherGroups'),
                        items: groups.map((group) => ({ label: groupLabel(group), action: () => ctx.move(panelId, group.id, 'center') })) },
                    { type: 'separator' },
                    { label: isMaximized.value ? t('ui.panels.restoreShort') : t('ui.panels.maximizeShort'),
                        icon: isMaximized.value ? 'tabler:arrows-minimize' : 'tabler:arrows-maximize', action: toggleMaximized },
                    { label: collapsed.value ? t('ui.panels.expand') : t('ui.panels.collapse'),
                        icon: collapsed.value ? 'tabler:chevron-right' : 'tabler:chevron-down', hidden: !props.collapsible, action: toggleCollapsed },
                ];
            }

            // ButtonsTabs asks for a tab's menu (its own close items are replaced by the panel ones)
            const tabMenu = (tab: TabItem) => panelMenu(String(tab.value));

            const moreButton = useTemplateRef<HTMLElement>('moreButton');
            const moreOpen = computed(() => contextMenu.open && !!moreButton.value && contextMenu.trigger === moreButton.value);

            // the "⋯" button: the shown tab's menu under the button (again: closes it)
            const openMore = () => {
                if (moreButton.value && props.node.active) openContextMenu(moreButton.value, panelMenu(props.node.active), { label: t('ui.panels.more') });
            };

        // #endregion

        // double click on the empty part of the header (not on a tab or a button) maximizes, like VS Code
        const onHeaderDoubleClick = (event: MouseEvent) => {
            if (!(event.target as HTMLElement).closest('button')) toggleMaximized();
        };

    // #endregion
</script>

<template>
    <!-- Ctrl+Space (Blender): maximize / restore the group that has focus -->
    <section class="relative flex flex-col min-w-0 min-h-0 overflow-hidden"
        :data-panels-group="overlay ? undefined : node.id"
        :aria-label="tabs.find((tab) => tab.value === node.active)?.label">

        <!-- HEADER: fold toggle, tabs, actions -->
        <div class="@container relative flex items-stretch shrink-0 min-w-0 bg-UI-bg-dark/5 dark:bg-UI-bg-light/5
            border-b border-UI-text-dark/10 dark:border-UI-text-light/10"
            @dblclick="onHeaderDoubleClick" @contextmenu="barMenu">

            <button v-if="collapsible" type="button" :aria-expanded="!collapsed"
                :aria-label="collapsed ? t('ui.panels.expand') : t('ui.panels.collapse')"
                v-tip="collapsed ? t('ui.panels.expand') : t('ui.panels.collapse')"
                class="flex-center shrink-0 px-1.5 cursor-pointer opacity-60 hover:opacity-100 transition-300 outline-none
                    focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                @click="toggleCollapsed">
                <Icon name="tabler:chevron-down" aria-hidden="true" class="transition-300" :class="[ctx.slim.value ? 'text-sm' : 'text-base', { '-rotate-90' : collapsed }]"/>
            </button>

            <ButtonsTabs variant="panel" :slim="ctx.slim.value" draggable fill :group="ctx.name"
                :name="overlay ? `${ctx.name}-${node.id}-max` : `${ctx.name}-${node.id}`" :label="t('ui.panels.tabs')"
                :tabs="tabs" :model-value="node.active" class="grow min-w-0"
                @update:model-value="(value) => ctx.setActive(node.id, String(value))"
                :menu="tabMenu" @update:tabs="onTabs" @close="(value) => ctx.close(String(value))"/>

            <!-- ACTIONS: the split buttons give way to the tabs in narrow groups -->
            <div class="flex items-center shrink-0 gap-0.5 px-1">
                <button v-if="ctx.editable.value" type="button" aria-haspopup="menu" :aria-label="t('ui.panels.add')" v-tip="t('ui.panels.add')"
                    class="flex-center rounded cursor-pointer transition-300 outline-none opacity-60 hover:opacity-100 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="ctx.slim.value ? 'size-6 text-sm' : 'size-7 text-base'"
                    @click="openContextMenu($event.currentTarget as HTMLElement, addItems(), { label: t('ui.panels.add') })">
                    <Icon name="tabler:plus" aria-hidden="true"/>
                </button>
                <button v-if="canSplit" type="button" :disabled="!canSplit" :aria-label="t('ui.panels.splitRight')"
                    v-tip="canSplit ? t('ui.panels.splitRight') : t('ui.panels.splitNeedsTwo')"
                    class="hidden @[16rem]:flex items-center justify-center rounded transition-300 outline-none opacity-60 enabled:hover:opacity-100 enabled:hover:bg-UI-bg-dark/5 dark:enabled:hover:bg-UI-bg-light/5
                        disabled:opacity-25 disabled:cursor-not-allowed enabled:cursor-pointer
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="ctx.slim.value ? 'size-6 text-sm' : 'size-7 text-base'"
                    @click="splitActive('right')">
                    <Icon name="tabler:layout-columns" aria-hidden="true"/>
                </button>
                <button v-if="canSplit" type="button" :disabled="!canSplit" :aria-label="t('ui.panels.splitDown')"
                    v-tip="canSplit ? t('ui.panels.splitDown') : t('ui.panels.splitNeedsTwo')"
                    class="hidden @[16rem]:flex items-center justify-center rounded transition-300 outline-none opacity-60 enabled:hover:opacity-100 enabled:hover:bg-UI-bg-dark/5 dark:enabled:hover:bg-UI-bg-light/5
                        disabled:opacity-25 disabled:cursor-not-allowed enabled:cursor-pointer
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="ctx.slim.value ? 'size-6 text-sm' : 'size-7 text-base'"
                    @click="splitActive('bottom')">
                    <Icon name="tabler:layout-rows" aria-hidden="true"/>
                </button>
                <button ref="moreButton" type="button" aria-haspopup="menu" :aria-expanded="moreOpen"
                    :aria-label="t('ui.panels.more')" v-tip="moreOpen ? undefined : t('ui.panels.more')"
                    class="flex-center rounded cursor-pointer transition-300 outline-none opacity-60 hover:opacity-100 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="[ctx.slim.value ? 'size-6 text-sm' : 'size-7 text-base', { 'opacity-100 bg-UI-bg-dark/5 dark:bg-UI-bg-light/5' : moreOpen }]"
                    @click="openMore">
                    <Icon name="tabler:dots" aria-hidden="true"/>
                </button>
                <button type="button" :aria-pressed="isMaximized"
                    :aria-label="isMaximized ? t('ui.panels.restore') : t('ui.panels.maximize')"
                    v-tip="isMaximized ? t('ui.panels.restore') : t('ui.panels.maximize')"
                    class="flex-center rounded cursor-pointer transition-300 outline-none opacity-60 hover:opacity-100 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="[ctx.slim.value ? 'size-6 text-sm' : 'size-7 text-base', { 'text-UI-primary-light dark:text-UI-primary-dark opacity-100' : isMaximized }]"
                    @click="toggleMaximized">
                    <Icon :name="isMaximized ? 'tabler:arrows-minimize' : 'tabler:arrows-maximize'" aria-hidden="true"/>
                </button>
            </div>
        </div>

        <!-- BODY: the active panel's content is moved in here (ContainersPanels). It stays rendered when folded (the
            split animates the group down to its header, clipping it) but is inert then -->
        <div class="relative flex flex-col grow min-h-0 min-w-0 bg-UI-bg-light/30 dark:bg-UI-bg-dark/30"
            :inert="collapsed" :aria-hidden="collapsed || undefined">
            <div ref="body" class="flex flex-col grow min-h-0 min-w-0"/>

            <!-- DROP ZONES: a layer above the content while a tab is dragged (inputs underneath must not take the drop) -->
            <div v-if="dropLayer" class="absolute inset-0 z-20"
                @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
                <!-- highlight: fades and slides between zones instead of blinking -->
                <span aria-hidden="true"
                    class="absolute rounded-md pointer-events-none transition-all duration-200 ease-out
                        bg-UI-primary-light/15 dark:bg-UI-primary-dark/15 border-2 border-UI-primary-light/60 dark:border-UI-primary-dark/60"
                    :class="[ZONE_CLASS[shownZone], zone ? 'opacity-100 scale-100' : 'opacity-0 scale-95']"/>
            </div>
        </div>
    </section>
</template>
