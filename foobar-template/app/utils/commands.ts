// Built-in app commands (useCommands): what the runner (Ctrl+K) offers besides themes and pages.
// Titles, subtitles and groups are functions, so they follow the current language; ids are stable and used by the
// console's "run <id>". Keywords hold extra search words in both languages.

export function builtInAppCommands(): AppCommand[] {
    const themeStore = useThemeStore();
    const reportBug = useReportBug();
    const versionHistory = useVersionHistory();

    const THEME = () => translate('commands.groups.theme');
    const APP = () => translate('commands.groups.app');
    const PAGE = () => translate('commands.groups.page');

    const commands: AppCommand[] = [
        // THEME
        {
            id: 'theme.toggle-dark', group: THEME, icon: 'tabler:sun-moon',
            title: () => translate(themeStore.isDarkMode ? 'actions.theme.toLight' : 'actions.theme.toDark'),
            keywords: ['tamna', 'svijetla', 'mod', 'dark', 'light', 'mode'],
            run: () => themeStore.toggleTheme(),
        },
        {
            id: 'theme.next', group: THEME, icon: 'tabler:paint', title: () => translate('actions.theme.next'),
            subtitle: () => translate('commands.currentTheme', { name: themeStore.selectedTheme.name }), keywords: ['next', 'theme', 'promijeni', 'sljedeća'],
            run: () => themeStore.cycleThemes(),
        },
        {
            id: 'theme.reset', group: THEME, icon: 'tabler:restore', title: () => translate('commands.themeReset'),
            subtitle: () => translate('commands.themeResetHint'), keywords: ['reset', 'poništi', 'odbaci'],
            run: () => themeStore.resetTheme(),
        },
        {
            id: 'theme.export', group: THEME, icon: 'tabler:download', title: () => translate('commands.themeExport'),
            subtitle: () => translate('commands.themeExportHint'), keywords: ['export', 'spremi', 'download', 'izvezi'],
            run: () => themeStore.exportTheme(),
        },
        {
            id: 'theme.import', group: THEME, icon: 'tabler:upload', title: () => translate('commands.themeImport'),
            subtitle: () => translate('commands.themeImportHint'), keywords: ['import', 'učitaj', 'upload', 'uvezi'],
            run: () => themeStore.importTheme(),
        },
        {
            id: 'fun.toggle', group: THEME, icon: 'tabler:photo',
            title: () => translate(themeStore.fun ? 'actions.fun.off' : 'actions.fun.on'),
            keywords: ['pozadina', 'slike', 'fun', 'background', 'images'],
            run: () => { themeStore.fun = !themeStore.fun; },
        },
        {
            id: 'effects.toggle', group: THEME, icon: 'tabler:wand',
            title: () => translate(themeStore.effects ? 'actions.effects.off' : 'actions.effects.on'),
            keywords: ['efekt', 'animacija', 'effect', 'animation'],
            run: () => { themeStore.effects = !themeStore.effects; },
        },

        // APP
        {
            id: 'settings.toggle', group: APP, icon: 'tabler:settings',
            title: () => translate(themeStore.settingsOpen ? 'actions.settings.close' : 'actions.settings.open'),
            keywords: ['postavke', 'settings', 'opcije', 'options'],
            run: () => { themeStore.settingsOpen = !themeStore.settingsOpen; },
        },
        {
            id: 'settings.reset', group: APP, icon: 'tabler:refresh-alert', title: () => translate('commands.settingsReset'),
            subtitle: () => translate('commands.settingsResetHint'), keywords: ['reset', 'zadano', 'default'],
            run: async () => {
                const ok = await confirmDialog({
                    title: translate('settings.resetConfirm.title'),
                    message: translate('settings.resetConfirm.message'),
                    confirmText: translate('common.reset'), color: 'error',
                });
                if (ok) themeStore.resetUISettings();
            },
        },
        {
            id: 'quick-actions.toggle', group: APP, icon: 'tabler:layout-sidebar-right-collapse',
            title: () => translate(themeStore.quickActionsCollapsed ? 'actions.quickActions.show' : 'actions.quickActions.hide'),
            keywords: ['quick actions', 'brze akcije', 'gumbi'],
            run: () => { themeStore.quickActionsCollapsed = !themeStore.quickActionsCollapsed; },
        },
        {
            id: 'bug.report', group: APP, icon: 'tabler:bug', title: () => translate('actions.bug.open'),
            subtitle: () => translate('commands.bugHint'), keywords: ['bug', 'greška', 'problem', 'report', 'prijava'],
            run: () => reportBug.open(),
        },
        {
            id: 'version.history', group: APP, icon: 'tabler:history', title: () => translate('versionHistory.title'),
            subtitle: () => translate('commands.versionHint'), keywords: ['verzija', 'changelog', 'novosti', 'version'],
            run: () => versionHistory.open(),
        },
        {
            id: 'tour.start', group: APP, icon: 'tabler:route', title: () => translate('settings.startTour'),
            subtitle: () => translate('commands.tourHint'), keywords: ['tutorial', 'pomoć', 'help', 'tour', 'vodič'],
            run: () => { void startAppTour(); },
        },

        // one per language that is not the current one ("Jezik: English"), named in that language
        ...appLocales().map((item): AppCommand => ({
            id: `language.${item.code}`, group: APP, icon: 'tabler:language',
            title: () => translate('language.switchTo', { name: item.name }),
            keywords: ['jezik', 'language', 'prijevod', 'translate', item.name, item.code],
            when: () => appLocale() !== item.code,
            run: () => setAppLocale(item.code),
        })),

        // one per font that is not the current one ("Font: Inter")
        ...APP_FONTS.map((font): AppCommand => ({
            id: `font.${font.name.toLowerCase().replace(/\s+/g, '-')}`, group: APP, icon: 'tabler:typography',
            title: () => translate('commands.font', { name: font.name === SYSTEM_FONT ? translate('settings.font.system') : font.name }),
            subtitle: () => translate('commands.fontHint'),
            keywords: ['font', 'pismo', 'slova', 'typography', 'tipografija', font.name],
            when: () => useThemeStore().uiSettings.fontFamily !== font.name,
            run: () => { useThemeStore().uiSettings.fontFamily = font.name; },
        })),

        // PAGE
        {
            id: 'page.top', group: PAGE, icon: 'tabler:arrow-bar-to-up', title: () => translate('commands.pageTop'),
            keywords: ['top', 'gore', 'scroll', 'vrh'],
            run: () => document.getElementById('app-root')?.scrollTo({ top: 0, behavior: 'smooth' }),
        },
        {
            id: 'page.copy-url', group: PAGE, icon: 'tabler:link', title: () => translate('commands.copyUrl'),
            keywords: ['url', 'link', 'copy', 'share', 'podijeli', 'poveznica'],
            run: async () => {
                await navigator.clipboard.writeText(location.href);
                pushPopup({ type: 'success', message: translate('commands.urlCopied') });
            },
        },
        {
            id: 'page.reload', group: PAGE, icon: 'tabler:reload', title: () => translate('commands.reload'),
            keywords: ['reload', 'refresh', 'osvježi'],
            run: () => location.reload(),
        },
    ];

    if (import.meta.dev) {
        const globalStore = useGlobalStore();
        const DEV = () => translate('commands.groups.dev');
        commands.push(
            {
                id: 'debug.open', group: DEV, icon: 'tabler:terminal-2', title: () => translate('commands.debugOpen'),
                subtitle: () => translate('commands.debugOpenHint'), shortcut: 'Ctrl+Shift+D', keywords: ['debug', 'store', 'dev'],
                run: () => { globalStore.debugTab = 'stores'; globalStore.debugOpen = true; },
            },
            {
                id: 'debug.console', group: DEV, icon: 'tabler:prompt', title: () => translate('commands.debugConsole'),
                subtitle: () => translate('commands.debugConsoleHint'), keywords: ['console', 'terminal', 'cli', 'naredbe', 'konzola'],
                run: () => { globalStore.debugTab = 'console'; globalStore.debugOpen = true; },
            },
        );
    }

    return commands;
}
