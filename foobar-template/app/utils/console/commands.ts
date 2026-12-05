// Built-in console commands (engine.ts). Development tool: English, precise, everything scriptable.
// "help" lists them, "help <command>" shows usage and subcommands.
import { getActivePinia, type StoreGeneric } from 'pinia';
import { versionHistory, APP_VERSION, changeText, releaseDate } from '~/utils/versionHistory';

// #region HELPERS
    const allStores = (): Map<string, StoreGeneric> =>
        (getActivePinia() as unknown as { _s: Map<string, StoreGeneric> } | undefined)?._s ?? new Map();

    // 'themeStore.uiSettings.colorThemes[0].name' ⇒ ['themeStore', 'uiSettings', 'colorThemes', '0', 'name']
    const parsePath = (path: string) => path.replace(/\[(\w+)\]/g, '.$1').split('.').filter(Boolean);

    const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

    function readPath(path: string): { found: boolean; value: unknown } {
        const [storeId, ...keys] = parsePath(path);
        const store = storeId ? allStores().get(storeId) : undefined;
        if (!store) return { found: false, value: undefined };
        let value: unknown = store.$state;
        for (const key of keys) {
            if (!isObject(value) || !(key in value)) return { found: false, value: undefined };
            value = value[key];
        }
        return { found: true, value };
    }

    function writePath(path: string, value: unknown) {
        const [storeId, ...keys] = parsePath(path);
        const store = storeId ? allStores().get(storeId) : undefined;
        if (!store) throw new Error(`Unknown store: ${storeId}. Try: stores`);
        if (!keys.length) throw new Error('Give a property: <store>.<key>[.<key>…]');
        let target: unknown = store.$state;
        for (const key of keys.slice(0, -1)) {
            if (!isObject(target) || !(key in target)) throw new Error(`No ${key} in ${path}`);
            target = target[key];
        }
        if (!isObject(target)) throw new Error(`${keys.slice(0, -1).join('.')} is not an object`);
        target[keys.at(-1)!] = value;
    }

    // completes '<store>.<key>.…' one level at a time
    function completePath(partial = ''): string[] {
        const dot = partial.lastIndexOf('.');
        if (dot === -1) return [...allStores().keys()].map((id) => `${id}.`);
        const base = partial.slice(0, dot);
        const { found, value } = readPath(base);
        if (!found || !isObject(value)) return [];
        return Object.keys(value).map((key) => `${base}.${key}${isObject(value[key]) ? '.' : ''}`);
    }

    const table = (rows: string[][]) => {
        const widths = rows[0]!.map((_, i) => Math.max(...rows.map((row) => (row[i] ?? '').length)));
        return rows.map((row) => row.map((cell, i) => i === row.length - 1 ? cell : cell.padEnd(widths[i]!)).join('   ')).join('\n');
    };

    const themes = () => allColorThemes(useThemeStore().uiSettings.colorThemes);

    // exact name (any case) first, then the best fuzzy match
    function findTheme(name: string) {
        const list = themes();
        const exact = list.find((theme) => theme.name.toLowerCase() === name.toLowerCase());
        if (exact) return exact;
        const ranked = list.map((theme) => ({ theme, score: fuzzyScore(name, [theme.name]) })).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score);
        return ranked[0]?.theme;
    }

    const variantFlag = (flags: ConsoleArgs['flags']): ThemeVariant => {
        const value = flags.variant ?? (useThemeStore().isDarkMode ? 'dark' : 'light');
        if (value !== 'light' && value !== 'dark') throw new Error('--variant must be light or dark');
        return value;
    };

    const POPUP_TYPES: T_PopupTypes[] = ['success', 'error', 'warning', 'info'];
    const OPEN_TARGETS = ['settings', 'bug', 'history', 'runner', 'debugger', 'console', 'tour', 'quick-actions'];
    const CLOSE_TARGETS = ['settings', 'bug', 'history', 'runner', 'debugger', 'quick-actions', 'popups', 'tour'];

    const need = (value: string | undefined, usage: string) => {
        if (value === undefined || value === '') throw new Error(`Usage: ${usage}`);
        return value;
    };
// #endregion


