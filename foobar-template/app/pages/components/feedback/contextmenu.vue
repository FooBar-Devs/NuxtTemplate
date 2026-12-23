<script setup lang="ts">
    import type { TabItem } from '~/components/buttons/Tabs.vue';

    // #region DEMO STATE

        const lastAction = ref('-');
        const wrap = ref(true);
        const minimap = ref(false);
        const view = ref<'grid' | 'list' | 'columns'>('grid');
        const locked = ref(true);
        const moreButton = useTemplateRef<HTMLElement>('moreButton');

        const run = (name: string) => () => { lastAction.value = name; };

        // the full demo: every kind of item (built when the menu opens, so the checks show the current state)
        const demoItems = (): ContextMenuItem[] => [
            { label: 'Cut', icon: 'tabler:cut', shortcut: 'Ctrl+X', action: run('Cut') },
            { label: 'Copy', icon: 'tabler:copy', shortcut: 'Ctrl+C', action: run('Copy') },
            { label: 'Paste', icon: 'tabler:clipboard', shortcut: 'Ctrl+V', disabled: true, reason: 'The clipboard is empty', action: run('Paste') },
            { type: 'separator' },
            { type: 'heading', label: 'View' },
            { type: 'checkbox', label: 'Word wrap', checked: wrap.value, shortcut: 'Alt+Z', action: (checked) => { wrap.value = checked; lastAction.value = `Word wrap: ${checked}`; } },
            { type: 'checkbox', label: 'Minimap', checked: minimap.value, action: (checked) => { minimap.value = checked; lastAction.value = `Minimap: ${checked}`; } },
            { type: 'separator' },
            { type: 'radio', label: 'Grid', checked: view.value === 'grid', action: () => { view.value = 'grid'; lastAction.value = 'View: grid'; } },
            { type: 'radio', label: 'List', checked: view.value === 'list', action: () => { view.value = 'list'; lastAction.value = 'View: list'; } },
            { type: 'radio', label: 'Columns', checked: view.value === 'columns', action: () => { view.value = 'columns'; lastAction.value = 'View: columns'; } },
            { type: 'separator' },
            { type: 'submenu', label: 'Export', icon: 'tabler:download', items: [
                { label: 'JSON', icon: 'tabler:braces', action: run('Export JSON') },
                { label: 'CSS variables', icon: 'tabler:brand-css3', action: run('Export CSS') },
                { type: 'submenu', label: 'Image', icon: 'tabler:photo', items: [
                    { label: 'PNG', action: run('Export PNG') },
                    { label: 'SVG', action: run('Export SVG') },
                ] },
            ] },
            { type: 'separator' },
            { label: 'Reset', icon: 'tabler:restore', color: 'warning', action: run('Reset') },
            { label: 'Delete', icon: 'tabler:trash', color: 'error', shortcut: 'Del', disabled: locked.value, reason: 'Unlock the file first', action: run('Delete') },
        ];

        // the same menu from a "⋯" button (a second press closes it)
        const openMore = () => { if (moreButton.value) openContextMenu(moreButton.value, demoItems, { label: 'More actions' }); };

        // the panel-look tab bar of the Integrations example
        const demoTabs = ref(['main.ts', 'App.vue', 'README.md', 'LICENSE']);
        const demoTab = ref<string | number>('main.ts');
        const closeDemoTab = (value: string | number) => { demoTabs.value = demoTabs.value.filter((tab) => tab !== value); };
        const resetDemoTabs = () => { demoTabs.value = ['main.ts', 'App.vue', 'README.md', 'LICENSE']; };
        const extraTabMenu = (tab: TabItem, items: ContextMenuItem[]): ContextMenuItem[] => [
            ...items,
            { type: 'separator' },
            { label: 'Copy name', icon: 'tabler:copy', action: () => { lastAction.value = `Copied ${tab.value}`; } },
        ];

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'v-context-menu', description: 'Directive: right click on the element (or the Menu key / Shift+F10 while it has focus) opens the menu. Pass a function to build the items when it opens; an empty list keeps the browser menu.', parameters: [
                { name: 'value', type: 'ContextMenuItem[] | (() => ContextMenuItem[])', description: 'The items.', required: true, default: '' },
            ], returns: '' },
            { method: 'openContextMenu', description: 'Opens the menu: at the pointer for a mouse event (it also prevents the browser menu), under an element for a button. The same button again closes it.', parameters: [
                { name: 'target', type: 'MouseEvent | HTMLElement', description: 'A contextmenu / click event, or the element to open under.', required: true, default: '' },
                { name: 'items', type: 'ContextMenuItem[] | (() => ContextMenuItem[])', description: 'The items.', required: true, default: '' },
                { name: 'options', type: '{ label?: string }', description: 'Accessible name of the menu.', required: false, default: '{}' },
            ], returns: 'void' },
            { method: 'closeContextMenu', description: 'Closes the menu (it also closes itself on a press outside, Escape, Tab, scrolling, resizing and route changes).', parameters: [
                { name: 'restore', type: 'boolean', description: 'Give the focus back to where it was before the menu opened.', required: false, default: 'true' },
            ], returns: 'void' },
        ];

        const documentedItem = [
            { property: 'type', description: "'action' (default), 'checkbox', 'radio', 'submenu', 'separator' or 'heading'.", type: 'string', default: "'action'", required: false },
            { property: 'label', description: 'Text of the item (also used to jump to it by typing its first letter).', type: 'string', default: '-', required: true },
            { property: 'icon', description: 'Tabler icon in front of the label.', type: 'string', default: '-', required: false },
            { property: 'iconClass', description: 'Classes of the icon, e.g. its own colour (text-UI-confirm-light dark:text-UI-confirm-dark).', type: 'string', default: '-', required: false },
            { property: 'shortcut', description: 'Shown on the right. Only a hint: the app binds the key itself.', type: 'string', default: '-', required: false },
            { property: 'action', description: 'Runs after the menu has closed (focus is back). Checkboxes receive the new state.', type: '() => void | (checked: boolean) => void', default: '-', required: false },
            { property: 'checked', description: 'Checkbox / radio state. Radios next to each other form a group; the caller keeps one checked.', type: 'boolean', default: '-', required: false },
            { property: 'items', description: 'The items of a submenu (it opens on hover, ArrowRight, Enter or Space).', type: 'ContextMenuItem[]', default: '-', required: false },
            { property: 'color', description: 'Meaning of an action: error for destructive, warning for disruptive…', type: "'primary' | 'secondary' | 'confirm' | 'warning' | 'error'", default: '-', required: false },
            { property: 'disabled', description: 'Shown dimmed, skipped by the arrow keys, cannot be run.', type: 'boolean', default: 'false', required: false },
            { property: 'reason', description: 'Tooltip of a disabled item: why it cannot be used.', type: 'string', default: '-', required: false },
            { property: 'hidden', description: 'Left out of the menu (for conditional items); separators that end up at an edge or doubled are dropped.', type: 'boolean', default: 'false', required: false },
        ];

        const keyboardRows = [
            { key: 'Menu / Shift+F10', action: 'Opens the menu of the focused element (the first item gets the focus)' },
            { key: '⇑ ⇓ / Home / End', action: 'Move between items (disabled ones are skipped, it wraps around)' },
            { key: 'Enter / Space', action: 'Run the item, or open its submenu' },
            { key: '⇒ / ⇐', action: 'Open a submenu / back to its parent item' },
            { key: 'a letter', action: 'Jump to the next item that starts with it' },
            { key: 'Escape', action: 'Close the submenu, or the menu (focus goes back)' },
            { key: 'Tab', action: 'Close the menu' },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'items', title: 'Item Types' },
        { id: 'button', title: 'From a Button' },
        { id: 'integrations', title: 'Tabs & Panels' },
        { id: 'keyboard', title: 'Keyboard & Accessibility' },
        { id: 'functions', title: 'Functions' },
        { id: 'item', title: 'ContextMenuItem' },
    ];

    const code = {
        basic: `<div v-context-menu="() => [
    { label: 'Rename', icon: 'tabler:pencil', shortcut: 'F2', action: rename },
    { type: 'separator' },
    { label: 'Delete', icon: 'tabler:trash', color: 'error', action: remove },
]">Right click here</div>`,
        items: `const items = (): ContextMenuItem[] => [
    { label: 'Paste', icon: 'tabler:clipboard', shortcut: 'Ctrl+V', disabled: true, reason: 'The clipboard is empty' },
    { type: 'separator' },
    { type: 'heading', label: 'View' },
    { type: 'checkbox', label: 'Word wrap', checked: wrap.value, action: (checked) => wrap.value = checked },
    { type: 'radio', label: 'Grid', checked: view.value === 'grid', action: () => view.value = 'grid' },
    { type: 'radio', label: 'List', checked: view.value === 'list', action: () => view.value = 'list' },
    { type: 'submenu', label: 'Export', icon: 'tabler:download', items: [
        { label: 'JSON', action: exportJson },
    ] },
    { label: 'Delete', color: 'error', disabled: locked.value, reason: 'Unlock the file first', action: remove },
];`,
        button: `<button ref="more" aria-haspopup="menu" @click="openContextMenu($refs.more, items, { label: 'More actions' })">
    <Icon name="tabler:dots"/>
</button>`,
        tabs: `<!-- closable tabs: Close, Close others, Close to the right -->
<ButtonsTabs v-model="tab" :tabs="files" closable @close="closeFile"/>

<!-- add your own items (or return something else entirely; :menu="false" keeps the browser menu) -->
<ButtonsTabs v-model="tab" :tabs="files" closable @close="closeFile"
    :menu="(tab, items) => [...items, { type: 'separator' }, { label: 'Copy name', action: () => copy(tab.value) }]"/>`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Context Menu">
            <template #header>
                One app-wide <b>context menu</b> for right clicks and "⋯" buttons, with icons, shortcuts, separators,
                headings, checkbox and radio items, submenus, colours and disabled items that say why. Open it with the
                <b>v-context-menu</b> directive or <b>openContextMenu()</b> (useContextMenu); <b>AppContextMenu</b> in
                app.vue renders it above dialogs (z-9500) and keeps it inside the window.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Put <b>v-context-menu</b> on an element. Pass a function so the items are built when the menu opens
                    (they show the current state). Actions run after the menu has closed.
                </template>
                <DocsCodeExample eyebrow="Example" title="v-context-menu" description="Right click the area." language="html">{{ code.basic }}</DocsCodeExample>
                <div tabindex="0" class="flex-center h-24 rounded-lg border border-dashed border-UI-bg-dark/30 dark:border-UI-bg-light/30 text-xs opacity-80 outline-none
                    focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    v-context-menu="() => [
                        { label: 'Rename', icon: 'tabler:pencil', shortcut: 'F2', action: run('Rename') },
                        { type: 'separator' },
                        { label: 'Delete', icon: 'tabler:trash', color: 'error', action: run('Delete') },
                    ]">
                    Right click here (or focus it and press Shift+F10)
                </div>
                <p class="text-xs opacity-60 font-mono">last action: {{ lastAction }}</p>
            </DocsArticleSection>

            <DocsArticleSection id="items" title="Item Types">
                <template #description>
                    Every kind of item in one menu: a disabled item with its reason (hover it), a heading, checkboxes,
                    a radio group, a submenu with a nested submenu, and coloured actions.
                </template>
                <DocsCodeExample eyebrow="Example" title="All item types" description="Right click the area, or use the keyboard." language="typescript">{{ code.items }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <div tabindex="0" class="flex-center grow h-28 rounded-lg border border-dashed border-UI-bg-dark/30 dark:border-UI-bg-light/30 text-xs opacity-80 outline-none
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        v-context-menu="demoItems">
                        Right click here
                    </div>
                    <InputsCheckBox slim v-model="locked" name="contextMenuLocked" label="Locked (Delete disabled)"/>
                </div>
                <p class="text-xs opacity-60 font-mono">last action: {{ lastAction }} · wrap: {{ wrap }} · minimap: {{ minimap }} · view: {{ view }}</p>
            </DocsArticleSection>

            <DocsArticleSection id="button" title="From a Button">
                <template #description>
                    <b>openContextMenu(element, items)</b> opens the menu under a button (above it when there is no room).
                    Pressing the same button again closes it. Give the button <b>aria-haspopup="menu"</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="⋯ button" description="The same menu from a button." language="html">{{ code.button }}</DocsCodeExample>
                <button ref="moreButton" type="button" aria-haspopup="menu" aria-label="More actions" v-tip="'More actions'"
                    class="flex-center size-8 rounded-md cursor-pointer transition-300 outline-none opacity-70 hover:opacity-100 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                        focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    @click="openMore">
                    <Icon name="tabler:dots" class="text-xl" aria-hidden="true"/>
                </button>
            </DocsArticleSection>

            <DocsArticleSection id="integrations" title="Tabs & Panels">
                <template #description>
                    <b>ButtonsTabs</b> has a tab menu: with closable tabs it offers Close, Close others and Close to the right;
                    its <b>menu</b> prop adds items or replaces them. <NuxtLink to="/components/containers/panels" class="underline">ContainersPanels</NuxtLink>
                    uses it for close, split, move to another group (a submenu), maximize and fold, and has the same menu on
                    each group's "⋯" button.
                </template>
                <DocsCodeExample eyebrow="Example" title="Tab menu" description="Right click a tab." language="html">{{ code.tabs }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <div class="grow rounded-md overflow-hidden bg-UI-bg-dark/5 dark:bg-UI-bg-light/5 border border-UI-text-dark/10 dark:border-UI-text-light/10">
                        <ButtonsTabs v-model="demoTab" :tabs="demoTabs" variant="panel" slim closable fill name="docsContextMenuTabs" label="Files"
                            :menu="extraTabMenu" @close="closeDemoTab"/>
                    </div>
                    <ButtonsButton slim outline @click="resetDemoTabs">Reset</ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="keyboard" title="Keyboard & Accessibility">
                <template #description>
                    The menu follows the WAI-ARIA menu pattern: <b>role="menu"</b> with <b>menuitem</b>,
                    <b>menuitemcheckbox</b> / <b>menuitemradio</b> (aria-checked) and submenu items with aria-haspopup and
                    aria-expanded. Disabled items have aria-disabled. When the menu closes, focus goes back where it was.
                </template>
                <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                    <template v-for="row in keyboardRows" :key="row.key">
                        <kbd class="font-mono font-semibold whitespace-nowrap">{{ row.key }}</kbd>
                        <span class="opacity-80">{{ row.action }}</span>
                    </template>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>The directive and useContextMenu's functions (auto-imported).</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="item" title="ContextMenuItem">
                <template #description>Fields of an item (which ones apply depends on its type).</template>
                <DocsPropsTable :rows="documentedItem" title="ContextMenuItem"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
