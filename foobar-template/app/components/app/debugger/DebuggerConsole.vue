<!-- @version-of AppDebugger (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Debugger console: type commands to drive the app (engine: utils/console, state: useConsole).
    // Enter runs · Tab completes (several candidates: a list, ⇑/⇓ or Tab picks, Enter keeps, Esc undoes) ·
    // ⇑/⇓ history · Ctrl+L clears · Ctrl+C drops the line · ; chains commands
    const router = useRouter();

    const draft = ref('');
    const running = ref(false);
    const inputRef = useTemplateRef<HTMLInputElement>('input');
    const logRef = useTemplateRef<HTMLElement>('log');

    // history browsing: index into consoleHistory (null = editing a new line, kept in stash)
    let historyIndex: number | null = null;
    let stash = '';

    if (!consoleLines.length) consolePrint('FooBar console. Type help for the commands, Tab to complete.', 'info');

    async function submit() {
        const line = draft.value;
        draft.value = '';
        historyIndex = null;
        if (!line.trim()) return;
        running.value = true;
        try {
            await consoleRun(line, router);
        } finally {
            running.value = false;
            await nextTick();
            inputRef.value?.focus();
        }
    }

    function browseHistory(step: -1 | 1) {
        const history = consoleHistory.value;
        if (!history.length) return;
        if (historyIndex === null) {
            if (step === 1) return;
            stash = draft.value;
            historyIndex = history.length - 1;
        } else {
            historyIndex += step;
            if (historyIndex >= history.length) { historyIndex = null; draft.value = stash; return; }
            historyIndex = Math.max(0, historyIndex);
        }
        draft.value = history[historyIndex]!;
        nextTick(() => inputRef.value?.setSelectionRange(draft.value.length, draft.value.length));
    }

    // #region COMPLETION LIST

        // candidates of the last Tab; the highlighted one is written into the line right away (focus stays in the field)
        const suggestions = ref<string[]>([]);
        const selected = ref(-1);   // -1: none picked yet (the line has the common prefix)
        let baseLine = '';          // the line before a candidate was put in (Esc goes back to it)
        let replaceFrom = 0;
        const listOpen = computed(() => suggestions.value.length > 0);

        function closeList() {
            suggestions.value = [];
            selected.value = -1;
        }

        function pick(index: number) {
            const count = suggestions.value.length;
            selected.value = (index + count) % count;
            draft.value = applyConsoleCompletion(baseLine, replaceFrom, suggestions.value[selected.value]!);
            nextTick(() => {
                inputRef.value?.setSelectionRange(draft.value.length, draft.value.length);
                document.getElementById(`console-suggestion-${selected.value}`)?.scrollIntoView({ block: 'nearest' });
            });
        }

        // keeps the picked candidate; a store path ending in "." offers its keys at once
        function accept(index = selected.value) {
            if (index >= 0) pick(index);
            closeList();
            if (draft.value.endsWith('.')) complete();
            inputRef.value?.focus();
        }

        function complete() {
            const result = completeConsoleLine(draft.value);
            draft.value = result.line;
            if (result.options.length > 1) {
                baseLine = result.line;
                replaceFrom = result.replaceFrom;
                suggestions.value = result.options;
                selected.value = -1;
            } else {
                closeList();
            }
        }

        // keys while the list is open; true = handled
        function onListKey(event: KeyboardEvent): boolean {
            const count = suggestions.value.length;
            if (event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey)) pick(selected.value + 1);
            else if (event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey)) pick(selected.value < 0 ? count - 1 : selected.value - 1);
            else if (event.key === 'PageDown') pick(Math.min(count - 1, selected.value + 8));
            else if (event.key === 'PageUp') pick(Math.max(0, selected.value - 8));
            else if (event.key === 'Enter' && selected.value >= 0) accept();
            else if (event.key === 'Escape') {
                draft.value = baseLine;
                closeList();
                event.stopPropagation(); // the debugger stays open
            } else {
                // typing (or Enter with nothing picked) closes the list and goes on as usual
                closeList();
                return false;
            }
            event.preventDefault();
            return true;
        }

    // #endregion

    function onKeydown(event: KeyboardEvent) {
        // Tab belongs to the console (completion): the debugger's focus trap must not move focus away
        if (event.key === 'Tab') event.stopPropagation();
        if (listOpen.value && onListKey(event)) return;
        if (event.key === 'Enter') { event.preventDefault(); void submit(); }
        else if (event.key === 'Tab') { event.preventDefault(); complete(); }
        else if (event.key === 'ArrowUp') { event.preventDefault(); browseHistory(-1); }
        else if (event.key === 'ArrowDown') { event.preventDefault(); browseHistory(1); }
        else if (event.ctrlKey && (event.key ?? '').toLowerCase() === 'l') { event.preventDefault(); consoleClear(); }
        else if (event.ctrlKey && (event.key ?? '').toLowerCase() === 'c' && !window.getSelection()?.toString()) {
            event.preventDefault();
            consolePrint(`${draft.value}^C`, 'input');
            draft.value = '';
            historyIndex = null;
        }
    }

    // keep the newest output in view
    watch(() => consoleLines.length, async () => {
        await nextTick();
        logRef.value?.scrollTo({ top: logRef.value.scrollHeight });
    }, { immediate: true });

    // a click on the log focuses the input (not when selecting text to copy)
    const focusInput = () => { if (!window.getSelection()?.toString()) inputRef.value?.focus(); };

    onMounted(() => inputRef.value?.focus());

    const KIND_CLASS: Record<ConsoleLineKind, string> = {
        input:   'text-UI-primary-light dark:text-UI-primary-dark',
        output:  '',
        info:    'opacity-60',
        success: 'text-UI-confirm-light dark:text-UI-confirm-dark',
        warning: 'text-UI-warning-light dark:text-UI-warning-dark',
        error:   'text-UI-error-light dark:text-UI-error-dark',
    };
