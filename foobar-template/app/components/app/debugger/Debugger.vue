<!-- @version 1.2.0 (AppDebugger, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Development-only debugger (app.vue mounts it lazily when import.meta.dev): browse and edit every Pinia store,
    // and read the popup history. Toggle: the button at the bottom or Ctrl+Shift+D.
    import type { StoreGeneric } from 'pinia';
    import VueJsonPretty from 'vue-json-pretty';
    import 'vue-json-pretty/lib/styles.css';

    const globalStore = useGlobalStore();
    const pinia = usePinia() as unknown as { _s: Map<string, StoreGeneric> };

    const panelRef = useTemplateRef<HTMLElement>('panel');
    const open = computed(() => globalStore.debugOpen);
    const close = () => { globalStore.debugOpen = false; };
    const toggle = () => { globalStore.debugOpen = !globalStore.debugOpen; };

    // focus in / back, Escape and the Tab trap
    useDialog(panelRef, open, close, {
        initialFocus: () => globalStore.debugTab === 'console'
            ? panelRef.value?.querySelector<HTMLElement>('input[aria-label="Console command"]')
            : undefined,
    });

    // Ctrl+Shift+D (⌘+Shift+D) toggles from anywhere
    useEventListener(window, 'keydown', (event: KeyboardEvent) => {
        if (event.code !== 'KeyD' || !event.shiftKey || !(event.ctrlKey || event.metaKey) || event.altKey) return;
        event.preventDefault();
        toggle();
    });

    // open tab (globalStore: the runner's "Otvori konzolu" opens the console directly)
    const category = computed({
        get: () => globalStore.debugTab,
        set: (tab) => { globalStore.debugTab = tab; },
    });
    const categoryTabs = computed(() => [
        { value: 'stores', label: 'Stores', icon: 'tabler:database' },
        { value: 'console', label: 'Console', icon: 'tabler:prompt' },
        { value: 'messages', label: `Messages (${popupHistory.length})`, icon: 'tabler:message' },
    ]);

    // #region STORES

        // every registered store (Pinia registers a store on its first use), refreshed whenever the panel opens
        const stores = shallowRef<StoreGeneric[]>([]);
        const refreshStores = () => { stores.value = [...pinia._s.values()].sort((a, b) => a.$id.localeCompare(b.$id)); };
        watch(open, (isOpen) => { if (isOpen) refreshStores(); }, { immediate: true });

        const storeTabs = computed(() => stores.value.map((store) => store.$id));
        const current = computed(() => stores.value.find((store) => store.$id === globalStore.storeSelected) ?? stores.value[0]);

        // size of the store's persisted copy in localStorage (null: nothing saved yet or not persisted), re-measured after each change
        const savedChars = ref<number | null>(null);
        const measure = () => { savedChars.value = current.value ? localStorage.getItem(current.value.$id)?.length ?? null : null; };
        watch(current, (store, _, onCleanup) => {
            measure();
            if (!store) return;
            onCleanup(store.$subscribe(() => nextTick(measure)));
        }, { immediate: true });
        const savedLabel = computed(() => savedChars.value === null ? 'not saved (yet)' : `${(savedChars.value / 1024).toFixed(1)} KB saved`);

        // actions
        const { copy, copied } = useClipboard({ copiedDuring: 1500 });
        const copyState = () => current.value && copy(JSON.stringify(current.value.$state, null, 2));

        // a fresh start for any store (setup stores have no generic $reset): its saved copy is removed, then the page reloads
        async function resetStore() {
            const store = current.value;
            if (!store) return;
            const ok = await confirmDialog({
                title: `Reset ${store.$id}?`,
                message: 'Its [saved copy] is removed and the page reloads, so every value starts from its initial state.',
                confirmText: 'Reset and reload', color: 'error',
            });
            if (!ok) return;
            localStorage.removeItem(store.$id);
            location.reload();
        }

        async function clearStorage() {
            const ok = await confirmDialog({
                title: 'Clear localStorage?',
                message: 'Every saved store, theme and setting (and the [seen tours]) is removed, then the page reloads.',
                confirmText: 'Clear and reload', color: 'error',
            });
            if (!ok) return;
            localStorage.clear();
            location.reload();
        }

    // #endregion

    // #region MESSAGES

        const messageFilter = ref<'all' | T_PopupTypes>('all');
        const messageTabs = ['all', 'success', 'error', 'warning', 'info'];
        const messages = computed(() => messageFilter.value === 'all'
            ? popupHistory
            : popupHistory.filter((popup) => popup.type === messageFilter.value));
        const time = (ms: number) => new Date(ms).toLocaleTimeString(intlLocale());

    // #endregion
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click on it (not on the panel) closes -->
        <div v-if="globalStore.debugOpen" class="fixed inset-0 z-1500 flex-center p-4 sm:p-8 backdrop-blur-sm bg-UI-bg-dark/30 dark:bg-UI-bg-dark/50"
            @click.self="close">

            <div ref="panel" role="dialog" aria-modal="true" aria-labelledby="debugger-title"
                class="flex flex-col gap-3 w-full h-full max-w-7xl p-4 rounded-xl shadow-xl
                    bg-UI-bg-light dark:bg-UI-bg-dark text-UI-text-dark dark:text-UI-text-light">

                <!-- HEADER -->
                <div class="flex items-center gap-3">
                    <h2 id="debugger-title" class="flex items-center gap-2 text-lg font-bold">
                        <Icon name="tabler:terminal-2" aria-hidden="true"/> Debugger
                    </h2>
                    <span class="text-xs opacity-60">dev only · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd></span>
                    <ButtonsTabs :model-value="category" :tabs="categoryTabs" @update:model-value="(tab) => category = tab as typeof category" slim label="Debugger view" class="ml-auto"/>
                    <button type="button" aria-label="Close the debugger" v-tip="'Close (Esc)'"
                        class="flex-center size-8 rounded-md cursor-pointer opacity-60 transition-300 hover:opacity-100 hover:bg-UI-bg-dark/10 dark:hover:bg-UI-bg-light/10"
                        @click="close">
                        <Icon name="tabler:x" aria-hidden="true" class="text-xl"/>
                    </button>
                </div>

                <!-- STORES -->
                <div v-if="category === 'stores'" class="flex flex-col gap-3 grow min-h-0">

                    <!-- store picker and actions -->
                    <div class="flex flex-wrap items-center gap-3 pb-3 border-b border-UI-bg-dark/15 dark:border-UI-bg-light/15">
                        <ButtonsTabs v-if="storeTabs.length" :model-value="current?.$id" :tabs="storeTabs" variant="underline" slim label="Store"
                            @update:model-value="(id) => globalStore.storeSelected = String(id)"/>

                        <label class="flex items-center gap-3 text-xs ml-auto">
                            <span class="whitespace-nowrap">Depth {{ globalStore.depth }}</span>
                            <Slider v-model="globalStore.depth" :min="1" :max="8" :tooltips="false" :lazy="false"
                                class="w-32 zuza-slider" aria-label="Expanded levels"/>
                        </label>

                        <span class="text-xs opacity-60 whitespace-nowrap">{{ savedLabel }}</span>

                        <div class="flex gap-2">
                            <ButtonsButton slim outline @click="copyState">
                                <span class="flex-center gap-1"><Icon :name="copied ? 'tabler:check' : 'tabler:copy'" aria-hidden="true"/> {{ copied ? 'Copied' : 'Copy JSON' }}</span>
                            </ButtonsButton>
                            <ButtonsButton slim outline color="warning" @click="resetStore">
                                <span class="flex-center gap-1"><Icon name="tabler:refresh" aria-hidden="true"/> Reset store</span>
                            </ButtonsButton>
                            <ButtonsButton slim outline color="error" @click="clearStorage">
                                <span class="flex-center gap-1"><Icon name="tabler:trash" aria-hidden="true"/> Clear localStorage</span>
                            </ButtonsButton>
                        </div>
                    </div>

                    <div v-if="current" class="grid grid-cols-1 md:grid-cols-2 gap-3 grow min-h-0">
                        <!-- read-only tree (re-rendered when the depth changes: vue-json-pretty reads deep only once) -->
                        <VueJsonPretty :key="`${current.$id}-${globalStore.depth}`" :data="current.$state" :deep="globalStore.depth"
                            show-icon show-length class="overflow-auto min-h-0 text-xs"/>

                        <!-- field editor -->
                        <div class="flex flex-col min-h-0 rounded-lg border border-UI-bg-dark/15 dark:border-UI-bg-light/15 overflow-hidden">
                            <p class="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-UI-error-light/10 dark:bg-UI-error-dark/15 text-UI-error-light dark:text-UI-error-dark">
                                <Icon name="tabler:alert-triangle" aria-hidden="true" class="text-base shrink-0"/>
                                Changes apply to the live store immediately (and are saved if the store is persisted).
                            </p>
                            <div class="overflow-auto grow">
                                <AppDebuggerStores :store="current"/>
                            </div>
                        </div>
                    </div>
                    <p v-else class="text-sm opacity-60">No store has been used yet.</p>
                </div>

                <!-- CONSOLE -->
                <AppDebuggerConsole v-else-if="category === 'console'"/>

                <!-- MESSAGES -->
                <div v-else class="flex flex-col gap-3 grow min-h-0">
                    <div class="flex items-center gap-3 pb-3 border-b border-UI-bg-dark/15 dark:border-UI-bg-light/15">
                        <ButtonsTabs v-model="messageFilter" :tabs="messageTabs" variant="underline" slim label="Message type"/>
                        <ButtonsButton slim outline color="neutral" class="ml-auto" :disabled="!popupHistory.length" @click="clearPopupHistory">
                            <span class="flex-center gap-1"><Icon name="tabler:clear-all" aria-hidden="true"/> Clear history</span>
                        </ButtonsButton>
                    </div>

                    <!-- newest first -->
                    <ol v-if="messages.length" class="flex flex-col gap-2 overflow-y-auto grow min-h-0">
                        <li v-for="popup in messages" :key="popup.id" class="flex items-start gap-3">
                            <time class="text-xs font-mono opacity-60 pt-2 shrink-0" :datetime="new Date(popup.createdAt).toISOString()">{{ time(popup.createdAt) }}</time>
                            <AppPopupsItem :popup="popup" class="w-fit"/>
                        </li>
                    </ol>
                    <p v-else class="text-sm opacity-60">No messages{{ messageFilter === 'all' ? '' : ` of type ${messageFilter}` }}.</p>
                </div>

            </div>
        </div>
    </Transition>

    <!-- toggle (also Ctrl+Shift+D) -->
    <button type="button" :aria-label="globalStore.debugOpen ? 'Close the debugger' : 'Open the debugger'" :aria-expanded="globalStore.debugOpen"
        v-tip="'Debugger (Ctrl+Shift+D)'"
        class="fixed bottom-2 right-2 z-1500 flex-center size-9 rounded-full cursor-pointer opacity-40 transition-300 hover:opacity-100 focus-visible:opacity-100"
        :class="globalStore.debugOpen ? 'text-UI-confirm-light dark:text-UI-confirm-dark' : 'text-UI-error-light dark:text-UI-error-dark'"
        @click="toggle">
        <Icon name="tabler:terminal-2" aria-hidden="true" class="text-2xl"/>
    </button>
</template>