export function builtInConsoleCommands(): ConsoleCommand[] {
    return [
        // #region CONSOLE
            {
                name: 'help', description: 'Lists the commands, or shows how to use one.', usage: '[command] [subcommand]',
                complete: (args) => args.length ? [] : consoleCommandList().map((command) => command.name),
                run: ({ positional }) => {
                    if (!positional.length) {
                        const rows = consoleCommandList().map((command) => [command.name, command.description]);
                        return `${table(rows)}\n\nhelp <command> for details · Tab completes · ⇑/⇓ history · ; chains commands · Ctrl+L clears`;
                    }
                    let command: ConsoleCommand | undefined = consoleCommandList().find((item) => item.name === positional[0] || item.aliases?.includes(positional[0]!));
                    if (!command) throw new Error(`Unknown command: ${positional[0]}`);
                    const path = [command.name];
                    for (const word of positional.slice(1)) {
                        const sub: ConsoleCommand | undefined = command!.sub?.find((item) => item.name === word);
                        if (!sub) break;
                        command = sub;
                        path.push(sub.name);
                    }
                    return commandUsage(command!, path);
                },
            },
            { name: 'clear', aliases: ['cls'], description: 'Clears the console.', run: (_, ctx) => ctx.clear() },
            { name: 'echo', description: 'Prints its arguments.', usage: '<text…>', run: ({ positional }) => positional.join(' ') },
            {
                name: 'history', description: 'Lists the typed commands.', usage: '[--clear]', flags: { clear: 'boolean' },
                run: ({ flags }) => {
                    if (flags.clear) { consoleHistory.value = []; return 'History cleared.'; }
                    return consoleHistory.value.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`).join('\n') || '(empty)';
                },
            },
            {
                name: 'wait', description: 'Waits before the next chained command (e.g. theme next; wait 1; theme next).', usage: '<seconds>',
                run: async ({ positional }) => { await wait(Number(need(positional[0], 'wait <seconds>'))); },
            },
            {
                name: 'repeat', description: 'Runs a command line several times.', usage: '<times> <command line>',
                run: async ({ positional }, ctx) => {
                    const times = Number(need(positional[0], 'repeat <times> "<command line>"'));
                    const line = need(positional.slice(1).join(' '), 'repeat <times> "<command line>"');
                    for (let i = 0; i < times; i++) if (!(await runConsoleLine(line, ctx))) return;
                },
            },
            {
                name: 'calc', aliases: ['='], description: 'Calculates an expression (+ - * / % ^, sqrt, sin, pi…).', usage: '<expression>',
                run: ({ raw }) => {
                    const result = calculate(need(raw, 'calc <expression>'));
                    if (result === null) throw new Error('Not a valid expression.');
                    return result;
                },
            },
        // #endregion

        
        // #region STORES
            {
                name: 'stores', description: 'Lists the Pinia stores with their keys and saved size.',
                run: () => table([['store', 'keys', 'saved'], ...[...allStores().values()].map((store) => {
                    const saved = localStorage.getItem(store.$id);
                    return [store.$id, String(Object.keys(store.$state).length), saved ? `${(saved.length / 1024).toFixed(1)} KB` : '-'];
                })]),
            },
            {
                name: 'get', description: 'Prints a store value.', usage: '<store>[.key…]   e.g. get themeStore.uiSettings.radiusSize',
                complete: (args, partial) => args.length ? [] : completePath(partial),
                run: ({ positional }) => {
                    const path = need(positional[0], 'get <store>[.key…]');
                    const { found, value } = readPath(path);
                    if (!found) throw new Error(`Not found: ${path}`);
                    return value;
                },
            },
            {
                name: 'set', description: 'Sets a store value: JSON (42, true, null, {"a":1}) or text.',
                usage: '<store>.<key…> <value> [--string]   e.g. set themeStore.fun false', flags: { string: 'boolean' },
                complete: (args, partial) => args.length ? [] : completePath(partial),
                run: ({ positional, flags }) => {
                    const path = need(positional[0], 'set <store>.<key…> <value>');
                    const text = need(positional.slice(1).join(' '), 'set <store>.<key…> <value>');
                    const value = flags.string ? text : parseConsoleValue(text);
                    const before = readPath(path).value;
                    writePath(path, value);
                    return `${path}: ${formatConsoleValue(before)} ⇒ ${formatConsoleValue(readPath(path).value)}`;
                },
            },
            {
                name: 'js', description: 'Runs JavaScript ($stores, $router, $pinia; dev only). The value of an expression is printed.', usage: '<code>',
                run: async ({ raw }, ctx) => {
                    const code = need(raw, 'js <code>');
                    const stores = Object.fromEntries(allStores());
                    let fn: (...args: unknown[]) => unknown;
                    try { fn = new Function('$stores', '$router', '$pinia', `return (${code});`) as typeof fn; }
                    catch { fn = new Function('$stores', '$router', '$pinia', code) as typeof fn; }
                    return await fn(stores, ctx.router, getActivePinia());
                },
            },
        // #endregion


        // #region THEME & SETTINGS
            {
                name: 'theme', description: 'Themes: list, select, mode, colours, import / export.',
                sub: [
                    { name: 'list', description: 'All themes (* = current, custom ones first).', run: () => {
                        const store = useThemeStore();
                        const custom = store.uiSettings.colorThemes.map((theme) => theme.name);
                        return themes().map((theme) => `${theme.name === store.selectedTheme.name ? '*' : ' '} ${theme.name}${custom.includes(theme.name) ? '  (custom)' : ''}`).join('\n');
                    } },
                    { name: 'current', description: 'Current theme and mode.', run: () => {
                        const store = useThemeStore();
                        return `${store.selectedTheme.name} (${store.isDarkMode ? 'dark' : 'light'})`;
                    } },
                    {
                        name: 'set', description: 'Selects a theme (exact or closest name).', usage: '<name> [--direction up|down|…|random] [--fast]',
                        flags: { direction: 'string', fast: 'boolean' },
                        complete: (args) => args.length ? [] : themes().map((theme) => theme.name),
                        run: ({ positional, flags }) => {
                            const name = need(positional.join(' '), 'theme set <name>');
                            const theme = findTheme(name);
                            if (!theme) throw new Error(`No theme like "${name}". Try: theme list`);
                            const direction = (flags.direction as ThemeWipeDirection | 'random' | undefined) ?? 'random';
                            if (direction !== 'random' && !THEME_WIPE_DIRECTIONS.includes(direction)) throw new Error(`--direction: random, ${THEME_WIPE_DIRECTIONS.join(', ')}`);
                            useThemeStore().selectTheme(theme, direction, flags.fast ? 'fast' : 'normal');
                            return `Theme: ${theme.name}`;
                        },
                    },
                    { name: 'next', description: 'Next theme.', run: () => { useThemeStore().cycleThemes(); } },
                    { name: 'dark', description: 'Dark mode.', run: () => { useThemeStore().setDarkMode(true); } },
                    { name: 'light', description: 'Light mode.', run: () => { useThemeStore().setDarkMode(false); } },
                    { name: 'toggle', description: 'Switches light / dark.', run: () => { useThemeStore().toggleTheme(); } },
                    { name: 'reset', description: 'Drops unsaved edits of the current theme.', run: () => { useThemeStore().resetTheme(); return 'Theme edits dropped.'; } },
                    { name: 'export', description: 'Downloads the current theme as JSON.', run: () => { useThemeStore().exportTheme(); } },
                    { name: 'import', description: 'Asks for a theme JSON file.', run: () => useThemeStore().importTheme() },
                    {
                        name: 'json', description: 'Prints the current theme (or one by name) as JSON.', usage: '[name]',
                        complete: (args) => args.length ? [] : themes().map((theme) => theme.name),
                        run: ({ positional }) => positional.length ? findTheme(positional.join(' ')) ?? `No theme like "${positional.join(' ')}"` : useThemeStore().selectedTheme,
                    },
                    {
                        name: 'color', description: 'Lists, reads or sets a colour of the current theme (property or part of it).',
                        usage: '[property] [value] [--variant light|dark] [--reset]', flags: { variant: 'string', reset: 'boolean' },
                        complete: (args) => args.length ? [] : useThemeStore().selectedTheme.colors[useThemeStore().isDarkMode ? 'dark' : 'light'].map((color) => color.property),
                        run: ({ positional, flags }) => {
                            const store = useThemeStore();
                            const variant = variantFlag(flags);
                            const colors = store.selectedTheme.colors[variant];
                            if (!positional.length) return table(colors.map((color) => [color.property, colorLabel(color, variant), color.value]));
                            const query = positional[0]!;
                            const color = colors.find((item) => item.property === query) ?? colors.find((item) => item.property.includes(query) || [item.name, colorLabel(item, variant)].some((name) => normalizeSearch(name) === normalizeSearch(query)));
                            if (!color) throw new Error(`No colour like "${query}" in ${variant}. Try: theme color`);
                            if (flags.reset) { store.resetColor(variant, color.property); return `${color.property} reset: ${color.value}`; }
                            if (positional.length === 1) return `${color.property} (${colorLabel(color, variant)}): ${color.value}`;
                            const value = positional.slice(1).join(' ');
                            const ok = /gradient\(/i.test(value) ? CSS.supports('background-image', value) : CSS.supports('color', value);
                            if (!ok) throw new Error(`Not a valid colour: ${value}`);
                            color.value = value;
                            return `${color.property} (${variant}) = ${value}`;
                        },
                    },
                ],
            },
            {
                name: 'setting', aliases: ['settings'], description: 'UI settings (themeStore.uiSettings).',
                sub: [
                    { name: 'list', description: 'All settings and values.', run: () => {
                        const settings = useThemeStore().uiSettings as unknown as Record<string, unknown>;
                        return table(Object.entries(settings).filter(([key]) => key !== 'colorThemes').map(([key, value]) => [key, formatConsoleValue(value)]));
                    } },
                    {
                        name: 'get', description: 'One setting.', usage: '<key>',
                        complete: (args) => args.length ? [] : Object.keys(useThemeStore().uiSettings),
                        run: ({ positional }) => {
                            const key = need(positional[0], 'setting get <key>');
                            const settings = useThemeStore().uiSettings as unknown as Record<string, unknown>;
                            if (!(key in settings)) throw new Error(`Unknown setting: ${key}`);
                            return settings[key];
                        },
                    },
                    {
                        name: 'set', description: 'Changes a setting (same type as now).', usage: '<key> <value>',
                        complete: (args) => args.length ? (args.length === 1 && typeof (useThemeStore().uiSettings as unknown as Record<string, unknown>)[args[0]!] === 'boolean' ? ['true', 'false'] : []) : Object.keys(useThemeStore().uiSettings),
                        run: ({ positional }) => {
                            const key = need(positional[0], 'setting set <key> <value>');
                            const settings = useThemeStore().uiSettings as unknown as Record<string, unknown>;
                            if (!(key in settings)) throw new Error(`Unknown setting: ${key}`);
                            const value = parseConsoleValue(need(positional.slice(1).join(' '), 'setting set <key> <value>'));
                            if (typeof value !== typeof settings[key]) throw new Error(`${key} is a ${typeof settings[key]}, got ${typeof value}`);
                            settings[key] = value;
                            return `${key} = ${formatConsoleValue(value)}`;
                        },
                    },
                    { name: 'reset', description: 'Default theme and settings (custom themes are deleted).', usage: '--yes', flags: { yes: 'boolean' }, run: ({ flags }) => {
                        if (!flags.yes) throw new Error('This deletes custom themes. Repeat with --yes.');
                        useThemeStore().resetUISettings();
                        return 'Settings reset.';
                    } },
                ],
            },
        // #endregion


        // #region UI
            {
                name: 'popup', description: 'Shows a popup.', usage: '<success|error|warning|info> <message…> [--duration ms]',
                flags: { duration: 'string' },
                complete: (args) => args.length ? [] : POPUP_TYPES,
                run: ({ positional, flags }) => {
                    const type = need(positional[0], 'popup <type> <message>') as T_PopupTypes;
                    if (!POPUP_TYPES.includes(type)) throw new Error(`Type: ${POPUP_TYPES.join(', ')}`);
                    const message = need(positional.slice(1).join(' '), 'popup <type> <message>');
                    const id = pushPopup({ type, message }, flags.duration !== undefined ? { duration: Number(flags.duration) } : {});
                    return `Popup #${id}`;
                },
            },
            {
                name: 'popups', description: 'Visible popups and their history.',
                sub: [
                    { name: 'clear', description: 'Closes every visible popup.', run: () => { clearPopups(); } },
                    { name: 'history', description: 'The latest popups (default 10).', usage: '[count]', run: ({ positional }) =>
                        popupHistory.slice(0, Number(positional[0] ?? 10)).map((popup) => `${new Date(popup.createdAt).toLocaleTimeString(intlLocale())}  ${popup.type.padEnd(7)}  ${popup.message}`).join('\n') || '(empty)' },
                ],
            },
            {
                name: 'open', description: 'Opens a panel or dialog.', usage: `<${OPEN_TARGETS.join('|')}>`,
                complete: (args) => args.length ? [] : OPEN_TARGETS,
                run: ({ positional }) => {
                    const target = need(positional[0], `open <${OPEN_TARGETS.join('|')}>`);
                    const themeStore = useThemeStore();
                    const globalStore = useGlobalStore();
                    switch (target) {
                        case 'settings': themeStore.settingsOpen = true; break;
                        case 'bug': useReportBug().open(); break;
                        case 'history': useVersionHistory().open(); break;
                        case 'runner': useRunner().open(); break;
                        case 'debugger': globalStore.debugOpen = true; break;
                        case 'console': globalStore.debugTab = 'console'; globalStore.debugOpen = true; break;
                        case 'tour': void startAppTour(); break;
                        case 'quick-actions': themeStore.quickActionsCollapsed = false; break;
                        default: throw new Error(`Unknown target: ${target}`);
                    }
                },
            },
            {
                name: 'close', description: 'Closes a panel or dialog.', usage: `<${CLOSE_TARGETS.join('|')}>`,
                complete: (args) => args.length ? [] : CLOSE_TARGETS,
                run: ({ positional }) => {
                    const target = need(positional[0], `close <${CLOSE_TARGETS.join('|')}>`);
                    const themeStore = useThemeStore();
                    switch (target) {
                        case 'settings': themeStore.settingsOpen = false; break;
                        case 'bug': useReportBug().close(); break;
                        case 'history': useVersionHistory().close(); break;
                        case 'runner': useRunner().close(); break;
                        case 'debugger': useGlobalStore().debugOpen = false; break;
                        case 'quick-actions': themeStore.quickActionsCollapsed = true; break;
                        case 'popups': clearPopups(); break;
                        case 'tour': endTutorial(false); break;
                        default: throw new Error(`Unknown target: ${target}`);
                    }
                },
            },
            {
                name: 'tour', description: 'App tour.',
                sub: [
                    { name: 'start', description: 'Starts the app tour.', run: () => { void startAppTour(); } },
                    { name: 'seen', description: 'Tours marked as seen.', run: () => localStorage.getItem('tutorials-seen') ?? '[]' },
                    { name: 'reset', description: 'Forgets the seen tours (the intro is offered again).', run: () => { resetSeenTutorials(); return 'Seen tours forgotten.'; } },
                ],
            },
        // #endregion


        // #region NAVIGATION & APP
            {
                name: 'go', aliases: ['cd'], description: 'Navigates to a route.', usage: '<path>   e.g. go /components/app/themes',
                complete: (args) => args.length ? [] : ['/', ...docsItems.map((item) => item.path).filter((path): path is string => !!path)],
                run: async ({ positional }, ctx) => {
                    const path = need(positional[0], 'go <path>');
                    await ctx.router.push(path.startsWith('/') ? path : `/${path}`);
                    return `⇒ ${ctx.router.currentRoute.value.fullPath}`;
                },
            },
            {
                name: 'routes', description: 'Lists the docs pages (and the current route).',
                run: (_, ctx) => `current: ${ctx.router.currentRoute.value.fullPath}\n\n${table(docsItems.filter((item) => item.path).map((item) => [item.path!, item.title]))}`,
            },
            {
                name: 'lang', aliases: ['language'], description: 'Interface language: list, current, set.',
                sub: [
                    { name: 'list', description: 'All languages (* = current).', run: () =>
                        appLocales().map((item) => `${item.code === appLocale() ? '*' : ' '} ${item.code.padEnd(4)} ${item.name.padEnd(10)} ${item.language}`).join('\n') },
                    { name: 'current', description: 'Current language.', run: () => `${appLocale()} (${appLocaleInfo()?.name})` },
                    {
                        name: 'set', description: 'Switches the language (remembered in a cookie).', usage: '<code>',
                        complete: (args) => args.length ? [] : appLocales().map((item) => item.code),
                        run: async ({ positional }, ctx) => {
                            const code = need(positional[0], 'lang set <code>');
                            if (!await setAppLocale(code)) throw new Error(`Unknown language: ${code}. Try: lang list`);
                            ctx.print(`Language: ${appLocaleInfo()?.name}`, 'success');
                        },
                    },
                ],
            },
            {
                name: 'font', description: 'Interface font and text size: list, current, set, size.',
                sub: [
                    { name: 'list', description: 'All fonts (* = current).', run: () =>
                        APP_FONTS.map((font) => `${font.name === useThemeStore().uiSettings.fontFamily ? '*' : ' '} ${font.name.padEnd(22)} ${font.category}`).join('\n') },
                    { name: 'current', description: 'Current font and text size.', run: () =>
                        `${useThemeStore().uiSettings.fontFamily} · size ×${useThemeStore().uiSettings.fontScale}` },
                    {
                        name: 'set', description: 'Switches the font (saved with the UI settings).', usage: '<name>',
                        complete: (args) => args.length ? [] : APP_FONTS.map((font) => font.name.includes(' ') ? `"${font.name}"` : font.name),
                        run: ({ positional }, ctx) => {
                            const name = need(positional.join(' ').replace(/^"|"$/g, ''), 'font set <name>');
                            const font = APP_FONTS.find((item) => item.name.toLowerCase() === name.toLowerCase());
                            if (!font) throw new Error(`Unknown font: ${name}. Try: font list`);
                            useThemeStore().uiSettings.fontFamily = font.name;
                            ctx.print(`Font: ${font.name}`, 'success');
                        },
                    },
                    {
                        name: 'size', description: `Text size multiplier: ${FONT_SCALES.join(', ')}.`, usage: '<scale>',
                        complete: (args) => args.length ? [] : FONT_SCALES.map(String),
                        run: ({ positional }, ctx) => {
                            const scale = Number(need(positional[0], 'font size <scale>'));
                            if (!FONT_SCALES.includes(scale as typeof FONT_SCALES[number])) throw new Error(`Size must be one of: ${FONT_SCALES.join(', ')}`);
                            useThemeStore().uiSettings.fontScale = scale;
                            ctx.print(`Text size: ×${scale}`, 'success');
                        },
                    },
                ],
            },
            { name: 'reload', description: 'Reloads the page.', run: () => { location.reload(); } },
            {
                name: 'version', description: 'App version and the latest release notes.',
                run: () => `v${APP_VERSION} (${releaseDate(versionHistory[0]!)})\n${versionHistory[0]!.changes.map((change) => `  ${change.type.padEnd(11)} ${changeText(change)}`).join('\n')}`,
            },
            {
                name: 'commands', description: 'Lists the app commands (runner actions); filter with a query.', usage: '[query]',
                run: ({ raw }) => {
                    const list = appCommandList()
                        .map((command) => ({ command, score: raw ? fuzzyScore(raw, [commandTitle(command), command.id, ...(command.keywords ?? [])]) : 0 }))
                        .filter((item) => item.score >= 0)
                        .sort((a, b) => b.score - a.score);
                    return table(list.map(({ command }) => [command.id, commandGroup(command), commandTitle(command)])) || '(no match)';
                },
            },
            {
                name: 'run', description: 'Runs an app command by id (see: commands).', usage: '<id>',
                complete: (args) => args.length ? [] : appCommandList().map((command) => command.id),
                run: async ({ positional }, ctx) => {
                    const { title } = await runAppCommand(need(positional[0], 'run <id>'), { router: ctx.router });
                    return `Ran: ${title}`;
                },
            },
            {
                name: 'storage', description: 'localStorage.',
                sub: [
                    { name: 'list', description: 'Keys and sizes.', run: () => table([['key', 'size'], ...Object.keys(localStorage).sort().map((key) => [key, `${((localStorage.getItem(key)?.length ?? 0) / 1024).toFixed(1)} KB`])]) },
                    { name: 'get', description: 'A stored value (parsed when it is JSON).', usage: '<key>', complete: (args) => args.length ? [] : Object.keys(localStorage), run: ({ positional }) => {
                        const value = localStorage.getItem(need(positional[0], 'storage get <key>'));
                        if (value === null) throw new Error(`No key ${positional[0]}`);
                        return parseConsoleValue(value);
                    } },
                    { name: 'remove', description: 'Removes a key (reload to see the effect on stores).', usage: '<key>', complete: (args) => args.length ? [] : Object.keys(localStorage), run: ({ positional }) => {
                        localStorage.removeItem(need(positional[0], 'storage remove <key>'));
                        return `Removed ${positional[0]}.`;
                    } },
                    { name: 'clear', description: 'Removes everything and reloads.', usage: '--yes', flags: { yes: 'boolean' }, run: ({ flags }) => {
                        if (!flags.yes) throw new Error('This removes every saved store, theme and setting. Repeat with --yes.');
                        localStorage.clear();
                        location.reload();
                    } },
                ],
            },
        // #endregion
    ];
}
