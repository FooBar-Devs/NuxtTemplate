<script setup lang="ts">
    const globalStore = useGlobalStore();
    const isDev = import.meta.dev;

    // #region API TABLES

        const documentedFeatures = [
            { property: 'Stores', description: 'Every registered Pinia store: a read-only tree of its state (depth slider) and an editor per property.', type: 'tab', default: '', required: false },
            { property: 'Field editor', description: 'Text, number, checkbox, JSON tree for objects; null is set by typing JSON. Edits apply to the live store at once.', type: '', default: '', required: false },
            { property: 'Copy JSON', description: "Copies the selected store's state, formatted.", type: 'action', default: '', required: false },
            { property: 'Reset store', description: "Removes the store's saved copy and reloads (every store starts from its initial state).", type: 'action', default: '', required: false },
            { property: 'Clear localStorage', description: 'Removes everything saved (stores, themes, settings, seen tours) and reloads.', type: 'action', default: '', required: false },
            { property: 'Saved size', description: "Size of the store's copy in localStorage.", type: '', default: '', required: false },
            { property: 'Console', description: 'Command line to drive the app: themes, settings, store paths, popups, navigation, storage, JS (see Console).', type: 'tab', default: '', required: false },
            { property: 'Messages', description: 'The last 50 popups with time, filter by type, Clear history.', type: 'tab', default: '', required: false },
        ];

        const documentedState = [
            { property: 'globalStore.debugOpen', description: 'Panel open (not persisted).', type: 'boolean', default: false, required: false },
            { property: 'globalStore.depth', description: 'Expanded levels of the state trees (persisted).', type: 'number', default: '2', required: false },
            { property: 'globalStore.storeSelected', description: 'Id of the selected store (persisted).', type: 'string', default: "'globalStore'", required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'opening', title: 'Opening It' },
        { id: 'features', title: 'Features' },
        { id: 'console', title: 'Console' },
        { id: 'console-commands', title: 'Console Commands' },
        { id: 'custom-commands', title: 'Custom Commands' },
        { id: 'stores', title: 'Your Stores' },
        { id: 'persistence', title: 'Saved State' },
        { id: 'state', title: 'State' },
    ];

    // the built-in console commands, straight from the registry (always in sync); dev only, so the console code stays out of production
    const consoleCommands = (import.meta.dev ? consoleCommandList() : []).map((command) => ({
        method: command.name + (command.usage ? ` ${command.usage}` : ''),
        description: command.description + (command.sub?.length ? ` Subcommands: ${command.sub.map((sub) => sub.name).join(', ')}.` : '') + (command.aliases?.length ? ` Alias: ${command.aliases.join(', ')}.` : ''),
        parameters: [],
        returns: '',
        showReturns: false,
    }));

    const code = {
        console: `theme list
theme set "Star Wars" --direction left; wait 1.2; theme dark
theme color primary "#ff5500" --variant dark
get themeStore.uiSettings
set themeStore.uiSettings.radiusSize 1.5
setting set glassEffect false
popup success "Spremljeno [Ocean]" --duration 2000
go /components/app/themes
repeat 3 "theme next; wait 1.5"
js Object.keys($stores)
storage list`,
        custom: `// anywhere (e.g. a plugin, or a page while mounted)
const unregister = registerConsoleCommand({
    name: 'cart',
    description: 'Shopping cart.',
    sub: [
        { name: 'count', description: 'Items in the cart.', run: () => useCartStore().items.length },
        {
            name: 'add', description: 'Adds an item.', usage: '<id> [--qty n]', flags: { qty: 'string' },
            complete: () => products.map((p) => p.id),          // Tab completion
            run: ({ positional, flags }, ctx) => {
                useCartStore().add(positional[0], Number(flags.qty ?? 1));
                ctx.print('Added.', 'success');
            },
        },
    ],
});`,
        store: `// stores/cartStore.ts: shows up in the debugger once it is used
export const useCartStore = defineStore('cartStore', () => {
    const items = ref<CartItem[]>([]);
    const $reset = () => { items.value = []; };   // optional: setup stores have no reset of their own
    return { items, $reset };
}, {
    persist: { storage: localStorage, pick: ['items'] },   // only what must survive a reload
});`,
        env: `# .env: optional, obfuscates persisted globalStore state (plain JSON without it)
VITE_CODE_ENCRYPTION_KEY=some-key`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Debugger">
            <template #header>
                <b>AppDebugger</b> is a development tool: inspect and edit every Pinia store live, copy or reset its
                state, and read the popup history. It exists only in development builds: app.vue mounts it lazily with
                <b>import.meta.dev</b>, so it and its JSON viewer never reach production.
            </template>

            <DocsArticleSection id="opening" title="Opening It">
                <template #description>
                    The terminal button at the bottom centre, or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> (⌘ on macOS)
                    from anywhere. Escape, the × button or a click outside closes it. It opens above every dialog
                    (z-9000) and below popups and tooltips.
                </template>
                <ButtonsButton v-if="isDev" slim class="w-fit" @click="globalStore.debugOpen = true">
                    <span class="flex-center gap-1"><Icon name="tabler:terminal-2" aria-hidden="true"/> Open the debugger</span>
                </ButtonsButton>
                <p v-else class="text-xs opacity-60">Not available in this build (production).</p>
            </DocsArticleSection>

            <DocsArticleSection id="features" title="Features">
                <template #description>What the panel offers.</template>
                <DocsPropsTable :rows="documentedFeatures" title="Debugger"/>
            </DocsArticleSection>

            <DocsArticleSection id="console" title="Console">
                <template #description>
                    The <b>Console</b> tab is a command line for the app: precise and scriptable where the
                    <NuxtLink to="/components/app/runner" class="underline">runner</NuxtLink> is quick. <b>Tab</b> completes
                    commands, subcommands, theme names, store paths and routes (several candidates open a list: ↑ / ⇓ or Tab
                    put the highlighted one into the line, Enter keeps it, Esc undoes, typing goes on); <b>⇑ / ⇓</b> browse the history (kept
                    between sessions); <b>;</b> chains commands; quotes group words; <b>Ctrl+L</b> clears, <b>Ctrl+C</b>
                    drops the line. The runner runs the same commands with <b>&gt;</b>.
                </template>
                <DocsCodeExample eyebrow="Examples" title="Console session" description="Type help for everything." language="bash">{{ code.console }}</DocsCodeExample>
                <ButtonsButton v-if="isDev" slim class="w-fit" @click="globalStore.debugTab = 'console'; globalStore.debugOpen = true">
                    <span class="flex-center gap-1"><Icon name="tabler:prompt" aria-hidden="true"/> Open the console</span>
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="console-commands" title="Console Commands">
                <template #description>Built-in commands (utils/console/commands.ts); <b>help &lt;command&gt;</b> shows the details.</template>
                <DocsMethodsTable :rows="consoleCommands" title="Commands"/>
            </DocsArticleSection>

            <DocsArticleSection id="custom-commands" title="Custom Commands">
                <template #description>
                    Register your own with <b>registerConsoleCommand</b>: subcommands, flags (<b>--key value</b>,
                    <b>--flag</b>), Tab completion, and a return value that is printed. Throw to print an error.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="registerConsoleCommand" description="Returns the function that removes it." language="typescript">{{ code.custom }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="stores" title="Your Stores">
                <template #description>
                    Stores are listed automatically (Pinia registers a store on its first use). Give a setup store a
                    <b>$reset</b> if code needs to reset it; the debugger's Reset works without one.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="A debuggable store" description="Nothing debugger-specific is needed." language="typescript">{{ code.store }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="persistence" title="Saved State">
                <template #description>
                    Stores persist with pinia-plugin-persistedstate; use <b>pick</b> to save only user choices, never
                    runtime flags (open panels, locks). globalStore is serialised as zipson + AES when
                    <b>VITE_CODE_ENCRYPTION_KEY</b> is set. That key ships in the client bundle: it hides data from casual
                    inspection, it does not protect it.
                </template>
                <DocsCodeExample eyebrow="Config" title=".env" description="See .env.example." language="bash">{{ code.env }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>Debugger state in useGlobalStore.</template>
                <DocsPropsTable :rows="documentedState" title="globalStore"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
