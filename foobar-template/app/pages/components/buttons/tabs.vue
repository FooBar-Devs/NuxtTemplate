<script setup lang="ts">
    // playground state
    const active = ref<string | number>('photos');
    const variant = ref<'segmented' | 'underline' | 'panel'>('segmented');
    const slim = ref(false);
    const stretch = ref(false);
    const fill = ref(false);
    const wrap = ref(false);
    const evenly = ref(false);
    const grid = ref(false);
    const gridMin = ref(32);
    const vertical = ref(false);
    const disabled = ref(false);
    const withPanels = ref(true);
    const disableSecond = ref(false);
    const lastChange = ref('');

    const color = ref<'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'>('primary');
    const activation = ref<'auto' | 'manual'>('auto');
    const keepMounted = ref(false);
    const closable = ref(false);
    const manyTabs = ref(false);

    const variants = ['segmented', 'underline', 'panel'];
    // each colour as a dot in the colour it selects (icon-only: the name is the tooltip and accessible name)
    const colorOptions = (['primary', 'secondary', 'error', 'warning', 'confirm', 'neutral'] as const)
        .map((value) => ({ value, color: value, label: '', icon: 'tabler:circle-filled', tip: value }));
    const activationOptions = ['auto', 'manual'];

    const draggable = ref(false);
    const secondBar = ref(false);
    const perTabColors = ref(false);
    const showBefore = ref(false);
    const showAfter = ref(false);
    const listLabel = ref('Library');
    const listName = ref('docsTabsPlayground');

    // the tab list is state (v-model:tabs), so dragging, closing and adding change it
    type PlaygroundTab = { value: string; label: string; icon: string; tip?: string };
    const baseTabs: PlaygroundTab[] = [
        { value: 'photos', label: 'Photos', icon: 'tabler:photo', tip: 'All photos' },
        { value: 'albums', label: 'Albums', icon: 'tabler:album' },
        { value: 'shared', label: 'Shared', icon: 'tabler:users' },
        { value: 'favourites', label: '', icon: 'tabler:star', tip: 'Favourites (icon-only tab)' },
    ];
    const yearTabs: PlaygroundTab[] = ['2021', '2022', '2023', '2024', '2025', '2026'].map((year) => ({ value: year, label: `Year ${year}`, icon: 'tabler:calendar' }));
    const tabList = ref<PlaygroundTab[]>([...baseTabs]);
    const secondTabs = ref<PlaygroundTab[]>([{ value: 'videos', label: 'Videos', icon: 'tabler:movie' }, { value: 'music', label: 'Music', icon: 'tabler:music' }]);
    const secondActive = ref<string | number>('videos');

    watch(manyTabs, (many) => {
        tabList.value = many
            ? [...tabList.value, ...yearTabs.filter((year) => !tabList.value.some((tab) => tab.value === year.value))]
            : tabList.value.filter((tab) => !yearTabs.some((year) => year.value === tab.value));
    });

    // options applied on top of the list (so the toggles keep working after dragging)
    const tabColors = { photos: 'primary', albums: 'secondary', shared: 'confirm', favourites: 'warning' } as const;
    const decorate = (tab: PlaygroundTab) => ({
        ...tab,
        disabled: tab.value === 'albums' && disableSecond.value,
        color: perTabColors.value ? tabColors[tab.value as keyof typeof tabColors] : undefined,
    });
    const playgroundTabs = computed(() => tabList.value.map(decorate));
    const secondPlaygroundTabs = computed(() => secondTabs.value.map(decorate));
    const strip = (tabs: Array<string | { value: string | number }>) =>
        tabs.map((tab) => typeof tab === 'string' ? { value: tab, label: tab, icon: '' } : { ...(tab as PlaygroundTab), disabled: undefined, color: undefined }) as PlaygroundTab[];

    const closed = computed(() => baseTabs.filter((tab) => !tabList.value.some((t) => t.value === tab.value)
        && !secondTabs.value.some((t) => t.value === tab.value)));
    const resetTabs = () => {
        tabList.value = [...baseTabs, ...(manyTabs.value ? yearTabs : [])];
        secondTabs.value = [{ value: 'videos', label: 'Videos', icon: 'tabler:movie' }, { value: 'music', label: 'Music', icon: 'tabler:music' }];
        active.value = 'photos';
        secondActive.value = 'videos';
    };

    // examples
    const basic = ref('day');
    const size = ref('M');
    const underline = ref('overview');
    const panelTab = ref('editor');
    const side = ref('general');

    // more examples
    const env = ref('dev');
    const envUnderline = ref('dev');
    const sizeNormal = ref('m');
    const sizeSlim = ref('m');
    const view = ref('grid');
    const stretchTab = ref('login');
    const fillTabs = ref(['main.ts', 'App.vue', 'README.md']);
    const fillActive = ref<string | number>('main.ts');
    // many tabs in a narrow box: scrolling (fade + arrows) vs wrap
    const monthTabs = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const scrollMonth = ref<string | number>('January');
    const wrapMonth = ref<string | number>('July');
    const evenTabs = ['Overview', 'Activity', 'Members', 'Settings', 'Billing', 'Logs', 'Alerts'];
    const evenTab = ref<string | number>('Overview');
    const disabledTab = ref('free');
    const manualTab = ref('chart');
    const formTab = ref('profile');
    const profile = ref({ name: '', bio: '' });
    const status = ref('open');

    // closable "documents" with an add button
    let fileCounter = 3;
    const files = ref([
        { value: 'readme', label: 'README.md', icon: 'tabler:markdown' },
        { value: 'app', label: 'app.vue', icon: 'tabler:brand-vue' },
        { value: 'main', label: 'main.css', icon: 'tabler:brand-css3', closable: false },
    ]);
    const activeFile = ref('readme');
    function closeFile(value: string | number) {
        const index = files.value.findIndex((file) => file.value === value);
        files.value.splice(index, 1);
        if (activeFile.value === value) activeFile.value = String(files.value[Math.max(0, index - 1)]?.value ?? '');
    }
    function addFile() {
        fileCounter++;
        files.value.push({ value: `file-${fileCounter}`, label: `untitled-${fileCounter}.ts`, icon: 'tabler:file-code' });
        activeFile.value = `file-${fileCounter}`;
    }

    // per-tab colours
    const envTabs = [
        { value: 'dev', label: 'Development', icon: 'tabler:code', color: 'confirm' as const },
        { value: 'staging', label: 'Staging', icon: 'tabler:flask', color: 'warning' as const },
        { value: 'prod', label: 'Production', icon: 'tabler:rocket', color: 'error' as const },
        { value: 'archive', label: 'Archive', icon: 'tabler:archive' },
    ];

    // drag & drop: two bars in one group; panels travel with their tabs
    const leftTabs = ref<Array<{ value: string; label: string; icon: string }>>([
        { value: 'inbox', label: 'Inbox', icon: 'tabler:inbox' },
        { value: 'drafts', label: 'Drafts', icon: 'tabler:pencil' },
        { value: 'sent', label: 'Sent', icon: 'tabler:send' },
    ]);
    const rightTabs = ref<Array<{ value: string; label: string; icon: string }>>([
        { value: 'archive', label: 'Archive', icon: 'tabler:archive' },
        { value: 'trash', label: 'Trash', icon: 'tabler:trash' },
    ]);
    const leftActive = ref<string | number>('inbox');
    const rightActive = ref<string | number>('archive');
    const reorderTabs = ref(['One', 'Two', 'Three', 'Four']);
    const reorderActive = ref<string | number>('One');

    // many tabs (scrolling)
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const month = ref('June');

    // custom tab content: status dot + count
    const issues = [
        { value: 'open', label: 'Open', count: 24, dot: 'bg-UI-confirm-light dark:bg-UI-confirm-dark' },
        { value: 'review', label: 'In review', count: 5, dot: 'bg-UI-warning-light dark:bg-UI-warning-dark' },
        { value: 'closed', label: 'Closed', count: 112, dot: 'bg-UI-text-dark/40 dark:bg-UI-text-light/40' },
    ];

    const examplesCode = {
        colors: `<ButtonsTabs v-model="env" :tabs="[
    { value: 'dev', label: 'Development', icon: 'tabler:code', color: 'confirm' },
    { value: 'staging', label: 'Staging', icon: 'tabler:flask', color: 'warning' },
    { value: 'prod', label: 'Production', icon: 'tabler:rocket', color: 'error' },
    { value: 'archive', label: 'Archive', icon: 'tabler:archive' }, /* no color: uses the color prop */
]"/>`,
        sizes: `<ButtonsTabs v-model="size" :tabs="['S', 'M', 'L']"/>
<ButtonsTabs v-model="size" slim :tabs="['S', 'M', 'L']"/>`,
        iconOnly: `<ButtonsTabs v-model="view" slim color="neutral" :tabs="[
    { value: 'grid', label: '', icon: 'tabler:layout-grid', tip: 'Grid' },
    { value: 'list', label: '', icon: 'tabler:list', tip: 'List' },
]"/>`,
        stretch: `<ButtonsTabs v-model="tab" stretch :tabs="['Log in', 'Sign up']"/>

<!-- fill: the list takes the free space, the tabs keep their size -->
<ButtonsTabs v-model="file" v-model:tabs="files" variant="panel" slim draggable fill/>`,
        overflow: `<!-- default: the list scrolls; the edge that hides more tabs fades and gets an arrow -->
<ButtonsTabs v-model="month" :tabs="months" slim/>

<!-- wrap: the tabs that do not fit move to a new row -->
<ButtonsTabs v-model="month" :tabs="months" slim wrap variant="underline"/>

<!-- wrap + evenly: the rows get (almost) the same number of tabs, 7 tabs on two rows: 4 + 3 -->
<ButtonsTabs v-model="tab" :tabs="tabs" slim wrap evenly/>

<!-- grid: equal-width columns (at least grid-min × 4px), so a tab on a new row is as wide as the ones above -->
<ButtonsTabs v-model="tab" :tabs="tabs" slim grid :grid-min="24"/>`,
        disabled: `<ButtonsTabs v-model="plan" :tabs="[
    { value: 'free', label: 'Free' },
    { value: 'pro', label: 'Pro', disabled: true, tip: 'Coming soon' },
]"/>`,
        closable: `<ButtonsTabs v-model="activeFile" :tabs="files" closable variant="underline" @close="closeFile">
    <template #after>
        <ButtonsButton slim icon outline color="neutral" aria-label="New file" @click="addFile">+</ButtonsButton>
    </template>
</ButtonsTabs>
<!-- per tab: { value: 'main', label: 'main.css', closable: false } -->`,
        drag: `<!-- reorder: v-model:tabs receives the new order -->
<ButtonsTabs v-model="active" v-model:tabs="tabs" draggable/>

<!-- move between bars: same group; each tab's panel comes along -->
<ButtonsTabs v-model="leftActive" v-model:tabs="leftTabs" draggable group="mail">
    <template #inbox>Inbox panel</template>
    <template #drafts>Drafts panel</template>
    <template #sent>Sent panel</template>
</ButtonsTabs>
<ButtonsTabs v-model="rightActive" v-model:tabs="rightTabs" draggable group="mail">
    <template #archive>Archive panel</template>
    <template #trash>Trash panel</template>
</ButtonsTabs>`,
        keepMounted: `<ButtonsTabs v-model="tab" keep-mounted :tabs="tabs">
    <template #profile><InputsText v-model="name" name="name" label="Name"/></template>
    <template #bio><InputsTextArea v-model="bio" name="bio" label="Bio"/></template>
</ButtonsTabs>`,
        manual: `<ButtonsTabs v-model="tab" activation="manual" :tabs="tabs"/>`,
        scrolling: `<ButtonsTabs v-model="month" :tabs="months" class="max-w-md"/>`,
        custom: `<ButtonsTabs v-model="status" variant="underline" :tabs="issues">
    <template #tab="{ tab, active }">
        <span class="size-2 rounded-full" :class="dotClass(tab)"/>
        {{ tab.label }}
        <span class="text-2xs opacity-60">{{ count(tab) }}</span>
    </template>
</ButtonsTabs>`,
    };

    const documentedProps = [
        { property: 'v-model / modelValue', description: 'Value of the selected tab. Without it the first enabled tab is shown.', type: 'string | number', default: 'undefined', required: false },
        { property: 'tabs', description: "Tabs: TabItem objects { value, label?, icon?, iconClass?, tip?, disabled?, closable?, color? } or plain strings (iconClass: classes of the icon, e.g. its own colour). label '' with an icon makes an icon-only tab (tip becomes its accessible name). Values should be unique (dev warning otherwise).", type: '(TabItem | string)[]', default: '[]', required: false },
        { property: 'variant', description: 'Pill group (sliding highlight), underlined tabs (sliding bar) or panel tabs (square tabs with a line on top, like VS Code; used by ContainersPanels).', type: "'segmented' | 'underline' | 'panel'", default: "'segmented'", required: false },
        { property: 'slim', description: 'Compact size: 28px tall like slim inputs and buttons (otherwise 48px).', type: 'boolean', default: false, required: false },
        { property: 'stretch', description: 'Tabs share the full width (or height when vertical: each tab fills its share, its normal height is the minimum). Turning it on or off animates.', type: 'boolean', default: false, required: false },
        { property: 'vertical', description: 'Tabs stacked vertically, panels beside them.', type: 'boolean', default: false, required: false },
        { property: 'wrap', description: 'Horizontal bars only: tabs that do not fit wrap onto more rows instead of scrolling sideways; the indicator follows the active tab to its row. Combine with stretch to fill every row.', type: 'boolean', default: false, required: false },
        { property: 'evenly', description: 'With wrap: keeps the rows the tabs take when wrapping naturally and gives each row the same number of tabs (tabs ÷ rows, rounded up), so the last row is not left almost empty: 6 tabs on two rows become 3 + 3 instead of 4 + 2, 10 tabs as 5 + 4 + 1 become 4 + 4 + 2. Never adds a row; balanced again when the width changes.', type: 'boolean', default: false, required: false },
        { property: 'grid', description: 'Horizontal bars only: the tabs sit in equal-width columns (as many as fit the width) and wrap onto rows, so a tab that moves to a new row is as wide as the ones above instead of keeping its own width. The list takes the full width; wrap, evenly and stretch are not needed with it.', type: 'boolean', default: false, required: false },
        { property: 'gridMin', description: 'With grid: the narrowest column in Tailwind spacing units (4px each; 32 = 128px). Columns grow to share the row; keep it wide enough for the longest label.', type: 'number', default: 32, required: false },
        { property: 'name', description: 'Id prefix for tabs and panels (aria-controls / aria-labelledby). Generated when empty.', type: 'string', default: "''", required: false },
        { property: 'label', description: 'aria-label of the tab list.', type: 'string', default: "''", required: false },
        { property: 'disabled', description: 'Disables every tab.', type: 'boolean', default: false, required: false },
        { property: 'color', description: 'Colour of the indicator and the active tab. A tab can set its own color: its text while not selected, the indicator while selected.', type: "'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'", default: "'primary'", required: false },
        { property: 'activation', description: "auto: arrow keys select tabs. manual: arrows only move focus, Enter / Space selects (for panels that are expensive to render).", type: "'auto' | 'manual'", default: "'auto'", required: false },
        { property: 'keepMounted', description: 'Panels stay mounted (hidden) once visited, so form input, scroll position etc. survive switching tabs.', type: 'boolean', default: false, required: false },
        { property: 'closable', description: 'Close (x) button on each tab (Delete / Backspace on a focused tab too). Emits close; remove the tab from tabs yourself. Per tab: TabItem.closable.', type: 'boolean', default: false, required: false },
        { property: 'menu', description: 'Right click / Menu key on a tab opens the app context menu. true: Close, Close others, Close to the right (only when tabs can be closed); a function (tab, items) returns the menu (add to or replace those items); false keeps the browser menu.', type: 'boolean | ((tab: TabItem, items: ContextMenuItem[]) => ContextMenuItem[])', default: 'true', required: false },
        { property: 'fill', description: 'The tab list takes the free space while the tabs keep their size; a tab dragged anywhere beside the tabs lands at the end (used by the ContainersPanels headers). The list grows from zero, so too many tabs scroll instead of pushing out what is beside the bar. Ignored with stretch.', type: 'boolean', default: false, required: false },
        { property: 'draggable', description: 'Tabs can be dragged to reorder them; bind v-model:tabs to receive the new order.', type: 'boolean', default: false, required: false },
        { property: 'group', description: 'Draggable bars with the same group exchange tabs; a moved tab keeps its panel, including its state (the panel is teleported, not re-created). Grouped panels stay mounted while their tab exists. Give each bar a unique name.', type: 'string', default: "''", required: false },
    ];

    const documentedEvents = [
        { method: 'update:tabs', description: 'The tab list changed by dragging (reorder, tab moved in or out). Use v-model:tabs.', parameters: [
            { name: 'tabs', type: '(TabItem | string)[]', description: 'New tab list.', required: true, default: '' },
        ], returns: 'void' },
        { method: 'close', description: 'The close button (or Delete on a focused tab) was used.', parameters: [
            { name: 'value', type: 'string | number', description: 'Value of the tab to close.', required: true, default: '' },
        ], returns: 'void' },
        { method: 'change', description: 'A different tab was selected (after update:modelValue).', parameters: [
            { name: 'value', type: 'string | number', description: 'New value.', required: true, default: '' },
            { name: 'previous', type: 'string | number | undefined', description: 'Previous value.', required: true, default: '' },
        ], returns: 'void' },
    ];

    const documentedSlots = [
        { name: '<tab value>', description: 'Panel for that tab, e.g. #photos. Rendered as role="tabpanel" only while the tab is selected.' },
        { name: 'default', description: 'Panel for any tab without its own slot. Slot props: active, tab.' },
        { name: 'before', description: 'Content before the tab list, e.g. an icon or a title (not part of the tab list).' },
        { name: 'after', description: 'Content after the tab list, e.g. a "+" button or a menu (not part of the tab list).' },
        { name: 'tab', description: 'Custom content of each tab button. Slot props: tab, active.' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'variants', title: 'Variants & Layout' },
        { id: 'per-tab-colors', title: 'Per-tab Colours' },
        { id: 'sizes', title: 'Sizes' },
        { id: 'icon-only', title: 'Icon-only Tabs' },
        { id: 'full-width', title: 'Full Width & Fill' },
        { id: 'overflow', title: 'Overflow & Wrap' },
        { id: 'disabled-tabs', title: 'Disabled Tabs' },
        { id: 'closable', title: 'Closable Tabs' },
        { id: 'drag-drop', title: 'Drag & Drop' },
        { id: 'keep-mounted', title: 'Keep Mounted' },
        { id: 'custom-tab', title: 'Custom Tab Content' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'events', title: 'Events' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `<ButtonsTabs v-model="tab" :tabs="[
    { value: 'day', label: 'Day', icon: 'tabler:sun' },
    { value: 'night', label: 'Night', icon: 'tabler:moon' },
]">
    <template #day>Day content</template>
    <template #night>Night content</template>
</ButtonsTabs>

<!-- tabs only (no panels): strings work too -->
<ButtonsTabs v-model="size" :tabs="['S', 'M', 'L']" slim/>`;

    const variantsExample = `<ButtonsTabs v-model="tab" variant="underline" :tabs="tabs"/>
<ButtonsTabs v-model="tab" variant="panel" slim closable draggable :tabs="tabs"/>
<ButtonsTabs v-model="tab" vertical stretch :tabs="tabs">
    <template #default="{ tab }">{{ tab.label }} settings</template>
</ButtonsTabs>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ButtonsTabs">

            <template #header>
                <b>ButtonsTabs</b> is a tab bar with optional panels. Tabs come from data (<b>tabs</b>), the selection is a
                <b>v-model</b>, and the active tab gets a sliding highlight (<b>segmented</b>), a sliding bar
                (<b>underline</b>) or a raised square tab with a line on top (<b>panel</b>). Panels are named slots per tab value. It follows the WAI-ARIA tabs pattern: arrow keys,
                Home and End move between tabs, and only the selected tab is in the tab order.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind <b>v-model</b>, pass <b>tabs</b>, and add a slot per tab value for its panel. Without panel slots it is
                    a plain tab bar (segmented control).
                </template>
                <DocsCodeExample eyebrow="Example" title="Tabs with panels" description="Two tabs, each with its own panel.">{{ basicExample }}</DocsCodeExample>
                <ButtonsTabs v-model="basic" name="docsTabsBasic" :tabs="[
                    { value: 'day', label: 'Day', icon: 'tabler:sun' },
                    { value: 'night', label: 'Night', icon: 'tabler:moon' },
                ]">
                    <template #day><p class="text-sm opacity-75">The sun is up. ☀️</p></template>
                    <template #night><p class="text-sm opacity-75">Stars are out. 🌙</p></template>
                </ButtonsTabs>
                <ButtonsTabs v-model="size" :tabs="['S', 'M', 'L']" slim/>
            </DocsArticleSection>

            <DocsArticleSection id="variants" title="Variants & Layout">
                <template #description>
                    <b>variant="underline"</b> draws a sliding bar instead of the pill. <b>variant="panel"</b> is the editor
                    look (VS Code): square tabs split by hairlines, the active one raised with a line on top; it is the tab bar
                    of <NuxtLink to="/components/containers/panels" class="underline">ContainersPanels</NuxtLink>. <b>vertical</b> stacks the tabs with the
                    panel beside them, and <b>stretch</b> makes the tabs share the full width (or height).
                </template>
                <DocsCodeExample eyebrow="Example" title="Underline, panel and vertical" description="Same data, different layouts.">{{ variantsExample }}</DocsCodeExample>
                <div class="flex flex-col gap-6">
                    <ButtonsTabs v-model="underline" variant="underline" name="docsTabsUnderline"
                        :tabs="[{ value: 'overview', label: 'Overview' }, { value: 'specs', label: 'Specs' }, { value: 'reviews', label: 'Reviews' }]"/>
                    <div class="rounded-md overflow-hidden bg-UI-bg-dark/5 dark:bg-UI-bg-light/5 border border-UI-text-dark/10 dark:border-UI-text-light/10">
                        <ButtonsTabs v-model="panelTab" variant="panel" slim name="docsTabsPanel" label="Editor"
                            :tabs="[{ value: 'editor', label: 'Editor', icon: 'tabler:file-code' }, { value: 'terminal', label: 'Terminal', icon: 'tabler:terminal-2' }, { value: 'output', label: 'Output', icon: 'tabler:list-details' }]">
                            <template #default="{ tab }">
                                <div class="p-3 text-sm bg-UI-bg-light/70 dark:bg-UI-bg-dark/70">{{ tab.label }} panel</div>
                            </template>
                        </ButtonsTabs>
                    </div>
                    <ButtonsTabs v-model="side" vertical name="docsTabsVertical" class="h-40"
                        :tabs="[{ value: 'general', label: 'General', icon: 'tabler:settings' }, { value: 'privacy', label: 'Privacy', icon: 'tabler:lock' }, { value: 'about', label: 'About', icon: 'tabler:info-circle' }]">
                        <template #default="{ tab }">
                            <div class="h-full p-3 rounded-md input-bg input-ring text-sm">{{ tab.label }} settings</div>
                        </template>
                    </ButtonsTabs>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="per-tab-colors" title="Per-tab Colours">
                <template #description>
                    Give a tab its own <b>color</b>: while it is selected, the indicator and its text use that colour and the
                    indicator changes colour as it slides. Tabs without a colour use the <b>color</b> prop.
                </template>
                <DocsCodeExample eyebrow="Example" title="Colour per tab" description="Environments coloured by risk.">{{ examplesCode.colors }}</DocsCodeExample>
                <div class="flex flex-col gap-4">
                    <ButtonsTabs v-model="env" name="docsTabsEnv" label="Environment" :tabs="envTabs"/>
                    <ButtonsTabs v-model="envUnderline" variant="underline" name="docsTabsEnvUnderline" label="Environment" :tabs="envTabs"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="sizes" title="Sizes">
                <template #description>
                    Tabs follow the input and button heights: <b>48px</b> by default and <b>28px</b> with <b>slim</b>, so they line
                    up with inputs and buttons in the same row.
                </template>
                <DocsCodeExample eyebrow="Example" title="Normal and slim" description="Next to inputs of the same size.">{{ examplesCode.sizes }}</DocsCodeExample>
                <div class="flex flex-col gap-3">
                    <div class="flex items-end gap-3">
                        <ButtonsTabs v-model="sizeNormal" name="docsTabsNormal" :tabs="[{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }]"/>
                        <InputsText name="docsTabsSizeInput" placeholder="Input 48px" class="w-40"/>
                        <ButtonsButton>Button</ButtonsButton>
                    </div>
                    <div class="flex items-end gap-3">
                        <ButtonsTabs v-model="sizeSlim" slim name="docsTabsSlim" :tabs="[{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }]"/>
                        <InputsText slim name="docsTabsSizeInputSlim" placeholder="Input 28px" class="w-40"/>
                        <ButtonsButton slim>Button</ButtonsButton>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="icon-only" title="Icon-only Tabs">
                <template #description>
                    Set <b>label: ''</b> with an <b>icon</b> for a compact toolbar. The <b>tip</b> is shown as a tooltip and used as
                    the tab's accessible name.
                </template>
                <DocsCodeExample eyebrow="Example" title="View switcher" description="Neutral, slim, icon-only.">{{ examplesCode.iconOnly }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsTabs v-model="view" slim color="neutral" name="docsTabsIcons" label="View"
                        :tabs="[
                            { value: 'grid', label: '', icon: 'tabler:layout-grid', tip: 'Grid' },
                            { value: 'list', label: '', icon: 'tabler:list', tip: 'List' },
                            { value: 'columns', label: '', icon: 'tabler:columns-3', tip: 'Columns' },
                        ]"/>
                    <span class="text-xs opacity-60">view: {{ view }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="full-width" title="Full Width & Fill">
                <template #description>
                    <b>stretch</b> makes the tabs share the full width, e.g. for a login / sign-up switch; vertical tabs share
                    the full height. Switching it on or off animates. <b>fill</b> makes only the tab list take the free space
                    while the tabs keep their size, like an editor's tab bar: a tab dragged anywhere beside the tabs lands at
                    the end, with the same drop line (the headers of
                    <NuxtLink to="/components/containers/panels" class="underline">ContainersPanels</NuxtLink> use it).
                </template>
                <DocsCodeExample eyebrow="Example" title="Stretch and fill" description="Two equal tabs; an editor tab bar (drag a tab to the far right).">{{ examplesCode.stretch }}</DocsCodeExample>
                <div class="flex flex-col gap-4">
                    <ButtonsTabs v-model="stretchTab" stretch name="docsTabsStretch"
                        :tabs="[{ value: 'login', label: 'Log in', icon: 'tabler:login' }, { value: 'signup', label: 'Sign up', icon: 'tabler:user-plus' }]"/>
                    <div class="flex flex-col gap-1">
                        <div class="rounded-md overflow-hidden bg-UI-bg-dark/5 dark:bg-UI-bg-light/5 border border-UI-text-dark/10 dark:border-UI-text-light/10">
                            <ButtonsTabs v-model="fillActive" v-model:tabs="fillTabs" variant="panel" slim draggable fill
                                name="docsTabsFill" label="Files"/>
                        </div>
                        <span class="text-xs opacity-60 font-mono">{{ fillTabs.join(', ') }}</span>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="overflow" title="Overflow & Wrap">
                <template #description>
                    When the tabs do not fit, the list scrolls. The edge that hides more tabs fades out and shows an arrow
                    over it (one per side, only while there is more to see); a click scrolls by most of the visible width,
                    a dragged tab held over an arrow scrolls too, and the mouse wheel scrolls a horizontal list without
                    Shift. The selected tab always scrolls into view, so the arrow keys work as usual (the arrows are not
                    in the Tab order). With <b>wrap</b> the tabs move to new rows instead of scrolling, and the indicator
                    follows the active tab to its row (horizontal bars only). Add <b>evenly</b> to give every row (almost)
                    the same number of tabs instead of leaving a short last row. With <b>grid</b> the tabs sit in
                    equal-width columns (at least <b>gridMin</b> wide), so every row lines up and a tab on the last row
                    is as wide as the ones above.
                </template>
                <DocsCodeExample eyebrow="Example" title="Scrolling and wrap" description="Twelve months in a narrow box: scroll with the arrows or the wheel; the second bar wraps, the third wraps evenly, the last one is a grid.">{{ examplesCode.overflow }}</DocsCodeExample>
                <div class="flex flex-col gap-4 max-w-sm">
                    <ButtonsTabs v-model="scrollMonth" :tabs="monthTabs" slim name="docsTabsScroll" label="Months"/>
                    <ButtonsTabs v-model="wrapMonth" :tabs="monthTabs" slim wrap variant="underline" name="docsTabsWrap" label="Months (wrap)"/>
                    <div class="grid grid-cols-1 @xl/article:grid-cols-2 gap-4">
                        <div class="flex flex-col gap-1 min-w-0">
                            <span class="text-2xs uppercase tracking-ultrawide opacity-60">wrap</span>
                            <ButtonsTabs v-model="evenTab" :tabs="evenTabs" slim wrap name="docsTabsWrapUneven" label="Sections (wrap)"/>
                        </div>
                        <div class="flex flex-col gap-1 min-w-0">
                            <span class="text-2xs uppercase tracking-ultrawide opacity-60">wrap evenly</span>
                            <ButtonsTabs v-model="evenTab" :tabs="evenTabs" slim wrap evenly name="docsTabsWrapEvenly" label="Sections (wrap evenly)"/>
                        </div>
                        <div class="flex flex-col gap-1 min-w-0 @xl/article:col-span-2">
                            <span class="text-2xs uppercase tracking-ultrawide opacity-60">grid</span>
                            <ButtonsTabs v-model="evenTab" :tabs="evenTabs" slim grid :grid-min="24" name="docsTabsGrid" label="Sections (grid)"/>
                        </div>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="disabled-tabs" title="Disabled Tabs">
                <template #description>
                    A tab with <b>disabled: true</b> can not be selected and is skipped by the arrow keys. Use <b>tip</b> to say why.
                </template>
                <DocsCodeExample eyebrow="Example" title="Disabled tab" description="A plan that is not available yet.">{{ examplesCode.disabled }}</DocsCodeExample>
                <ButtonsTabs v-model="disabledTab" name="docsTabsDisabled"
                    :tabs="[
                        { value: 'free', label: 'Free' },
                        { value: 'team', label: 'Team' },
                        { value: 'pro', label: 'Pro', disabled: true, tip: 'Coming soon' },
                    ]"/>
            </DocsArticleSection>

            <DocsArticleSection id="closable" title="Closable Tabs">
                <template #description>
                    <b>closable</b> adds an × to each tab (and <b>Delete</b> on a focused tab). The component only emits
                    <b>close</b>; remove the tab from <b>tabs</b> yourself and pick the next one. <b>closable: false</b> on a tab keeps it open.
                </template>
                <DocsCodeExample eyebrow="Example" title="Document tabs" description="Close files, keep main.css, add new ones.">{{ examplesCode.closable }}</DocsCodeExample>
                <div class="flex flex-col gap-2">
                    <ButtonsTabs v-model="activeFile" :tabs="files" closable variant="underline" slim name="docsTabsFiles"
                        label="Open files" @close="closeFile">
                        <template #after>
                            <ButtonsButton slim icon outline color="neutral" aria-label="New file" v-tip="'New file'" @click="addFile">
                                <Icon name="tabler:plus" class="text-base"/>
                            </ButtonsButton>
                        </template>
                        <template #default="{ tab }">
                            <div class="p-3 rounded-md input-bg input-ring text-xs font-mono">// {{ tab.label }}</div>
                        </template>
                    </ButtonsTabs>
                    <p v-if="!files.length" class="text-xs opacity-60">All files closed - add a new one.</p>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="drag-drop" title="Drag & Drop">
                <template #description>
                    With <b>draggable</b> tabs can be dragged to a new position; bind <b>v-model:tabs</b> to receive the new order.
                    Bars with the same <b>group</b> exchange tabs: the dropped tab is inserted and selected, removed from its old
                    bar, and its <b>panel moves with it, keeping its state</b>: the bar where a tab first appeared keeps rendering its
                    panel and teleports it into whichever bar holds the tab, so typed text, scroll position and component state
                    survive (try typing in a panel, then drag its tab across). A drop line shows where it will land; duplicate
                    values are refused. Panels of grouped bars stay mounted while their tab exists. With <b>fill</b> the
                    whole free space beside the tabs takes drops too (they land at the end).
                    Drop targets outside the tab bars (for example the split zones of
                    <NuxtLink to="/components/containers/panels" class="underline">ContainersPanels</NuxtLink>) read the dragged
                    tab with <b>getTabDrag()</b> (<i>{ group, value, source? }</i> or null) and call <b>endTabDrag()</b> after handling the
                    drop. A drag can also start outside any tab bar (a file in a list, a card): call
                    <b>startTabDrag(group, value, source?)</b> on its dragstart and <b>endTabDrag()</b> on its dragend, and the
                    bars of that group take it in as if it came from another bar (<i>source</i>: the element it started in).
                    Import them from <i>~/components/buttons/Tabs.vue</i>.
                </template>
                <DocsCodeExample eyebrow="Example" title="Reorder and move" description="Drag tabs within a bar or between the two mail bars.">{{ examplesCode.drag }}</DocsCodeExample>
                <div class="flex flex-col gap-4">
                    <div class="flex items-center gap-3">
                        <ButtonsTabs v-model="reorderActive" v-model:tabs="reorderTabs" draggable name="docsTabsReorder" label="Reorder"/>
                        <span class="text-xs opacity-60 font-mono">{{ reorderTabs.join(', ') }}</span>
                    </div>
                    <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                        <ButtonsTabs v-model="leftActive" v-model:tabs="leftTabs" draggable group="docs-mail" slim stretch
                            name="docsTabsMailLeft" label="Mail (left)" class="min-h-32">
                            <template #inbox><div class="h-full p-3 rounded-md input-bg input-ring text-sm flex flex-col gap-2">📥 Inbox panel (24 unread)<InputsText slim name="docsTabsMailInboxNote" placeholder="Type here, then drag Inbox across" :maxlength="-1"/></div></template>
                            <template #drafts><div class="h-full p-3 rounded-md input-bg input-ring text-sm">✏️ Drafts panel</div></template>
                            <template #sent><div class="h-full p-3 rounded-md input-bg input-ring text-sm">📤 Sent panel</div></template>
                            <template #default="{ tab }"><div class="h-full p-3 rounded-md input-bg input-ring text-sm">{{ tab.label }}</div></template>
                        </ButtonsTabs>
                        <ButtonsTabs v-model="rightActive" v-model:tabs="rightTabs" draggable group="docs-mail" slim stretch
                            name="docsTabsMailRight" label="Mail (right)" class="min-h-32">
                            <template #archive><div class="h-full p-3 rounded-md input-bg input-ring text-sm flex flex-col gap-2">🗄️ Archive panel<InputsText slim name="docsTabsMailArchiveNote" placeholder="Type here, then drag Archive across" :maxlength="-1"/></div></template>
                            <template #trash><div class="h-full p-3 rounded-md input-bg input-ring text-sm">🗑️ Trash panel</div></template>
                            <template #default="{ tab }"><div class="h-full p-3 rounded-md input-bg input-ring text-sm">{{ tab.label }}</div></template>
                        </ButtonsTabs>
                    </div>
                    <p class="text-xs opacity-60 font-mono">left: {{ leftTabs.map((t) => t.label).join(', ') || '-' }} · right: {{ rightTabs.map((t) => t.label).join(', ') || '-' }}</p>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="keep-mounted" title="Keep Mounted">
                <template #description>
                    By default only the selected panel exists. With <b>keepMounted</b> visited panels stay mounted (hidden), so
                    form input and scroll position survive switching.
                </template>
                <DocsCodeExample eyebrow="Example" title="Form across tabs" description="Type a name, switch to Bio and back.">{{ examplesCode.keepMounted }}</DocsCodeExample>
                <ButtonsTabs v-model="formTab" keep-mounted name="docsTabsForm" class="max-w-md"
                    :tabs="[{ value: 'profile', label: 'Profile', icon: 'tabler:user' }, { value: 'bio', label: 'Bio', icon: 'tabler:notes' }]">
                    <template #profile>
                        <InputsText v-model="profile.name" name="docsTabsName" label="Name" placeholder="Type, then switch tab"/>
                    </template>
                    <template #bio>
                        <InputsTextArea v-model="profile.bio" name="docsTabsBio" label="Bio" :height="96" :maxlength="140"/>
                    </template>
                </ButtonsTabs>
            </DocsArticleSection>

            <DocsArticleSection id="custom-tab" title="Custom Tab Content">
                <template #description>
                    The <b>#tab</b> slot replaces the icon and label of every tab; it receives <b>tab</b> and <b>active</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="Status dots and counts" description="Issue filters.">{{ examplesCode.custom }}</DocsCodeExample>
                <ButtonsTabs v-model="status" variant="underline" name="docsTabsIssues" :tabs="issues">
                    <template #tab="{ tab }">
                        <span class="size-2 rounded-full" :class="issues.find((issue) => issue.value === tab.value)?.dot"/>
                        {{ tab.label }}
                        <span class="text-2xs opacity-60 tabular-nums">{{ issues.find((issue) => issue.value === tab.value)?.count }}</span>
                    </template>
                </ButtonsTabs>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Try every option.</template>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-5 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4" class="@3xl/article:col-span-2">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsHelpersInputWrapper slim label="Variant" class="col-span-2">
                                <template #input><ButtonsTabs v-model="variant" :tabs="variants" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="slim" name="tabsSlim" label="Slim"/>
                            <InputsCheckBox slim v-model="stretch" name="tabsStretch" label="Stretch"/>
                            <InputsCheckBox slim v-model="fill" name="tabsFill" label="Fill"/>
                            <InputsCheckBox slim v-model="wrap" name="tabsWrap" label="Wrap"/>
                            <InputsCheckBox slim v-model="evenly" name="tabsEvenly" label="Evenly" :disabled="!wrap || grid"/>
                            <InputsCheckBox slim v-model="vertical" name="tabsVertical" label="Vertical"/>
                            <InputsCheckBox slim v-model="grid" name="tabsGrid" label="Grid"/>
                            <InputsCheckBox slim v-model="disabled" name="tabsDisabled" label="Disabled"/>
                            <InputsCheckBox slim v-model="disableSecond" name="tabsDisableSecond" label="Disable 'Albums'"/>
                            <InputsCheckBox slim v-model="withPanels" name="tabsPanels" label="Panels"/>
                            <InputsNumber slim v-model="gridMin" label="Grid Min" name="tabsGridMin" :min="10" :max="80" :disabled="!grid || vertical"/>
                            <InputsHelpersInputWrapper slim label="Activation">
                                <template #input><ButtonsTabs v-model="activation" :tabs="activationOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Color" class="col-span-2">
                                <template #input><ButtonsTabs v-model="color" :tabs="colorOptions" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="perTabColors" name="tabsPerTabColors" label="Per-tab colours"/>
                            <InputsCheckBox slim v-model="secondBar" name="tabsSecondBar" label="Second bar"/>
                            <InputsCheckBox slim v-model="keepMounted" name="tabsKeepMounted" label="Keep Mounted"/>
                            <InputsCheckBox slim v-model="closable" name="tabsClosable" label="Closable"/>
                            <InputsCheckBox slim v-model="manyTabs" name="tabsMany" label="Many Tabs"/>
                            <InputsCheckBox slim v-model="draggable" name="tabsDraggable" label="Draggable"/>
                            <InputsCheckBox slim v-model="showBefore" name="tabsShowBefore" label="#before slot"/>
                            <InputsCheckBox slim v-model="showAfter" name="tabsShowAfter" label="#after slot"/>
                            <InputsText slim v-model="listLabel" name="tabsListLabel" label="Label (aria)" :maxlength="60"/>
                            <InputsText slim v-model="listName" name="tabsListName" label="Name (id prefix)" :maxlength="60"/>
                            <ButtonsButton slim outline color="neutral" class="col-span-2" @click="resetTabs">
                                Reset tabs{{ closed.length ? ` (${closed.length} closed)` : '' }}
                            </ButtonsButton>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4 flex h-full flex-col gap-3" class="@3xl/article:col-span-3">
                        <ButtonsTabs v-model="active" :name="listName" :label="listLabel" :tabs="playgroundTabs" class="h-full"
                            :variant="variant" :slim="slim" :stretch="stretch" :fill="fill" :wrap="wrap" :evenly="evenly" :grid="grid" :grid-min="gridMin" :vertical="vertical" :disabled="disabled"
                            :color="color" :activation="activation" :keep-mounted="keepMounted" :closable="closable"
                            :draggable="draggable" :group="secondBar ? 'docs-playground' : ''"
                            @update:tabs="(tabs) => { tabList = strip(tabs); lastChange = 'tabs changed'; }"
                            @change="(value, previous) => lastChange = `${previous} ⇒ ${value}`"
                            @close="(value) => { tabList = tabList.filter((tab) => tab.value !== value); lastChange = `closed ${value}`; }">
                            <template v-if="showBefore" #before>
                                <span class="flex-center gap-1 text-xs font-bold opacity-70 whitespace-nowrap"><Icon name="tabler:folder" class="text-base"/> Media</span>
                            </template>
                            <template v-if="showAfter" #after>
                                <ButtonsButton :slim="slim" icon outline color="neutral" aria-label="Reset tabs" v-tip="'Reset tabs'" @click="resetTabs">
                                    <Icon name="tabler:refresh" class="text-base"/>
                                </ButtonsButton>
                            </template>
                            <template v-if="withPanels" #default="{ tab }">
                                <div class="h-full p-3 rounded-md input-bg input-ring text-sm flex flex-col gap-2">
                                    <span>Panel: <b>{{ tab.label || tab.tip }}</b></span>
                                    <!-- type here, switch tabs and come back: kept with Keep Mounted -->
                                    <InputsText slim :name="`tabsPanelNote-${tab.value}`" placeholder="Type, switch tabs, come back…" :maxlength="-1"/>
                                </div>
                            </template>
                        </ButtonsTabs>
                        <!-- second bar in the same group: drag tabs between the bars (needs Draggable) -->
                        <template v-if="secondBar">
                            <p class="text-2xs opacity-60">Second bar (group "docs-playground"){{ draggable ? ' - drag tabs between the bars' : ' - turn on Draggable to move tabs' }}</p>
                            <ButtonsTabs v-model="secondActive" name="docsTabsPlaygroundSecond" label="Second bar" :tabs="secondPlaygroundTabs"
                                :variant="variant" :slim="slim" :color="color" :closable="closable" :draggable="draggable" group="docs-playground"
                                @update:tabs="(tabs) => secondTabs = strip(tabs)" :keep-mounted="keepMounted"
                                @close="(value) => secondTabs = secondTabs.filter((tab) => tab.value !== value)">
                                <template v-if="withPanels" #default="{ tab }">
                                    <div class="p-3 rounded-md input-bg input-ring text-sm">Second bar panel: <b>{{ tab.label || tab.tip }}</b></div>
                                </template>
                            </ButtonsTabs>
                        </template>
                        <p class="text-xs opacity-60 font-mono">v-model: {{ active }} · tabs: {{ tabList.map((tab) => tab.label || tab.value).join(', ') || '-' }} · last change: {{ lastChange || '-' }}</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>Emitted events (besides update:modelValue).</template>
                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>Panels and custom tab content.</template>
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>All props are optional.</template>
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
