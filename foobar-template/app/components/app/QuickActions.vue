<script setup lang="ts">
    import { APP_VERSION } from '~/utils/versionHistory';

    const themeStore = useThemeStore();
    const versionHistory = useVersionHistory();
    const reportBug = useReportBug();
    const runner = useRunner();

    // one round action button. pressed: on / off state (aria-pressed); undefined = plain action (stateless)
    type QuickAction = {
        key: string;
        label: string;          // accessible name (fixed; the state is carried by aria-pressed)
        tip: string;            // tooltip: what a click does right now
        pressed?: boolean;
        onIcon?: string;        // undefined = ToggleButton default (moon / sun)
        offIcon?: string;
        alt?: boolean;          // cross-fade icons instead of sliding
        dialog?: boolean;       // opens a dialog (aria-haspopup)
        class?: string;
        run: (event: MouseEvent) => void;
    };

    const actions = computed<QuickAction[]>(() => {
        const { showThemeButton } = themeStore.uiSettings;
        const list: QuickAction[] = [];

        if (showThemeButton) list.push({
            key: 'theme', label: 'Sljedeća tema', tip: `Sljedeća tema (trenutna: ${themeStore.selectedTheme.name})`,
            onIcon: 'tabler:paint', offIcon: 'tabler:paint', alt: true,
            run: () => themeStore.cycleThemes(),
        });

        list.push(
            {
                key: 'fun', label: 'Slike u pozadini', pressed: themeStore.fun,
                tip: themeStore.fun ? 'Makni slike u pozadini' : 'Pokreni slike u pozadini',
                onIcon: 'tabler:photo', offIcon: 'tabler:photo-off', alt: true,
                run: () => { themeStore.fun = !themeStore.fun; },
            },
            {
                // the light / dark reveal starts at the clicked button (default icons: sun / moon)
                key: 'dark', label: 'Tamna tema', pressed: themeStore.isDarkMode,
                tip: themeStore.isDarkMode ? 'Prebaci na svijetlu temu' : 'Prebaci na tamnu temu',
                run: (event) => themeStore.toggleTheme(elementOrigin(event.currentTarget as Element | null)),
            },
            {
                key: 'search', label: 'Pretraživanje', pressed: runner.visible.value, dialog: true,
                tip: 'Pretraži naredbe, teme i stranice (Ctrl+K)',
                onIcon: 'tabler:search', offIcon: 'tabler:search', alt: true,
                run: () => runner.toggle(),
            },
            {
                key: 'bug', label: 'Prijava greške', pressed: reportBug.visible.value, dialog: true,
                tip: reportBug.visible.value ? 'Zatvori prijavu greške' : 'Prijavi grešku',
                onIcon: 'tabler:bug-off', offIcon: 'tabler:bug', alt: true,
                // with the theme button the second row is search, bug, settings; without it bug and settings sit right-aligned
                class: showThemeButton ? '' : 'col-start-2',
                run: () => reportBug.toggle(),
            },
            {
                key: 'settings', label: 'Postavke', pressed: themeStore.settingsOpen,
                tip: themeStore.settingsOpen ? 'Zatvori postavke' : 'Otvori postavke',
                onIcon: 'tabler:settings', offIcon: 'tabler:settings-off', alt: true,
                run: () => { themeStore.settingsOpen = !themeStore.settingsOpen; },
            },
        );
        return list;
    });

    // "show on hover" setting: the actions slide in only while the pointer (or keyboard focus) is on the quick actions
    const hovered = ref(false);
    const focusedWithin = ref(false);
    const hidden = computed(() => themeStore.quickActionsCollapsed
        || (themeStore.uiSettings.showQuickActionsOnHover && !hovered.value && !focusedWithin.value && !tutorial.active));
</script>

<template>
    <div class="fixed z-5000 flex flex-row-reverse top-4 right-2 pointer-events-none">
        <div class="flex flex-row-reverse gap-2 overflow-hidden pointer-events-none"
            @mouseenter="hovered = true" @mouseleave="hovered = false"
            @focusin="focusedWithin = true" @focusout="focusedWithin = false">

            <!-- Collapse button (slides the actions away; the strip stays) -->
            <ButtonsCollapseButton v-model="themeStore.quickActionsCollapsed" flip class="z-10 pointer-events-auto"
                controls="quick-actions"
                :label="themeStore.quickActionsCollapsed ? 'Prikaži brze akcije' : 'Sakrij brze akcije'"
                v-tip="themeStore.quickActionsCollapsed ? 'Prikaži brze akcije' : 'Sakrij brze akcije'"/>

            <!-- slides with translate (GPU, no layout per frame); inert while hidden: not tabbable, not read out -->
            <div id="quick-actions" role="group" aria-label="Brze akcije" :inert="hidden"
                class="relative grid grid-cols-3 gap-2 transition-[translate,opacity] duration-500"
                :class="hidden ? 'pointer-events-none translate-x-full opacity-0' : 'translate-x-0 pointer-events-auto'">

                <ButtonsToggleButton v-for="action in actions" :key="action.key" :id="`quick-action-${action.key}`"
                    :model-value="action.pressed ?? false" manualUpdate :stateless="action.pressed === undefined"
                    :label="action.label" v-tip="action.tip" :aria-haspopup="action.dialog ? 'dialog' : undefined"
                    :on-icon="action.onIcon" :off-icon="action.offIcon" :alt-animation="action.alt" :class="action.class"
                    @toggle="(_value: boolean, event: MouseEvent) => action.run(event)"/>

                <!-- Version history button (small pill with the current version) -->
                <ButtonsButton id="quick-action-version" slim color="neutral" :underline="false" class="h-5! px-1.5! text-2xs! tabular-nums col-span-3"
                    :aria-pressed="versionHistory.visible.value" aria-haspopup="dialog"
                    :aria-label="`Pregled verzija, trenutna v${APP_VERSION}`"
                    v-tip="versionHistory.visible.value ? 'Zatvori pregled verzija' : 'Otvori pregled verzija'"
                    @click="versionHistory.toggle()">
                    v{{ APP_VERSION }}
                </ButtonsButton>

            </div>

        </div>
    </div>
</template>
