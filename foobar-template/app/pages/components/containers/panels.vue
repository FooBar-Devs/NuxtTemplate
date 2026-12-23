<script setup lang="ts">
    // #region DEMO
        const demoPanels: PanelDefinition[] = [
            { id: 'files', title: 'Files', icon: 'tabler:files' },
            { id: 'outline', title: 'Outline', icon: 'tabler:list-tree' },
            { id: 'editor', title: 'Editor', icon: 'tabler:file-code' },
            { id: 'notes', title: 'Notes', icon: 'tabler:notes', closable: true },
            { id: 'terminal', title: 'Terminal', icon: 'tabler:terminal-2', iconClass: 'text-UI-confirm-light dark:text-UI-confirm-dark' },
            { id: 'settings', title: 'Settings', icon: 'tabler:settings', closable: true },
        ];

        // files + outline stacked on the left, the editor with notes on the right, the terminal under them
        const demoLayout = (): PanelsNode => panelsSplit('row', [
            panelsSplit('column', [panelsGroup(['files']), panelsGroup(['outline'])]),
            panelsSplit('column', [panelsGroup(['editor', 'notes']), panelsGroup(['terminal', 'settings'])], [0.65, 0.35]),
        ], [0.28, 0.72]);

        const startLayout = demoLayout();
        const layout = ref<PanelsNode | null>(demoLayout());
        const panelsRef = useTemplateRef<{ open: (id: string) => void; reset: () => void; isOpen: (id: string) => boolean }>('panelsRef');
        const slim = ref(true);
        const editable = ref(false);

        // panels that are closed, to open them again
        const closedPanels = computed(() => demoPanels.filter((panel) => !panelsGroupOf(layout.value, panel.id)));

        // content with state: it must survive moving the tab, splitting and maximizing
        const editorText = ref('// Drag this tab onto another group, or onto an edge to split.\n// What you type here stays.\n');
        const notes = ref<Record<string, string>>({}); // per copy of the notes panel (editable)
        const terminalLines = ref<string[]>(['$ npm run dev', 'Nuxt ready on http://localhost:3000']);
        const command = ref('');
        const runCommand = () => {
            if (!command.value.trim()) return;
            terminalLines.value.push(`$ ${command.value}`, `${command.value.split(' ')[0]}: command not found`);
            command.value = '';
        };
        const files = ['app.vue', 'nuxt.config.ts', 'components/', 'pages/', 'utils/'];
        const selectedFile = ref('app.vue');
        const counter = ref(0);
    // #endregion


    // #region CODE
        const basicExample =
`<script setup lang="ts">
    const panels: PanelDefinition[] = [
        { id: 'files', title: 'Files', icon: 'tabler:files' },
        { id: 'editor', title: 'Editor', icon: 'tabler:file-code' },
        { id: 'terminal', title: 'Terminal', icon: 'tabler:terminal-2', closable: true },
    ];

    // optional: the starting layout (without it every panel is in one group)
    const layout = ref<PanelsNode | null>(panelsSplit('row', [
        panelsGroup(['files']),
        panelsSplit('column', [panelsGroup(['editor']), panelsGroup(['terminal'])], [0.7, 0.3]),
    ], [0.3, 0.7]));
<\/script>

<template>
    <div class="h-96">
        <ContainersPanels v-model:layout="layout" :panels="panels" storage-key="my-app-panels" slim>
            <template #files> … </template>
            <template #editor> … </template>
            <template #terminal> … </template>
        </ContainersPanels>
    </div>
</template>`;

        const apiExample =
`const panels = useTemplateRef('panels');

panels.value.open('terminal');           // shows it (adds it back to the first group when closed)
panels.value.open('terminal', groupId);  // into a given group
panels.value.close('terminal');          // removes it from the layout (emits close)
panels.value.isOpen('terminal');         // true / false
panels.value.reset();                    // the defaultLayout (or every panel in one group)`;

        const editableExample =
`<!-- every panel can be closed, added again (+ in a tab bar) and opened more than once (Duplicate) -->
<ContainersPanels v-model:layout="layout" :panels="panels" :default-layout="startLayout" editable slim>
    <!-- one slot per panel id; a copy renders it again, panel.id tells them apart ("notes", "notes~2"…) -->
    <template #notes="{ panel }">
        <InputsTextArea v-model="notes[panel.id]" :name="panel.id" label="Notes"/>
    </template>
</ContainersPanels>`;

        const layoutExample =
