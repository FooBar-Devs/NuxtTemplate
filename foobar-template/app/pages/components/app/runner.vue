<script setup lang="ts">
    const runner = useRunner();

    // a page command, registered while this page is open (shows up in the runner under "Ova stranica")
    const hellos = ref(0);
    const unregister = registerAppCommands([{
        id: 'docs.runner-demo', group: 'Ova stranica', icon: 'tabler:hand-stop', title: 'Pozdrav iz dokumentacije',
        subtitle: () => `Pokrenuto ${hellos.value}×`, keywords: ['demo', 'hello'],
        run: () => { hellos.value++; pushPopup({ type: 'success', message: 'Pozdrav iz [dokumentacije]!' }); },
    }]);
    onUnmounted(unregister);

    // #region API TABLES

        const documentedCommand = [
            { property: 'id', description: 'Unique id; also "run <id>" in the console and the key of the recent list.', type: 'string', default: '', required: true },
            { property: 'title', description: 'Shown and searched. A function for translated or state-dependent titles (() => translate(\'…\')).', type: 'string | () => string', default: '', required: true },
            { property: 'subtitle', description: 'Second line, also searched.', type: 'string | () => string', default: 'undefined', required: false },
            { property: 'icon', description: 'Tabler icon.', type: 'string', default: '', required: true },
            { property: 'group', description: 'Section in the results; a function to follow the language.', type: 'string | () => string', default: '', required: true },
            { property: 'keywords', description: 'Extra search words: synonyms, English terms.', type: 'string[]', default: '[]', required: false },
            { property: 'shortcut', description: 'Hint on the right (e.g. Ctrl+Shift+D).', type: 'string', default: 'undefined', required: false },
            { property: 'when', description: 'Listed only while it returns true.', type: '() => boolean', default: 'undefined', required: false },
            { property: 'run', description: 'The action; the runner is already closed when it runs. Errors become a popup.', type: '(ctx: { router }) => unknown', default: '', required: true },
        ];

        const documentedFunctions = [
            { method: 'useRunner', description: 'Shared open state of AppRunner.', parameters: [], returns: '{ visible, open, close, toggle }' },
            { method: 'registerAppCommands', description: 'Adds commands (e.g. while a page is mounted); returns the function that removes them.', parameters: [
                { name: 'commands', type: 'AppCommand[]', description: 'Commands to add.', required: true, default: '' },
            ], returns: '() => void' },
            { method: 'appCommandList', description: 'Every available command (built-ins from utils/commands.ts included).', parameters: [], returns: 'AppCommand[]' },
            { method: 'runAppCommand', description: 'Runs a command by id (what the console\'s run does).', parameters: [
                { name: 'id', type: 'string', description: 'Command id.', required: true, default: '' },
                { name: 'ctx', type: '{ router }', description: 'Context passed to run.', required: true, default: '' },
            ], returns: 'Promise<{ command, title }>' },
            { method: 'fuzzyScore', description: 'Search score of a query in fields (accent-insensitive; -1 = no match). Also usable on its own.', parameters: [
                { name: 'query', type: 'string', description: 'Typed text; every word must match.', required: true, default: '' },
                { name: 'fields', type: 'string[]', description: 'Texts to search, the first counts most.', required: true, default: '' },
            ], returns: 'number' },
            { method: 'calculate', description: 'Safe calculator (no eval): + - * / % ^, parentheses, sqrt, sin, log, pi…', parameters: [
                { name: 'expression', type: 'string', description: 'e.g. 2*(3+4)^2', required: true, default: '' },
            ], returns: 'number | null' },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'searching', title: 'Searching' },
        { id: 'modes', title: 'Calculator & Console' },
        { id: 'commands', title: 'Adding Commands' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'command-type', title: 'AppCommand' },
        { id: 'functions', title: 'Functions' },
    ];

    const code = {
        builtIn: `// utils/commands.ts: always available
{
    id: 'settings.toggle', group: 'Aplikacija', icon: 'tabler:settings',
    title: () => themeStore.settingsOpen ? 'Zatvori postavke' : 'Otvori postavke',
    keywords: ['postavke', 'settings', 'opcije'],
    run: () => { themeStore.settingsOpen = !themeStore.settingsOpen; },
},`,
        page: `// a page or component: only while it is mounted
const unregister = registerAppCommands([{
    id: 'editor.save', group: 'Uređivač', icon: 'tabler:device-floppy', title: 'Spremi',
    shortcut: 'Ctrl+S', run: save,
}]);
onUnmounted(unregister);`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Runner">
            <template #header>
                <b>AppRunner</b> is a search bar for the whole app, like Spotlight or KRunner: press
                <kbd>Ctrl</kbd>+<kbd>K</kbd> (⌘K) or the search quick action, type a few letters, press Enter. It finds
                actions, themes and pages, calculates, and in development runs console commands.
            </template>

            <DocsArticleSection id="searching" title="Searching">
                <template #description>
                    Results come from the <b>app commands</b>, every <b>theme</b> and every <b>docs page</b>, ranked
                    together and grouped. Matching ignores case and accents ("cvjece" finds "cvijeće") and tolerates
                    letters in between ("pstvk" finds "postavke"). An empty search shows the recent results and all
                    commands.
                </template>
                <ButtonsButton slim class="w-fit" @click="runner.open()">
                    <span class="flex-center gap-1"><Icon name="tabler:search" aria-hidden="true"/> Open the runner</span>
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="modes" title="Calculator & Console">
                <template #description>
                    A calculation (<b>2*21</b>, or anything after <b>=</b>, e.g. <b>= sqrt(2)</b>) shows the result
                    first; Enter copies it. In development, a query starting with <b>&gt;</b> runs a
                    <NuxtLink to="/components/app/debugger" class="underline">console</NuxtLink> command
                    (<b>&gt; theme set Matrix</b>) and shows its output as a popup.
                </template>
            </DocsArticleSection>

            <DocsArticleSection id="commands" title="Adding Commands">
                <template #description>
                    Built-in commands live in <b>utils/commands.ts</b>. Pages and components can add their own while
                    they are mounted: this page adds "Pozdrav iz dokumentacije" (open the runner and type "pozdrav",
                    ran {{ hellos }}×).
                </template>
                <DocsCodeExample eyebrow="Pattern" title="Built-in command" description="State-dependent title." language="typescript">{{ code.builtIn }}</DocsCodeExample>
                <DocsCodeExample eyebrow="Pattern" title="Page command" description="Removed again on unmount." language="typescript">{{ code.page }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the runner does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The field is a <b>combobox</b> controlling a <b>listbox</b>; the highlighted result is announced through <b>aria-activedescendant</b>, focus stays in the field.</li>
                    <li>⇑ / ⇓ (PageUp / PageDown) move, Enter runs, Escape closes and returns focus; Tab stays inside the dialog.</li>
                    <li>The search quick action has <b>aria-haspopup="dialog"</b> and shows the shortcut in its tooltip.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="command-type" title="AppCommand">
                <template #description>One command (useCommands).</template>
                <DocsPropsTable :rows="documentedCommand" title="AppCommand"/>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>useCommands and utils/search (auto-imported).</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
