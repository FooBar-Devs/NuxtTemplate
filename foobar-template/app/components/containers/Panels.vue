<!-- @version 1.0.1 (ContainersPanels, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';
    import { getTabDrag } from '~/components/buttons/Tabs.vue';

    // Dockable panels like VS Code / Blender: groups of tabs that can be reordered, moved between groups, merged,
    // split by dropping a tab on a group's edge, resized, folded and maximized. Never torn out into windows.
    // Each panel's content is the slot named after its id; it is rendered once and moved (not re-created) wherever
    // its tab goes, so it keeps its state (typed text, scroll, components). The layout is a v-model and can persist.

    const props = defineProps({
        // the panels: { id, title, icon?, tip?, closable? }; content = slot #<id>
        panels:     { type: Array as PropType<PanelDefinition[]>, default: () => [], required: false },
        // v-model:layout: the split / group tree (panels utils); undefined = every panel in one group
        layout:     { type: Object as PropType<PanelsNode | null>, default: undefined, required: false },
        // remembers the layout in localStorage under this key (used when no layout is bound)
        storageKey: { type: String,  default: '',    required: false },

        // look & behaviour
        slim:       { type: Boolean, default: false, required: false },        // compact tab headers (28px instead of 36px)
        minSize:    { type: Number,  default: 120,   required: false },        // smallest group width / height in px while resizing; -1 = the header's height
        name:       { type: String,  default: '',    required: false },        // id prefix (generated when empty)
        label:      { type: String,  default: '',    required: false },        // accessible name of the whole panels area
    });

    const emit = defineEmits<{
        (e: 'update:layout', layout: PanelsNode | null): void;
        (e: 'close', panelId: string): void;
    }>();

    const fallbackId = useId();
    const name = computed(() => props.name || `panels-${fallbackId}`);
    const panelIds = computed(() => props.panels.map((panel) => panel.id));
    const definitions = computed(() => new Map(props.panels.map((panel) => [panel.id, panel])));

    const MAX_SUFFIX = '::max'; // body key of a group's maximized copy

    // #region LAYOUT STATE

        // every panel in one group
        const defaultLayout = (): PanelsNode | null => panelIds.value.length ? panelsGroup(panelIds.value) : null;

        // stored layout (storageKey), when it is a valid one
        function readStored(): PanelsNode | null | undefined {
            if (!props.storageKey || !import.meta.client) return undefined;
            try {
                const value = JSON.parse(localStorage.getItem(props.storageKey) ?? 'null');
                return panelsIsLayout(value) ? value : undefined;
            } catch { return undefined; }
        }

        const initial = props.layout !== undefined ? props.layout : (readStored() ?? defaultLayout());
        const root = ref<PanelsNode | null>(panelsSanitize(initial ? JSONIFY(initial) : null, panelIds.value));

        // changes from outside (v-model:layout)
        watch(() => props.layout, (layout) => {
            if (layout === undefined || STRINGIFY(layout) === STRINGIFY(root.value)) return;
            root.value = panelsSanitize(layout ? JSONIFY(layout) : null, panelIds.value);
        }, { deep: true });

        // panels removed from the list leave the layout
        watch(panelIds, (ids) => { root.value = panelsSanitize(root.value, ids); });

        // applies a change; commit = tell the parent and save (resizing commits only when the drag ends)
        function setRoot(next: PanelsNode | null, commit = true) {
            root.value = next;
            if (!commit) return;
            emit('update:layout', next ? JSONIFY(next) : null);
            if (props.storageKey && import.meta.client) localStorage.setItem(props.storageKey, JSON.stringify(next));
        }

        // maximized group (Blender's Ctrl+Space); cleared when that group disappears
        const maximized = ref<string | null>(null);
        const layoutHidden = ref(false); // the layout fades out under a maximized group, and back in as it shrinks
        const maximizedGroup = computed(() => maximized.value ? panelsFindGroup(root.value, maximized.value) : undefined);
        watch(maximizedGroup, (group) => { if (!group) { maximized.value = null; layoutHidden.value = false; } });

    // #endregion

    // #region MAXIMIZE (the group's copy above the layout grows out of the group's place, and shrinks back into it)

        const rootEl = useTemplateRef<HTMLElement>('rootEl');
        const overlayEl = useTemplateRef<HTMLElement>('overlayEl');
        let maxAnimation: Animation | null = null;

        const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // the clip of the copy that shows only the group's place in the layout
        function clipOf(groupId: string): string | null {
            const rootBox = rootEl.value?.getBoundingClientRect();
            const groupBox = rootEl.value?.querySelector(`[data-panels-group="${groupId}"]`)?.getBoundingClientRect();
            if (!rootBox || !groupBox) return null;
            return `inset(${groupBox.top - rootBox.top}px ${rootBox.right - groupBox.right}px ${rootBox.bottom - groupBox.bottom}px ${groupBox.left - rootBox.left}px)`;
        }

        // moves the focus along when it was inside the panels (the selected tab of the shown group)
        function focusTab(container: HTMLElement | null | undefined, hadFocus: boolean) {
            if (hadFocus) container?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
        }

        // Maximizes a group
        async function maximize(groupId: string) {
            maxAnimation?.cancel();
            const from = clipOf(groupId);
            const hadFocus = !!rootEl.value?.contains(document.activeElement);
            maximized.value = groupId;
            layoutHidden.value = true;
            await nextTick();
            focusTab(overlayEl.value, hadFocus);
            if (!from || !overlayEl.value || reducedMotion()) return;
            maxAnimation = overlayEl.value.animate(
                [{ clipPath: from, opacity: 0.6 }, { clipPath: 'inset(0px 0px 0px 0px)', opacity: 1 }],
                { duration: 300, easing: 'ease-out' });
        }

        // Back to the layout
        function restore() {
            const groupId = maximized.value;
            if (!groupId) return;
            maxAnimation?.cancel();
            const to = clipOf(groupId);
            const hadFocus = !!rootEl.value?.contains(document.activeElement);
            layoutHidden.value = false;
            const done = () => {
                maxAnimation = null;
                maximized.value = null;
                nextTick(() => focusTab(rootEl.value?.querySelector<HTMLElement>(`[data-panels-group="${groupId}"]`), hadFocus));
            };
            if (!to || !overlayEl.value || reducedMotion()) return done();
            maxAnimation = overlayEl.value.animate(
                [{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: to }],
                { duration: 250, easing: 'ease-out', fill: 'forwards' });
            maxAnimation.onfinish = done;
        }

        onBeforeUnmount(() => maxAnimation?.cancel());

    // #endregion

    // #region CONTENT HOSTS

        // each panel's content lives in a host element; the host is moved into the body of the group that shows the
        // tab, or parked (hidden) when no rendered group holds it (closed, or another group is maximized)
        const hosts = new Map<string, HTMLElement>();
        const bodies = new Map<string, HTMLElement>();
        const parking = useTemplateRef<HTMLElement>('parking');

        function placeHosts() {
            for (const [id, host] of hosts) {
                const group = panelsGroupOf(root.value, id);
                // the maximized group's content goes into its copy above the layout
                const body = group && (maximized.value === group.id ? bodies.get(`${group.id}${MAX_SUFFIX}`) : bodies.get(group.id));
                const target = body || parking.value;
                if (target && host.parentElement !== target) target.appendChild(host);
            }
        }

        // once per tick, after Vue has rendered the groups
        let placing = false;
        function schedulePlace() {
            if (placing) return;
            placing = true;
            nextTick(() => { placing = false; placeHosts(); });
        }

        function setHost(id: string, el: Element | ComponentPublicInstance | null) {
            if (el instanceof HTMLElement) {
                if (hosts.get(id) === el) return;
                hosts.set(id, el);
                schedulePlace();
            } else if (!definitions.value.has(id)) {
                // the panel was removed: its host may sit in a group body, outside the element Vue removes
                hosts.get(id)?.remove();
                hosts.delete(id);
                hostRefs.delete(id);
            }
        }

        // one stable ref function per panel (an inline one is called again, with null first, on every render)
        const hostRefs = new Map<string, (el: Element | ComponentPublicInstance | null) => void>();
        const hostRef = (id: string) => {
            if (!hostRefs.has(id)) hostRefs.set(id, (el) => setHost(id, el));
            return hostRefs.get(id)!;
        };

        // a group's body appeared or went away; only the element that was registered is removed (a moved group's new
        // body can be registered before the old one unmounts)
        function registerBody(groupId: string, el: HTMLElement, overlay = false, removed = false) {
            const key = overlay ? `${groupId}${MAX_SUFFIX}` : groupId;
            if (!removed) bodies.set(key, el);
            else if (bodies.get(key) === el) bodies.delete(key);
            schedulePlace();
        }

        watch([root, maximized], schedulePlace, { deep: true, flush: 'post' });
        onMounted(schedulePlace);

        // the host is visible while its tab is the shown one of its group (a folded group is clipped and inert, so its
        // content stays while the fold animates)
        const isShown = (id: string) => panelsGroupOf(root.value, id)?.active === id;

        // the tab that labels a panel (ButtonsTabs ids: <name>-tab-<index>; the maximized copy adds -max)
        const labelledBy = (id: string) => {
            const group = panelsGroupOf(root.value, id);
            if (!group) return undefined;
            return `${name.value}-${group.id}${maximized.value === group.id ? '-max' : ''}-tab-${group.tabs.indexOf(id)}`;
        };

    // #endregion

    // #region DRAGGING

        // a tab of these panels is being dragged: group bodies show their drop zones (bubble phase: the tab has set
        // the current drag by then)
        const dragging = ref(false);
        const onDragStart = () => { dragging.value = getTabDrag()?.group === name.value; };
        const onDragEnd = () => { dragging.value = false; };

    // #endregion

    // #region CONTEXT & API

        provide(PANELS_CONTEXT, {
            name: name.value,
            slim: toRef(props, 'slim'),
            minSize: toRef(props, 'minSize'),
            definitions,
            layout: root,
            maximized,
            dragging,
            registerBody,
            setTabs: (groupId, tabs) => setRoot(panelsSetTabs(root.value, groupId, tabs)),
            setActive: (groupId, panelId) => setRoot(panelsSetActive(root.value, groupId, panelId)),
            move: (panelId, groupId, drop, index) => {
                dragging.value = false;
                setRoot(panelsMovePanel(root.value, panelId, groupId, drop, index));
            },
            close: (panelId) => close(panelId),
            resize: (splitId, sizes, commit) => setRoot(panelsSetSizes(root.value, splitId, sizes), commit),
            toggleCollapsed: (groupId) => setRoot(panelsToggleCollapsed(root.value, groupId)),
            toggleMaximized: (groupId) => { if (maximized.value === groupId) restore(); else maximize(groupId); },
        });

        // Opens (or shows) a panel: into the given group, or the first one
        const open = (panelId: string, groupId?: string) => {
            if (!definitions.value.has(panelId)) return;
            setRoot(panelsAddPanel(root.value, panelId, groupId));
        };

        // Closes a panel (removes it from the layout; its content is parked, not destroyed)
        const close = (panelId: string) => {
            setRoot(panelsRemovePanel(root.value, panelId));
            emit('close', panelId);
        };

        // Back to one group with every panel
        const reset = () => {
            maxAnimation?.cancel();
            maximized.value = null;
            layoutHidden.value = false;
            setRoot(defaultLayout());
        };

        // Whether a panel is in the layout
        const isOpen = (panelId: string) => !!panelsGroupOf(root.value, panelId);

        defineExpose({ open, close, reset, isOpen });

    // #endregion
</script>


<template>
    <div ref="rootEl" role="region" :aria-label="label || undefined" class="relative flex min-w-0 min-h-0 wh-full overflow-hidden"
        @dragstart="onDragStart" @dragend.capture="onDragEnd" @drop.capture="onDragEnd">

        <!-- LAYOUT: the whole tree (inert under a maximized group) -->
        <ContainersPanelsNode v-if="root" :node="root" :inert="!!maximizedGroup"
            class="wh-full motion-safe:transition-opacity motion-safe:duration-300 ease-out" :class="{ 'opacity-0' : layoutHidden }"/>

        <!-- MAXIMIZED: a copy of the group above the layout; it grows out of the group's place (clip animation) -->
        <div v-if="maximizedGroup" ref="overlayEl" class="absolute inset-0 z-30 flex">
            <ContainersPanelsGroup :key="maximizedGroup.id" :node="maximizedGroup" overlay class="wh-full"/>
        </div>

        <!-- EMPTY: every panel closed -->
        <div v-if="!root" class="flex-center-full p-4 text-xs opacity-60 text-center">
            <slot name="empty">{{ $t('ui.panels.empty') }}</slot>
        </div>

        <!-- CONTENT: one host per panel, rendered once; placeHosts() moves each into the body of its group -->
        <div class="hidden" aria-hidden="true">
            <div ref="parking"/>
            <div v-for="panel in panels" :key="panel.id">
                <div :ref="hostRef(panel.id)" v-show="isShown(panel.id)"
                    role="tabpanel" :aria-labelledby="labelledBy(panel.id)" tabindex="-1"
                    class="flex flex-col wh-full min-h-0 min-w-0 overflow-auto outline-none">
                    <slot :name="panel.id" :panel="panel"/>
                </div>
            </div>
        </div>
    </div>
</template>