</script>

<template>
    <div class="flex flex-col grow min-h-0 rounded-lg overflow-hidden font-mono text-xs border
        bg-UI-bg-dark/5 dark:bg-UI-bg-light/5 border-UI-bg-dark/10 dark:border-UI-bg-light/10 text-UI-text-dark dark:text-UI-text-light" @click="focusInput">
        <div ref="log" role="log" aria-live="polite" aria-label="Console output" class="grow min-h-0 overflow-auto p-3 flex flex-col gap-0.5">
            <div v-for="line in consoleLines" :key="line.id" class="whitespace-pre-wrap wrap-break-word leading-relaxed" :class="KIND_CLASS[line.kind]">
                <span v-if="line.kind === 'input'" aria-hidden="true">> </span>{{ line.text }}
            </div>
        </div>

        <div class="relative flex items-center gap-2 px-3 py-2 border-t border-UI-text-dark/15 dark:border-UI-text-light/15">
            <!-- COMPLETION LIST (above the field; mousedown.prevent: clicking keeps the focus in the field) -->
            <div v-if="listOpen" class="absolute bottom-full left-6 mb-1 flex flex-col min-w-48 max-w-[calc(100%-3rem)] rounded-md overflow-hidden
                    border border-UI-text-dark/20 dark:border-UI-text-light/20 bg-UI-bg-light dark:bg-UI-bg-dark shadow-xl" @mousedown.prevent>
                <ul id="console-suggestions" role="listbox" aria-label="Completions" class="max-h-56 overflow-y-auto py-1">
                    <li v-for="(option, index) in suggestions" :id="`console-suggestion-${index}`" :key="option" role="option" :aria-selected="index === selected"
                        class="px-3 py-0.5 cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis"
                        :class="index === selected ? 'bg-UI-primary-light/20 dark:bg-UI-primary-dark/40' : 'hover:bg-UI-text-dark/10 dark:hover:bg-UI-text-light/10'"
                        @click="accept(index)">
                        {{ option }}
                    </li>
                </ul>
                <div class="px-3 py-1 text-2xs opacity-50 border-t border-UI-text-dark/15 dark:border-UI-text-light/15 whitespace-nowrap">
                    {{ suggestions.length }} · Tab / ⇑⇓ pick · Enter keep · Esc undo
                </div>
            </div>

            <span aria-hidden="true" class="text-UI-primary-light dark:text-UI-primary-dark" :class="running && 'animate-pulse'">></span>
            <input ref="input" v-model="draft" type="text" aria-label="Console command" spellcheck="false" autocomplete="off" autocapitalize="off"
                role="combobox" aria-autocomplete="list" :aria-expanded="listOpen" aria-controls="console-suggestions"
                :aria-activedescendant="listOpen && selected >= 0 ? `console-suggestion-${selected}` : undefined"
                placeholder="help" class="grow bg-transparent outline-none placeholder:opacity-40" @keydown="onKeydown" @blur="closeList"/>
            <span class="opacity-40 whitespace-nowrap hidden sm:inline">Tab · ⇑⇓ · Ctrl+L</span>
        </div>
    </div>
</template>
