// Built-in app commands (useCommands): what the runner (Ctrl+K) offers besides themes and pages.
// Titles are Croatian (user-facing); ids are stable and used by the console's "run <id>".

export function builtInAppCommands(): AppCommand[] {
    const themeStore = useThemeStore();
    const reportBug = useReportBug();
    const versionHistory = useVersionHistory();

    const commands: AppCommand[] = [
        // TEMA
        {
            id: 'theme.toggle-dark', group: 'Tema', icon: 'tabler:sun-moon',
            title: () => themeStore.isDarkMode ? 'Prebaci na svijetlu temu' : 'Prebaci na tamnu temu',
            keywords: ['tamna', 'svijetla', 'mod', 'dark', 'light', 'mode'],
            run: () => themeStore.toggleTheme(),
        },
        {
            id: 'theme.next', group: 'Tema', icon: 'tabler:paint', title: 'Sljedeća tema',
            subtitle: () => `Trenutna: ${themeStore.selectedTheme.name}`, keywords: ['next', 'theme', 'promijeni'],
            run: () => themeStore.cycleThemes(),
        },
        {
            id: 'theme.reset', group: 'Tema', icon: 'tabler:restore', title: 'Odbaci promjene teme',
            subtitle: 'Vrati boje i slike na spremljeno stanje', keywords: ['reset', 'poništi'],
            run: () => themeStore.resetTheme(),
        },
        {
            id: 'theme.export', group: 'Tema', icon: 'tabler:download', title: 'Izvezi temu',
            subtitle: 'Preuzmi trenutnu temu kao JSON', keywords: ['export', 'spremi', 'download'],
            run: () => themeStore.exportTheme(),
        },
        {
            id: 'theme.import', group: 'Tema', icon: 'tabler:upload', title: 'Uvezi temu',
            subtitle: 'Dodaj temu iz JSON datoteke', keywords: ['import', 'učitaj', 'upload'],
            run: () => themeStore.importTheme(),
        },
        {
            id: 'fun.toggle', group: 'Tema', icon: 'tabler:photo',
            title: () => themeStore.fun ? 'Makni slike u pozadini' : 'Pokreni slike u pozadini',
            keywords: ['pozadina', 'slike', 'fun', 'background', 'images'],
            run: () => { themeStore.fun = !themeStore.fun; },
        },

        // APLIKACIJA
        {
            id: 'settings.toggle', group: 'Aplikacija', icon: 'tabler:settings',
            title: () => themeStore.settingsOpen ? 'Zatvori postavke' : 'Otvori postavke',
            keywords: ['postavke', 'settings', 'opcije'],
            run: () => { themeStore.settingsOpen = !themeStore.settingsOpen; },
        },
        {
            id: 'settings.reset', group: 'Aplikacija', icon: 'tabler:refresh-alert', title: 'Resetiraj postavke',
            subtitle: 'Zadana tema i postavke (traži potvrdu)', keywords: ['reset', 'zadano', 'default'],
            run: async () => {
                const ok = await confirmDialog({
                    title: 'Resetirati postavke?',
                    message: 'Vraća [zadanu temu] i sve postavke, a [korisničke teme] se brišu. Ovo se ne može poništiti.',
                    confirmText: 'Resetiraj', danger: true,
                });
                if (ok) themeStore.resetUISettings();
            },
        },
        {
            id: 'quick-actions.toggle', group: 'Aplikacija', icon: 'tabler:layout-sidebar-right-collapse',
            title: () => themeStore.quickActionsCollapsed ? 'Prikaži brze akcije' : 'Sakrij brze akcije',
            keywords: ['quick actions', 'gumbi'],
            run: () => { themeStore.quickActionsCollapsed = !themeStore.quickActionsCollapsed; },
        },
        {
            id: 'bug.report', group: 'Aplikacija', icon: 'tabler:bug', title: 'Prijavi grešku',
            subtitle: 'Snimka zaslona i opis problema', keywords: ['bug', 'greška', 'problem', 'report'],
            run: () => reportBug.open(),
        },
        {
            id: 'version.history', group: 'Aplikacija', icon: 'tabler:history', title: 'Pregled verzija',
            subtitle: 'Povijest promjena', keywords: ['verzija', 'changelog', 'novosti', 'version'],
            run: () => versionHistory.open(),
        },
        {
            id: 'tour.start', group: 'Aplikacija', icon: 'tabler:route', title: 'Pokreni vodič',
            subtitle: 'Kratki obilazak aplikacije', keywords: ['tutorial', 'pomoć', 'help', 'tour'],
            run: () => { void startAppTour(); },
        },

        // STRANICA
        {
            id: 'page.top', group: 'Stranica', icon: 'tabler:arrow-bar-to-up', title: 'Na vrh stranice',
            keywords: ['top', 'gore', 'scroll'],
            run: () => document.getElementById('app-root')?.scrollTo({ top: 0, behavior: 'smooth' }),
        },
        {
            id: 'page.copy-url', group: 'Stranica', icon: 'tabler:link', title: 'Kopiraj poveznicu stranice',
            keywords: ['url', 'link', 'copy', 'share', 'podijeli'],
            run: async () => {
                await navigator.clipboard.writeText(location.href);
                pushPopup({ type: 'success', message: 'Poveznica je [kopirana].' });
            },
        },
        {
            id: 'page.reload', group: 'Stranica', icon: 'tabler:reload', title: 'Ponovno učitaj stranicu',
            keywords: ['reload', 'refresh', 'osvježi'],
            run: () => location.reload(),
        },
    ];

    if (import.meta.dev) {
        const globalStore = useGlobalStore();
        commands.push(
            {
                id: 'debug.open', group: 'Razvoj', icon: 'tabler:terminal-2', title: 'Otvori debugger',
                subtitle: 'Storeovi i poruke', shortcut: 'Ctrl+Shift+D', keywords: ['debug', 'store', 'dev'],
                run: () => { globalStore.debugTab = 'stores'; globalStore.debugOpen = true; },
            },
            {
                id: 'debug.console', group: 'Razvoj', icon: 'tabler:prompt', title: 'Otvori konzolu',
                subtitle: 'Naredbe za upravljanje aplikacijom', keywords: ['console', 'terminal', 'cli', 'naredbe'],
                run: () => { globalStore.debugTab = 'console'; globalStore.debugOpen = true; },
            },
        );
    }

    return commands;
}
