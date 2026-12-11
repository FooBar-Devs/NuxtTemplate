<!-- @version 1.5.0 (AppQuickActions, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { APP_VERSION } from '~/utils/versionHistory';

    const themeStore = useThemeStore();
    const versionHistory = useVersionHistory();
    const reportBug = useReportBug();
    const runner = useRunner();
    const { t, locale, locales, setLocale } = useI18n();

    // the language after the current one (with two languages: the other one); its name in its own language
    const nextLocale = computed(() => {
        const index = locales.value.findIndex((item) => item.code === locale.value);
        return locales.value[(index + 1) % locales.value.length]!;
    });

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
        badge?: string;         // small label on the button's corner (e.g. the current language)
        run: (event: MouseEvent) => void;
    };

    const actions = computed<QuickAction[]>(() => {
        const { showThemeButton } = themeStore.uiSettings;
        const list: QuickAction[] = [];

        if (showThemeButton) list.push({
            key: 'theme', label: t('actions.theme.next'), tip: t('actions.theme.nextWithCurrent', { name: themeStore.selectedTheme.name }),
            class: showThemeButton ? 'col-start-1' : '',
            onIcon: 'tabler:paint', offIcon: 'tabler:paint', alt: true,
            run: () => themeStore.cycleThemes(),
        });

        list.push(
            {
                key: 'fun', label: t('actions.fun.label'), pressed: themeStore.fun,
                tip: themeStore.fun ? t('actions.fun.off') : t('actions.fun.on'),
                onIcon: 'tabler:photo', offIcon: 'tabler:photo-off', alt: true,
                run: () => { themeStore.fun = !themeStore.fun; },
            },
            {
                key: 'effects', label: t('actions.effects.label'), pressed: themeStore.effects,
                tip: themeStore.effects ? t('actions.effects.off') : t('actions.effects.on'),
                onIcon: 'tabler:wand', offIcon: 'tabler:wand-off', alt: true,
                run: () => { themeStore.effects = !themeStore.effects; },
            },
            {
                key: 'dark', label: t('common.darkTheme'), pressed: themeStore.isDarkMode,
                tip: themeStore.isDarkMode ? t('actions.theme.toLight') : t('actions.theme.toDark'),
                run: (event) => themeStore.toggleTheme(elementOrigin(event.currentTarget as Element | null)),
            },
            {
                key: 'language', label: t('language.next'), tip: t('language.switchTo', { name: nextLocale.value.name ?? nextLocale.value.code }),
                class: showThemeButton ? 'col-start-3' : '',
                badge: locale.value.toUpperCase(),
                onIcon: 'tabler:language', offIcon: 'tabler:language', alt: true,
                run: () => setLocale(nextLocale.value.code),
            },
            {
                key: 'settings', label: t('settings.title'), pressed: themeStore.settingsOpen,
                tip: themeStore.settingsOpen ? t('actions.settings.close') : t('actions.settings.open'),
                onIcon: 'tabler:settings', offIcon: 'tabler:settings-off', alt: true,
                run: () => { themeStore.settingsOpen = !themeStore.settingsOpen; },
            },
            {
                key: 'search', label: t('actions.search.label'), pressed: runner.visible.value, dialog: true,
                class: showThemeButton ? 'col-start-3' : '',
                tip: t('actions.search.tip'),
                onIcon: 'tabler:search', offIcon: 'tabler:search', alt: true,
                run: () => runner.toggle(),
            },
            {
                key: 'bug', label: t('actions.bug.label'), pressed: reportBug.visible.value, dialog: true,
                tip: reportBug.visible.value ? t('actions.bug.close') : t('actions.bug.open'),
                onIcon: 'tabler:bug-off', offIcon: 'tabler:bug', alt: true,
                run: () => reportBug.toggle(),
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
    <div class="fixed z-5000 flex flex-row-reverse top-23 right-0 pointer-events-none">
        <div class="flex flex-row-reverse gap-2 overflow-hidden pointer-events-none"
            @mouseenter="hovered = true" @mouseleave="hovered = false"
            @focusin="focusedWithin = true" @focusout="focusedWithin = false">

            <!-- Collapse button (slides the actions away; the strip stays) -->
            <ButtonsCollapseButton v-model="themeStore.quickActionsCollapsed" flip class="z-10 pointer-events-auto"
                controls="quick-actions"
                :label="themeStore.quickActionsCollapsed ? $t('actions.quickActions.show') : $t('actions.quickActions.hide')"
                v-tip="themeStore.quickActionsCollapsed ? $t('actions.quickActions.show') : $t('actions.quickActions.hide')"/>

            <!-- slides with translate (GPU, no layout per frame); inert while hidden: not tabbable, not read out -->
            <div id="quick-actions" role="group" :aria-label="$t('actions.quickActions.label')" :inert="hidden"
                class="relative grid grid-cols-3 gap-2 transition-[translate,opacity] duration-500"
                :class="hidden ? 'pointer-events-none translate-x-full opacity-0' : 'translate-x-0 pointer-events-auto'">

                <div v-for="action in actions" :key="action.key" class="relative" :class="action.class">
                    <ButtonsToggleButton :id="`quick-action-${action.key}`"
                        :model-value="action.pressed ?? false" manualUpdate :stateless="action.pressed === undefined"
                        :label="action.label" v-tip="action.tip" :aria-haspopup="action.dialog ? 'dialog' : undefined"
                        :on-icon="action.onIcon" :off-icon="action.offIcon" :alt-animation="action.alt"
                        @toggle="(_value: boolean, event: MouseEvent) => action.run(event)"/>
                    <!-- decorative: the accessible name and tooltip already say what the button does -->
                    <span v-if="action.badge" aria-hidden="true"
                        class="absolute -bottom-1 -right-1 px-1 rounded text-[0.55rem] font-bold leading-3.5 pointer-events-none
                            bg-UI-bg-light text-UI-text-dark dark:bg-UI-bg-dark dark:text-UI-text-light ring-1 ring-UI-text-dark/20 dark:ring-UI-text-light/20">
                        {{ action.badge }}
                    </span>
                </div>

                <!-- Version history button (small pill with the current version) -->
                <ButtonsButton id="quick-action-version" slim color="neutral" :underline="false" class="h-5! px-1.5! text-2xs! tabular-nums col-span-2 col-start-3"
                    :aria-pressed="versionHistory.visible.value" aria-haspopup="dialog"
                    :aria-label="$t('actions.version.label', { version: APP_VERSION })"
                    v-tip="versionHistory.visible.value ? $t('actions.version.close') : $t('actions.version.open')"
                    @click="versionHistory.toggle()">
                    v{{ APP_VERSION }}
                </ButtonsButton>

            </div>

        </div>
    </div>
</template>