`// the layout is plain JSON: groups (tabs + the shown one) inside splits (row / column + relative sizes)
{
    type: 'split', id: 'split-1', direction: 'row', sizes: [0.3, 0.7],
    children: [
        { type: 'group', id: 'group-1', tabs: ['files'], active: 'files' },
        { type: 'split', id: 'split-2', direction: 'column', sizes: [0.7, 0.3], children: [
            { type: 'group', id: 'group-2', tabs: ['editor', 'notes'], active: 'editor' },
            { type: 'group', id: 'group-3', tabs: ['terminal'], active: 'terminal', collapsed: true },
        ] },
    ],
}`;
    // #endregion


    // #region API TABLES
        const documentedProps = [
            { property: 'panels', description: 'The panels: { id, title, icon?, iconClass?, tip?, closable? } (iconClass: classes of the tab\'s icon, e.g. its own colour). The content of each is the slot with the same name as its id.', type: 'PanelDefinition[]', default: '[]', required: false },
            { property: 'v-model:layout', description: 'The layout tree (splits and groups, plain JSON). Updated after every change (resizing: when the drag ends). Without it every panel starts in one group.', type: 'PanelsNode | null', default: 'undefined', required: false },
            { property: 'defaultLayout', description: 'The layout reset() and the Reset menu item go back to, and the starting layout when none is bound or stored.', type: 'PanelsNode', default: 'undefined (every panel in one group)', required: false },
            { property: 'editable', description: 'The user edits which panels are open: every panel can be closed, a + button in each tab bar adds a closed panel or another copy of an open one, a tab\'s menu has Duplicate and Add, and a right click beside the tabs opens a menu with Add, Maximize and Reset. Copies get the ids "<id>~2", "<id>~3"… and the title "Title (2)".', type: 'boolean', default: false, required: false },
            { property: 'storageKey', description: 'Remembers the layout in localStorage under this key (used when no layout is bound).', type: 'string', default: "''", required: false },
            { property: 'slim', description: 'Compact tab headers: 28px instead of 36px.', type: 'boolean', default: false, required: false },
            { property: 'minSize', description: 'Smallest width / height of a group in px while resizing. -1 (any negative value) = the height of a group header (28px slim / 36px + its border, following the text size), so a group can be dragged down to just its header.', type: 'number', default: 120, required: false },
            { property: 'name', description: 'Id prefix for tabs and panels (generated when empty).', type: 'string', default: "''", required: false },
            { property: 'label', description: 'Accessible name of the whole panels area (role="region").', type: 'string', default: "''", required: false },
        ];

        const documentedEvents = [
            { method: 'update:layout', description: 'The new layout (v-model:layout).', parameters: [
                { name: 'layout', type: 'PanelsNode | null', description: 'The whole layout; null when every panel is closed.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'close', description: 'A panel was closed (its tab close button, Delete, or close()).', parameters: [
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
            ], returns: 'void' },
        ];

        const documentedSlots = [
            { name: '<panel id>', description: 'Content of that panel (props: panel). Rendered once and kept while it is open, closed or moved. With editable it renders once per copy: panel.id is "<id>", "<id>~2"…, so key the state of a copy by it.' },
            { name: 'empty', description: 'Shown when every panel is closed (with editable, the default content has a Reset button).' },
        ];

        const documentedMethods = [
            { method: 'open', description: 'Shows a panel: adds it back when closed (to the given group or the first one) and selects its tab.', parameters: [
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
                { name: 'groupId', type: 'string', description: 'Group to add it to when closed.', required: false, default: 'first group' },
            ], returns: 'void' },
            { method: 'close', description: 'Removes a panel from the layout and emits close. Its content is kept (hidden).', parameters: [
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'isOpen', description: 'Whether a panel is in the layout.', parameters: [
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
            ], returns: 'boolean' },
            { method: 'reset', description: 'Back to defaultLayout (or every panel in one group), nothing maximized.', parameters: [], returns: 'void' },
        ];

        const documentedUtils = [
            { method: 'panelsGroup', description: 'A group of panels; the first one is shown unless active is given.', parameters: [
                { name: 'tabs', type: 'string[]', description: 'Panel ids.', required: true, default: '' },
                { name: 'active', type: 'string', description: 'Shown panel.', required: false, default: 'tabs[0]' },
            ], returns: 'PanelsGroupNode' },
            { method: 'panelsSplit', description: 'A split of nodes side by side (row) or stacked (column).', parameters: [
                { name: 'direction', type: "'row' | 'column'", description: 'Direction.', required: true, default: '' },
                { name: 'children', type: 'PanelsNode[]', description: 'Groups or splits.', required: true, default: '' },
                { name: 'sizes', type: 'number[]', description: 'Relative sizes.', required: false, default: 'equal' },
            ], returns: 'PanelsSplitNode' },
            { method: 'panelsGroupOf', description: 'The group that holds a panel (undefined when closed).', parameters: [
                { name: 'layout', type: 'PanelsNode | null', description: 'The layout.', required: true, default: '' },
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
            ], returns: 'PanelsGroupNode | undefined' },
            { method: 'panelsBaseId', description: 'The panel a copy shows ("notes~2" ⇒ "notes"); a panel\'s own id stays as it is.', parameters: [
                { name: 'panelId', type: 'string', description: 'Id of a panel or a copy.', required: true, default: '' },
            ], returns: 'string' },
            { method: 'panelsCopies', description: 'The copies in a layout whose panel exists.', parameters: [
                { name: 'layout', type: 'PanelsNode | null', description: 'The layout.', required: true, default: '' },
                { name: 'panelIds', type: 'string[]', description: 'Ids of the panels that exist.', required: true, default: '' },
            ], returns: 'string[]' },
            { method: 'panelsNextCopy', description: 'The id of the next copy of a panel (the first free "<id>~n", from 2).', parameters: [
                { name: 'layout', type: 'PanelsNode | null', description: 'The layout.', required: true, default: '' },
                { name: 'panelId', type: 'string', description: 'Id of the panel.', required: true, default: '' },
            ], returns: 'string' },
            { method: 'panelsMovePanel', description: 'Moves a panel into a group (center) or into a new group on one of its edges. Pure: returns a new layout.', parameters: [
                { name: 'layout', type: 'PanelsNode | null', description: 'The layout.', required: true, default: '' },
                { name: 'panelId', type: 'string', description: 'Panel to move.', required: true, default: '' },
                { name: 'groupId', type: 'string', description: 'Target group.', required: true, default: '' },
                { name: 'drop', type: "'center' | 'left' | 'right' | 'top' | 'bottom'", description: 'Where.', required: true, default: '' },
            ], returns: 'PanelsNode | null' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'interactions', title: 'Interactions' },
            { id: 'editable', title: 'Editable Panels' },
            { id: 'layout', title: 'Layout & Persistence' },
            { id: 'methods', title: 'Methods' },
            { id: 'accessibility', title: 'Accessibility' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'props', title: 'Props' },
            { id: 'utils', title: 'Layout Helpers' },
        ];
    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersPanels">
            <template #header>
                <b>ContainersPanels</b> is a dockable panel layout like the editor groups of VS Code and the areas of
                Blender. Panels sit in groups of tabs; drag a tab to reorder it, onto another group to merge it, or onto
                a group's edge to split. Drag the lines between groups to resize, fold stacked groups and maximize one
                with <b>Ctrl+Space</b>. Panels never become separate windows. Each panel's content is rendered once and
                moved with its tab, so it keeps its state.
            </template>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Type in the editor, then move its tab around: the text stays. Try a group's edges while dragging, the
                    lines between groups, the chevron on stacked groups and the maximize button.
                </template>

                <div class="flex flex-wrap items-center gap-2">
                    <InputsCheckBox v-model="slim" slim name="panelsSlim" label="Slim"/>
                    <InputsCheckBox v-model="editable" slim name="panelsEditable" label="Editable"/>
                    <ButtonsButton slim outline color="warning" @click="panelsRef?.reset()">Reset (default layout)</ButtonsButton>
                    <ButtonsButton slim outline @click="layout = panelsGroup(demoPanels.map((panel) => panel.id))">All in one group</ButtonsButton>
                    <span v-if="closedPanels.length" class="text-xs opacity-70 ml-2">Open again:</span>
                    <ButtonsButton v-for="panel in closedPanels" :key="panel.id" slim outline @click="panelsRef?.open(panel.id)">
                        <span class="flex-center gap-1"><Icon :name="panel.icon ?? 'tabler:app-window'" aria-hidden="true"/> {{ panel.title }}</span>
                    </ButtonsButton>
                </div>

                <div class="relative h-120 rounded-lg overflow-hidden border border-UI-bg-dark/10 dark:border-UI-bg-light/10 shadow-dark dark:shadow-light">
                    <ContainersBGEffect/>
                    <ContainersPanels ref="panelsRef" v-model:layout="layout" :min-size="-1" :panels="demoPanels" :slim="slim" :editable="editable" :default-layout="startLayout" name="docsPanels" label="Demo panels">

                        <template #files>
                            <ul class="flex flex-col p-1 text-xs">
                                <li v-for="file in files" :key="file">
                                    <button type="button" class="flex items-center gap-2 w-full px-2 py-1 rounded cursor-pointer transition-300"
                                        :class="selectedFile === file ? 'bg-UI-primary-light/15 dark:bg-UI-primary-dark/15' : 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5'"
                                        @click="selectedFile = file">
                                        <Icon :name="file.endsWith('/') ? 'tabler:folder' : 'tabler:file'" aria-hidden="true"/> {{ file }}
                                    </button>
                                </li>
                            </ul>
                        </template>

                        <template #outline>
                            <div class="flex flex-col gap-2 p-3 text-xs">
                                <p class="opacity-70">Selected: <b>{{ selectedFile }}</b></p>
                                <ButtonsButton slim outline @click="counter++">Clicked {{ counter }}×</ButtonsButton>
                            </div>
                        </template>

                        <template #editor>
                            <textarea v-model="editorText" spellcheck="false" aria-label="Editor"
                                class="grow min-h-0 w-full p-3 font-mono text-xs bg-transparent outline-none resize-none"/>
                        </template>

                        <template #notes="{ panel }">
                            <div class="p-3">
                                <InputsTextArea v-model="notes[panel.id]" slim :name="`panelsNotes-${panel.id}`" :label="panel.title" placeholder="Close this panel and open it again…"/>
                            </div>
                        </template>

                        <template #terminal>
                            <div class="flex flex-col grow min-h-0 p-2 font-mono text-xs">
                                <div class="grow overflow-auto">
                                    <p v-for="(line, i) in terminalLines" :key="i" class="whitespace-pre-wrap">{{ line }}</p>
                                </div>
                                <form class="flex items-center gap-1" @submit.prevent="runCommand">
                                    <span class="opacity-60">$</span>
                                    <input v-model="command" aria-label="Command" class="grow bg-transparent outline-none">
                                </form>
                            </div>
                        </template>

                        <template #settings>
                            <div class="flex flex-col gap-2 p-3">
                                <InputsRadioGroup slim name="panelsSettingsTheme" label="Editor theme" :options="['Light', 'Dark', 'System']" :model-value="'System'"/>
                            </div>
                        </template>
                    </ContainersPanels>
                </div>

                <details class="text-xs">
                    <summary class="cursor-pointer opacity-70">v-model:layout</summary>
                    <pre class="mt-2 p-3 rounded-md font-mono text-2xs input-bg overflow-auto max-h-64">{{ JSON.stringify(layout, null, 2) }}</pre>
                </details>
            </DocsArticleSection>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    List the <b>panels</b> and give each one a slot with the same name as its id. The component fills its
                    parent, so give the parent a height. Bind <b>v-model:layout</b> for a starting layout, or set
                    <b>storageKey</b> to remember the user's layout.
                </template>
                <DocsCodeExample eyebrow="Example" title="Three panels" description="Files on the left, the editor over the terminal on the right.">
                    {{ basicExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- INTERACTIONS -->
            <DocsArticleSection id="interactions" title="Interactions">
                <template #description>What the user can do, and where it comes from.</template>
                <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                    <li><b>Reorder</b>: drag a tab along its tab bar (a line shows where it lands).</li>
                    <li><b>Move / merge</b>: drop a tab on another group's tabs, the empty part of its header (it goes last) or the middle of its body. A group that loses its last tab disappears.</li>
                    <li><b>Split</b>: drop a tab on a group's left, right, top or bottom edge (VS Code); the highlight shows the new group's half. The split buttons in the header move the active tab into a new group on the right or below.</li>
                    <li><b>Resize</b>: drag the line between two groups (or focus it and use the arrow keys, Shift for bigger steps); double-click it to share the space equally. Groups never get smaller than <b>minSize</b> (<b>-1</b>: down to just their header).</li>
                    <li><b>Menu</b>: right click a tab (or the Menu key) for close, close others / to the right, split, move to another group, maximize and fold; the "⋯" button in each header opens the same menu for the shown tab (<NuxtLink to="/components/feedback/contextmenu" class="underline">Context Menu</NuxtLink>).</li>
                    <li><b>Fold</b>: groups stacked in a column have a chevron that folds them to their header (animated), like VS Code's sidebar sections and Blender's panels.</li>
                    <li><b>Maximize</b>: the header button, a double click on the empty part of the header, or <b>Ctrl+Space</b> in the group (Blender) fill the whole area with one group, which grows out of its place; the same again shrinks it back.</li>
                    <li><b>Close</b>: panels marked <b>closable</b> have a close button (and Delete on the focused tab). Their content is kept; <b>open(id)</b> brings them back.</li>
                    <li><b>Add / duplicate</b> (with <b>editable</b>): every panel can be closed; the <b>+</b> button in a tab bar adds a closed panel or another copy of an open one, a tab's menu has Duplicate and Add, and a right click beside the tabs opens Add, Maximize and Reset.</li>
                    <li><b>Drag in from outside</b>: a closed panel can be dragged in from anywhere (a list of files, a sidebar): call <b>startTabDrag(name, panelId, sourceElement)</b> from <i>~/components/buttons/Tabs.vue</i> on its dragstart (<b>name</b> is the panels' <b>name</b> prop) and <b>endTabDrag()</b> on its dragend; it opens where it is dropped, also on an edge (split). No drop zones show over the panel the drag started in, so a list in it keeps its own drops.</li>
                    <li><b>State</b>: a panel's content moves with its tab. Where the browser supports <b>moveBefore</b>, it keeps everything while moving, even an iframe or a playing video (elsewhere an iframe loads again).</li>
                    <li>Never a separate window: tabs can only be dropped inside the panels area.</li>
                </ul>
            </DocsArticleSection>

            <!-- EDITABLE -->
            <DocsArticleSection id="editable" title="Editable Panels">
                <template #description>
                    With <b>editable</b> the user decides which panels are open, like an IDE: every panel can be closed and
                    added again, and a panel can be open more than once. Each copy renders the panel's slot again, so keep
                    the state of a copy under its <b>panel.id</b>. <b>defaultLayout</b> is where Reset goes back to. Turn on
                    Editable in the live example above and try the <b>+</b> button and the menus.
                </template>
                <DocsCodeExample eyebrow="Example" title="editable, defaultLayout" description="Notes that can be opened twice, each copy with its own text.">
                    {{ editableExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- LAYOUT -->
            <DocsArticleSection id="layout" title="Layout & Persistence">
                <template #description>
                    The layout is plain JSON, so it can be saved anywhere (a store, the server). Build a starting layout with
                    <b>panelsSplit</b> and <b>panelsGroup</b>. Unknown panel ids are dropped; panels missing from a layout
                    stay closed until <b>open()</b>. With <b>storageKey</b> the component saves to localStorage itself.
                </template>
                <DocsCodeExample eyebrow="Shape" title="PanelsNode" description="Groups inside splits." language="typescript">
                    {{ layoutExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- METHODS -->
            <DocsArticleSection id="methods" title="Methods">
                <template #description>Call these through a component ref.</template>
                <DocsCodeExample eyebrow="Example" title="Opening and closing" description="From a menu or a command." language="typescript">
                    {{ apiExample }}
                </DocsCodeExample>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <!-- ACCESSIBILITY -->
            <DocsArticleSection id="accessibility" title="Accessibility">
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Each group's tab bar is a <b>tablist</b> (arrow keys, Home / End, Delete closes); the content is a <b>tabpanel</b> labelled by its tab.</li>
                    <li>The lines between groups are focusable <b>separators</b> with <b>aria-valuenow</b>; arrow keys resize.</li>
                    <li>Header buttons have names and tooltips; the fold toggle has <b>aria-expanded</b>, maximize <b>aria-pressed</b>.</li>
                    <li>Moving tabs between groups and splitting need a pointer (drag and drop); the split buttons and <b>open()</b> are the keyboard way.</li>
                </ul>
            </DocsArticleSection>

            <!-- EVENTS, SLOTS, PROPS, UTILS -->
            <DocsArticleSection id="events" title="Events">
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
            </DocsArticleSection>
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
            <DocsArticleSection id="utils" title="Layout Helpers">
                <template #description>From utils/panels/layout.ts (auto-imported). All are pure: they return a new layout.</template>
                <DocsMethodsTable :rows="documentedUtils" title="Functions"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
