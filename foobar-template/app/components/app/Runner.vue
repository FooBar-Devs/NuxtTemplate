<!-- @version 1.1.1 (AppRunner, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Runner (Spotlight / KRunner style): Ctrl+K or the search quick action. Finds app commands, themes and docs pages,
    // calculates ("= 2*21" or just "2*21"), and in development runs console commands ("> theme set Matrix").
    const router = useRouter();
    const themeStore = useThemeStore();
    const { visible, close, toggle } = useRunner();
    const { t } = useI18n();

    type RunnerResult = {
        id: string;             // stable: remembered in the recent list
        group: string;
        title: string;
        subtitle?: string;
        icon: string;
        hint?: string;          // right side (shortcut, "trenutna", …)
        score: number;
        run: () => unknown;
    };

    const query = ref('');
    const active = ref(0);
    const panelRef = useTemplateRef<HTMLElement>('panel');
    const inputRef = useTemplateRef<HTMLInputElement>('input');

    useDialog(panelRef, visible, close, { initialFocus: () => inputRef.value });

    // Ctrl+K / ⌘K from anywhere
    useEventListener(window, 'keydown', (event: KeyboardEvent) => {
        if ((event.key ?? '').toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
        event.preventDefault();
        toggle();
    });

    // a fresh search every time
    watch(visible, (isOpen) => { if (isOpen) { query.value = ''; active.value = 0; } });

    // the last results run, newest first (shown for an empty query)
    const recent = useLocalStorage<string[]>('runner-recent', []);
    const RECENT_SIZE = 5;

    // #region RESULTS

        const GROUP_LIMIT = 6;
        const TOTAL_LIMIT = 40;

        function commandResults(text: string): RunnerResult[] {
            return appCommandList().map((command) => {
                const title = commandTitle(command);
                const subtitle = commandSubtitle(command);
                return {
                    id: `command:${command.id}`, group: commandGroup(command), title, subtitle, icon: command.icon, hint: command.shortcut,
                    score: text ? fuzzyScore(text, [title, subtitle, commandGroup(command), ...(command.keywords ?? []), command.id]) : 0,
                    run: () => command.run({ router }),
                };
            });
        }

        function themeResults(text: string): RunnerResult[] {
            return allColorThemes(themeStore.uiSettings.colorThemes).map((theme) => ({
                id: `theme:${theme.name}`, group: t('runner.groups.themes'), title: theme.name, subtitle: t('runner.selectTheme'), icon: 'tabler:palette',
                hint: theme.name === themeStore.selectedTheme.name ? t('common.current') : undefined,
                score: fuzzyScore(text, [theme.name, 'tema theme boje']) * 0.9,
                run: () => themeStore.selectTheme(theme),
            }));
        }

        function pageResults(text: string): RunnerResult[] {
            return [{ title: t('runner.home'), description: t('runner.homeDescription'), path: '/', icon: 'tabler:home' }, ...docsItems]
                .filter((item) => item.path)
                .map((item) => ({
                    id: `page:${item.path}`, group: t('runner.groups.pages'), title: item.title, subtitle: item.path, icon: item.icon,
                    hint: router.currentRoute.value.path === item.path ? t('runner.opened') : undefined,
                    score: fuzzyScore(text, [item.title, item.path, item.description, 'stranica dokumentacija docs page']) * 0.85,
                    run: () => router.push(item.path!),
                }));
        }

        function calcResult(text: string): RunnerResult[] {
            if (!looksLikeMath(text)) return [];
            const expression = text.trim().replace(/^=/, '');
            const value = calculate(expression);
            if (value === null) return [];
            const formatted = formatNumber(value);
            return [{
                id: 'calc', group: t('runner.groups.calc'), title: `= ${formatted}`, subtitle: t('runner.calcHint', { expression: expression.trim() }), icon: 'tabler:calculator', score: Infinity,
                run: async () => {
                    await navigator.clipboard.writeText(String(value));
                    pushPopup({ type: 'success', message: t('runner.copied', { value: formatted }) });
                },
            }];
        }

        // development: "> command" runs in the debugger console; the output comes back as a popup
        function consoleResult(text: string): RunnerResult[] {
            if (!import.meta.dev || !text.startsWith('>')) return [];
            const line = text.slice(1).trim();
            return [{
                id: 'console', group: t('runner.groups.console'), title: line ? `› ${line}` : t('runner.consoleEmpty'), subtitle: t('runner.consoleHint'),
                icon: 'tabler:prompt', score: Infinity,
                run: async () => {
                    if (!line) { useGlobalStore().debugTab = 'console'; useGlobalStore().debugOpen = true; return; }
                    const output: Array<{ text: string; kind: ConsoleLineKind }> = [];
                    const ok = await consoleRun(line, router, (text, kind) => output.push({ text, kind }));
                    const error = output.find((item) => item.kind === 'error');
                    const last = output.at(-1);
                    if (!ok && error) pushPopup({ type: 'error', message: error.text.slice(0, 200) });
                    else if (last) pushPopup({ type: 'info', message: last.text.split('\n').slice(0, 4).join(' · ').slice(0, 200) });
                    else pushPopup({ type: 'success', message: t('runner.consoleDone', { line: line.slice(0, 80) }) });
                },
            }];
        }

        const results = computed<RunnerResult[]>(() => {
            const text = query.value.trim();

            if (!text) {
                // recent first, then every command by group
                const commands = commandResults('');
                const everything = [...commands, ...themeResults(''), ...pageResults('')];
                const recentResults = recent.value
                    .map((id) => everything.find((result) => result.id === id))
                    .filter((result): result is RunnerResult => !!result)
                    .map((result) => ({ ...result, group: t('runner.groups.recent') }));
                const recentIds = new Set(recentResults.map((result) => result.id));
                return [...recentResults, ...commands.filter((result) => !recentIds.has(result.id))];
            }

            const special = [...consoleResult(text), ...calcResult(text)];
            if (text.startsWith('>')) return special;

            const ranked = [...commandResults(text), ...themeResults(text), ...pageResults(text)]
                .filter((result) => result.score >= 0)
                .sort((a, b) => b.score - a.score);
            // with a real substring match (≥ ~600 per word, also in keywords) scattered letter matches are noise
            const best = ranked[0]?.score ?? 0;
            if (best >= 500) ranked.splice(0, ranked.length, ...ranked.filter((result) => result.score >= best * 0.25));

            // groups in the order of their best result, a few results each
            const perGroup = new Map<string, number>();
            const limited = ranked.filter((result) => {
                const count = perGroup.get(result.group) ?? 0;
                perGroup.set(result.group, count + 1);
                return count < GROUP_LIMIT;
            });
            const order = [...new Set(limited.map((result) => result.group))];
            return [...special, ...limited.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group))].slice(0, TOTAL_LIMIT);
        });

        // results with their flat index, grouped for rendering
        const groups = computed(() => {
            const list: Array<{ name: string; items: Array<RunnerResult & { index: number }> }> = [];
            results.value.forEach((result, index) => {
                let group = list.at(-1);
                if (group?.name !== result.group) list.push(group = { name: result.group, items: [] });
                group.items.push({ ...result, index });
            });
            return list;
        });

    // #endregion

    // #region KEYBOARD & RUN

        watch(query, () => { active.value = 0; });
        watch(active, (index) => nextTick(() => document.getElementById(`runner-option-${index}`)?.scrollIntoView({ block: 'nearest' })));

        function move(step: number) {
            const count = results.value.length;
            if (count) active.value = (active.value + step + count) % count;
        }

        async function runResult(result: RunnerResult | undefined) {
            if (!result) return;
            close();
            if (!['calc', 'console'].includes(result.id))
                recent.value = [result.id, ...recent.value.filter((id) => id !== result.id)].slice(0, RECENT_SIZE);
            await nextTick(); // the dialog has given focus back before the action opens something else
            try {
                await result.run();
            } catch (error) {
                pushPopup({ type: 'error', message: error instanceof Error ? error.message : String(error) });
            }
        }

        function onKeydown(event: KeyboardEvent) {
            if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
            else if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
            else if (event.key === 'PageDown') { event.preventDefault(); move(5); }
            else if (event.key === 'PageUp') { event.preventDefault(); move(-5); }
            else if (event.key === 'Enter') { event.preventDefault(); void runResult(results.value[active.value]); }
        }

    // #endregion

    const placeholder = computed(() => import.meta.dev ? t('runner.placeholderDev') : t('runner.placeholder'));
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click outside the panel closes -->
        <div v-if="visible" class="fixed inset-0 z-2000 flex justify-center items-start px-4 pt-[12vh] backdrop-blur-sm bg-UI-bg-dark/30 dark:bg-UI-bg-dark/50"
            @click.self="close">

            <div ref="panel" role="dialog" aria-modal="true" :aria-label="$t('actions.search.label')"
                class="flex flex-col w-full max-w-xl max-h-[70vh] rounded-xl overflow-hidden shadow-2xl border
                    bg-UI-bg-light/90 dark:bg-UI-bg-dark/90 backdrop-blur-md border-UI-bg-dark/15 dark:border-UI-bg-light/15
                    text-UI-text-dark dark:text-UI-text-light">

                <!-- SEARCH FIELD -->
                <div class="flex items-center gap-3 px-4 min-h-14 border-b border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                    <Icon name="tabler:search" aria-hidden="true" class="text-xl shrink-0 opacity-60"/>
                    <input ref="input" v-model="query" type="text" role="combobox" aria-autocomplete="list" aria-expanded="true"
                        aria-controls="runner-results" :aria-activedescendant="results.length ? `runner-option-${active}` : undefined"
                        :placeholder="placeholder" spellcheck="false" autocomplete="off"
                        class="grow bg-transparent outline-none text-base placeholder:opacity-50" @keydown="onKeydown"/>
                    <kbd class="text-2xs opacity-60">Esc</kbd>
                </div>

                <!-- RESULTS -->
                <div id="runner-results" role="listbox" :aria-label="$t('runner.results')" class="overflow-y-auto py-2">
                    <template v-for="group in groups" :key="group.name">
                        <div role="presentation" class="px-4 pt-2 pb-1 text-2xs font-semibold uppercase tracking-wider opacity-50">{{ group.name }}</div>
                        <div v-for="item in group.items" :id="`runner-option-${item.index}`" :key="item.id" role="option" :aria-selected="item.index === active"
                            class="flex items-center gap-3 mx-2 px-3 py-2 rounded-lg cursor-pointer"
                            :class="item.index === active ? 'bg-UI-primary-light text-UI-text-light dark:bg-UI-primary-dark dark:text-UI-text-dark' : ''"
                            @mousemove="active = item.index" @click="runResult(item)">
                            <Icon :name="item.icon" aria-hidden="true" class="text-lg shrink-0"/>
                            <span class="flex flex-col min-w-0 grow">
                                <span class="text-sm truncate">{{ item.title }}</span>
                                <span v-if="item.subtitle" class="text-xs truncate opacity-70">{{ item.subtitle }}</span>
                            </span>
                            <span v-if="item.hint" class="text-2xs shrink-0 opacity-70">{{ item.hint }}</span>
                            <Icon v-if="item.index === active" name="tabler:corner-down-left" aria-hidden="true" class="shrink-0 opacity-80"/>
                        </div>
                    </template>
                    <p v-if="!results.length" class="px-4 py-6 text-sm text-center opacity-60">{{ $t('runner.noResults', { query }) }}</p>
                </div>

                <!-- FOOTER -->
                <div class="flex items-center gap-4 px-4 py-2 text-2xs opacity-60 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                    <span><kbd>⇑</kbd> <kbd>⇓</kbd> {{ $t('runner.keySelect') }}</span>
                    <span><kbd>Enter</kbd> {{ $t('runner.keyRun') }}</span>
                    <span><kbd>Esc</kbd> {{ $t('runner.keyClose') }}</span>
                    <span class="ml-auto"><kbd>Ctrl</kbd>+<kbd>K</kbd></span>
                </div>
            </div>
        </div>
    </Transition>
</template>
