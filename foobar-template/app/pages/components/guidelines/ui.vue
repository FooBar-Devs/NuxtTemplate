<!-- @version 1.2.0 (GuideUI, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const pageSections = [
        { id: 'principles', title: 'Principles' },
        { id: 'colors', title: 'Color Tokens' },
        { id: 'surfaces', title: 'Surfaces & Elevation' },
        { id: 'typography', title: 'Typography' },
        { id: 'spacing', title: 'Spacing & Layout' },
        { id: 'density', title: 'Sizes & Density' },
        { id: 'components', title: 'Choosing Components' },
        { id: 'states', title: 'Interaction States' },
        { id: 'feedback', title: 'Feedback' },
        { id: 'icons', title: 'Icons' },
        { id: 'motion', title: 'Motion' },
        { id: 'layering', title: 'Layering (z-index)' },
        { id: 'theming', title: 'Theming & Dark Mode' },
        { id: 'copy', title: 'Language & Copy' },
    ];

    const principles = [
        { icon: 'tabler:palette', title: 'Theme first', text: 'Every color comes from a theme token. A user theme must be able to restyle every screen without touching code.' },
        { icon: 'tabler:moon', title: 'Light and dark, always', text: 'Each color class is written as a light/dark pair. A screen is done when it looks right in both modes.' },
        { icon: 'tabler:layout-distribute-vertical', title: 'Compact and calm', text: 'Prefer slim controls, small type and generous grouping over large blocks. Let spacing, not borders, separate content.' },
        { icon: 'tabler:blur', title: 'Glass surfaces', text: 'Panels sit on the gradient background as translucent, blurred glass that follows the user\'s card opacity and blur settings.' },
        { icon: 'tabler:hand-click', title: 'Visible feedback', text: 'Every interactive element has a hover, focus and disabled state. Explain with tooltips and popups, never with native titles or alerts.' },
        { icon: 'tabler:components', title: 'Reuse before you build', text: 'Use the existing components and utilities. A new pattern is added as a component with a docs page, not copied between screens.' },
    ];

    // light/dark token pairs; full class names are listed so Tailwind can find them
    const colorTokens = [
        { name: 'Primary', token: 'primary', use: 'Main actions, selection, focus rings, active tabs.', swatch: 'bg-UI-primary-light dark:bg-UI-primary-dark' },
        { name: 'Secondary', token: 'secondary', use: 'Secondary emphasis, links, snap guides.', swatch: 'bg-UI-secondary-light dark:bg-UI-secondary-dark' },
        { name: 'Confirm', token: 'confirm', use: 'Success messages and confirming actions.', swatch: 'bg-UI-confirm-light dark:bg-UI-confirm-dark' },
        { name: 'Warning', token: 'warning', use: 'Reset/undo-style actions and warnings.', swatch: 'bg-UI-warning-light dark:bg-UI-warning-dark' },
        { name: 'Error', token: 'error', use: 'Errors, validation and destructive actions.', swatch: 'bg-UI-error-light dark:bg-UI-error-dark' },
        { name: 'Second background', token: 'bg', use: 'Solid surfaces, input fills, dropdown lists.', swatch: 'bg-UI-bg-light dark:bg-UI-bg-dark' },
    ];

    const textTokens = [
        { name: 'Text on background', classes: 'text-UI-text-dark dark:text-UI-text-light', use: 'Default text on page, cards and inputs.' },
        { name: 'Text on primary', classes: 'text-UI-text-light dark:text-UI-text-dark', use: 'Text and icons on primary or other filled colors.' },
    ];

    const opacityScale = [
        { step: '/5 - /10', use: 'Subtle fills: hover backgrounds, tab tracks, selected rows (with primary).' },
        { step: '/10 - /25', use: 'Hairline borders and dividers, glass card tint, error input background.' },
        { step: '/50', use: 'Input backgrounds, muted icons, secondary rings.' },
        { step: '/60 - /80', use: 'Hover/secondary text and rings, filled status buttons (/75).' },
    ];

    const radii = [
        { cls: 'rounded-sm', use: 'Tiny elements, checkbox marks.' },
        { cls: 'rounded-md', use: 'Inputs, buttons, small controls.' },
        { cls: 'rounded-lg', use: 'Panels, list rows, tabs, popovers.' },
        { cls: 'rounded-2xl', use: 'Blocks and large containers.' },
        { cls: 'rounded-full', use: 'Marks, pills, round icon buttons.' },
    ];

    const typeScale = [
        { cls: 'text-2xs', sample: 'Eyebrow / meta', use: 'Eyebrows, table headers, helper meta. Usually uppercase with tracking-ultrawide.' },
        { cls: 'text-xs', sample: 'Labels and dense UI', use: 'Labels, slim inputs and buttons, panel content, tooltips.' },
        { cls: 'text-sm', sample: 'Body text', use: 'Default body text of pages and articles.' },
        { cls: 'text-base', sample: 'Panel title', use: 'Panel titles, emphasized lines.' },
        { cls: 'text-lg', sample: 'Section heading', use: 'Section headings inside articles.' },
        { cls: 'text-3xl', sample: 'Page title', use: 'One page title per page.' },
    ];

    const layoutUtilities = [
        { cls: 'flex-center', css: 'flex items-center justify-center' },
        { cls: 'flex-col-center', css: 'flex flex-col items-center justify-center' },
        { cls: 'flex-col-full', css: 'flex flex-col w-full h-full' },
        { cls: 'flex-center-full', css: 'flex w-full h-full items-center justify-center' },
        { cls: 'wh-full', css: 'w-full h-full' },
        { cls: 'absolute-center', css: 'absolute, centered on both axes' },
        { cls: 'translate-center', css: 'top/left 50% and -50% translate' },
        { cls: 'tl-0 · tr-0 · bl-0 · br-0', css: 'corner positioning' },
        { cls: 'px-window', css: 'responsive page padding' },
    ];

    const sizes = [
        { element: 'Input (text, number, dropdown…)', normal: 'h-12, text-sm, icon text-2xl', slim: 'h-7, text-xs, icon text-xl' },
        { element: 'Button', normal: 'h-12 px-6 text-sm', slim: 'h-7 px-3 text-xs (toolbars: h-8 px-3-4)' },
        { element: 'Icon in a button', normal: 'text-xl', slim: 'text-base - text-lg' },
        { element: 'Icon-only button', normal: 'size-8 - size-9', slim: 'size-6 - size-7' },
    ];

    const componentChoices = [
        { need: 'Text, number, multi-line or color input', use: 'InputsText · InputsNumber · InputsTextArea · InputsColor' },
        { need: 'Pick one or many from a list', use: 'InputsDropdown (multiselect for many)' },
        { need: 'Yes/no option inside a form', use: 'InputsCheckBox' },
        { need: 'Binary mode switch with an icon (e.g. theme)', use: 'ButtonsToggleButton' },
        { need: 'Expand/collapse a panel edge', use: 'ButtonsCollapseButton (or a collapsable ContainersBlock)' },
        { need: 'An action', use: 'ButtonsButton — color by meaning, outline for secondary actions' },
        { need: 'A status, tag or category', use: 'TextMark' },
        { need: 'Separate groups of content', use: 'TextLine (slim for subtle)' },
        { need: 'A themed content group or collapsible sidebar', use: 'ContainersBlock' },
        { need: 'User-resizable area', use: 'ContainersResizableDiv' },
        { need: 'Glass background inside a custom surface', use: 'ContainersBGEffect' },
        { need: 'A custom form control', use: 'InputsHelpersInputWrapper (+ Label, Messages = Hint + ErrorMessage)' },
    ];

    const buttonMeaning = [
        { color: 'primary', meaning: 'The main action of a view (Save, Done).' },
        { color: 'secondary', meaning: 'An alternative main action.' },
        { color: 'confirm', meaning: 'Positive, completing actions.' },
        { color: 'warning', meaning: 'Reversible but disruptive actions (Reset).' },
        { color: 'error', meaning: 'Destructive actions (Delete, Discard).' },
        { color: 'neutral', meaning: 'Low-emphasis utility actions.' },
    ] as const;

    const states = [
        { state: 'Hover', rule: 'Raise opacity (60-70 % -> 100 %), add a /5-/10 fill, or use the hover ring/text of input utilities.' },
        { state: 'Focus', rule: 'focus-within-input-ring / -text: a 2px primary ring. Never remove focus without a replacement.' },
        { state: 'Selected / active', rule: 'Primary border + primary/10 background, or a filled primary tab with text-on-primary.' },
        { state: 'Disabled', rule: 'opacity-25 and cursor-not-allowed; explain why in the tooltip.' },
        { state: 'Read-only', rule: 'opacity-50, text cursor; the value stays selectable.' },
        { state: 'Error', rule: 'input-*-error utilities and InputsHelpersErrorMessage under the field (via InputsHelpersMessages, next to the hint).' },
        { state: 'Loading', rule: 'Set the store\'s updating flag; buttons are disabled while it is true.' },
    ];

    const layers = [
        { layer: 'Content inside a component', z: 'z-1 … z-50', note: 'Local stacking only.' },
        { layer: 'App root', z: 'fixed, stacking context at 0', note: 'Everything inside the app shell, incl. settings.' },
        { layer: 'Full-screen modals (e.g. image editor)', z: 'z-5, teleported to body', note: 'Below floating lists so they still work inside.' },
        { layer: 'Dropdown lists, color picker', z: 'z-10, teleported to body', note: 'Floating UI attached to a control.' },
        { layer: 'Quick actions', z: 'z-1500', note: 'Top-right action strip.' },
        { layer: 'Settings panel', z: 'z-2000', note: 'Floating settings window.' },
        { layer: 'Tutorial', z: 'z-2500', note: 'Tour dim, highlight and step dialog: above the app chrome.' },
        { layer: 'Dialogs', z: 'z-3000 … z-3200', note: 'Version history and bug report 3000, bug preview 3100, confirm / prompt 3200 (always answerable).' },
        { layer: 'Runner', z: 'z-3300', note: 'Ctrl+K search: above the dialogs (it closes before running an action that opens one).' },
        { layer: 'Debugger (dev only)', z: 'z-9000', note: 'Store editor and message history (Ctrl+Shift+D): above every dialog, below popups and tooltips.' },
        { layer: 'Popups', z: 'z-10000', note: 'Toast messages, bottom left.' },
        { layer: 'Tooltip', z: 'z-20000', note: 'Always on top.' },
    ];

    const iconSets = [
        { set: 'tabler:*', use: 'The only icon set in the app (outline, one consistent stroke). Find names at tabler.io/icons.' },
        { set: 'tabler:*-filled', use: 'Filled variants, for a selected / active state next to the outline icon.' },
        { set: 'animate-spin', use: 'Loading: tabler:loader-2 with animate-spin instead of animated icon sets.' },
    ];

    const motion = [
        { cls: 'transition-150', use: 'Micro feedback: icon rotate/scale, hover nudges.' },
        { cls: 'transition-300', use: 'Default for hover, color and opacity changes.' },
        { cls: 'transition-500', use: 'Layout changes: collapsing, panels, theme switches.' },
        { cls: 'transition-1000', use: 'Large background changes only.' },
    ];

    const tooltipExample = `
<ButtonsButton slim
    @mouseenter="setTooltip('Spremi promjene')"
    @mouseleave="setTooltip()">
    Spremi
</ButtonsButton>`;

    const popupExample = `
// app/utils/messages/theme_msgs.ts
export const THEME_MSGS = {
    THEME__ERROR: { type: popupType.error, message: \`Greška pri učitavanju teme!\` },
} satisfies Record<string, T_MessageType>;

// anywhere
pushPopup(getMessage(THEME_MSGS.THEME__ERROR));`;

    const colorPairExample = `
<!-- text on background -->
<p class="text-UI-text-dark dark:text-UI-text-light">…</p>

<!-- filled primary with its text color -->
<div class="bg-UI-primary-light dark:bg-UI-primary-dark
    text-UI-text-light dark:text-UI-text-dark">…</div>

<!-- hairline border and subtle hover fill -->
<div class="border border-UI-bg-dark/10 dark:border-UI-bg-light/10
    hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5">…</div>`;

    const glassExample = `
<!-- any surface: relative + isolate + overflow-hidden + BGEffect -->
<section class="relative isolate overflow-hidden rounded-lg shadow-dark dark:shadow-light
    border border-UI-bg-dark/10 dark:border-UI-bg-light/10">
    <ContainersBGEffect/>
    …
</section>

<!-- or simply -->
<ContainersBlock>…</ContainersBlock>`;

    // demo state
    const demoText = ref('');
    const demoChecked = ref(true);
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="UI Guidelines" :tag="false">
            <template #header>
                How FooBar UI looks and behaves. Follow these rules when building screens or new components, so
                everything stays themeable, works in light and dark mode, and feels like one product.
                Examples on this page use the live theme — switch themes or modes to see them change.
            </template>

            <!-- PRINCIPLES -->
            <DocsArticleSection id="principles" title="Principles">
                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3">
                    <ContainersCard v-for="p in principles" :key="p.title" :icon="p.icon" :title="p.title" :text="p.text"/>
                </div>
            </DocsArticleSection>

            <!-- COLORS -->
            <DocsArticleSection id="colors" title="Color Tokens">
                <template #description>
                    Colors are CSS variables set by the active theme (<b>--color-UI-*</b>); for transparency use Tailwind's <b>/opacity</b> modifier or <b>color-mix()</b>.
                    Every token exists as a <b>-light</b> and a <b>-dark</b> value; always write both:
                    <b>bg-UI-primary-light dark:bg-UI-primary-dark</b>. Never use raw hex/rgb or Tailwind palette
                    colors (the only exception is black/white for overlays such as <b>bg-black/50</b>).
                </template>

                <div class="grid grid-cols-3 gap-2">
                    <ContainersCard v-for="c in colorTokens" :key="c.token" row padding="sm">
                        <div class="size-10 shrink-0 rounded-md ring-1 ring-UI-bg-dark/10 dark:ring-UI-bg-light/10" :class="c.swatch"/>
                        <div class="flex flex-col min-w-0">
                            <span class="font-bold text-xs">{{ c.name }}</span>
                            <span class="text-2xs font-mono opacity-70 truncate">UI-{{ c.token }}-light / -dark</span>
                            <span class="text-2xs opacity-70">{{ c.use }}</span>
                        </div>
                    </ContainersCard>
                </div>

                <DocsPanel icon="tabler:typography" eyebrow="tokens" title="Text colors" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="t in textTokens" :key="t.name">
                                <td class="px-4 py-2 font-bold whitespace-nowrap">{{ t.name }}</td>
                                <td class="px-4 py-2 font-mono text-2xs">{{ t.classes }}</td>
                                <td class="px-4 py-2 opacity-80">{{ t.use }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <p class="px-4 py-2 text-2xs opacity-70 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                        <b>text-dark</b> and <b>text-light</b> swap roles between modes — always use the pairs above, never one of them alone.
                    </p>
                </DocsPanel>

                <DocsPanel icon="tabler:contrast" eyebrow="tokens" title="Opacity scale" body-class="p-4">
                    <div class="grid grid-cols-[repeat(5,1fr)] gap-2 mb-3">
                        <div v-for="o in ['', '/75', '/50', '/25', '/10']" :key="o" class="flex flex-col items-center gap-1">
                            <div class="w-full h-8 rounded-md"
                                :class="{
                                    'bg-UI-primary-light dark:bg-UI-primary-dark': o === '',
                                    'bg-UI-primary-light/75 dark:bg-UI-primary-dark/75': o === '/75',
                                    'bg-UI-primary-light/50 dark:bg-UI-primary-dark/50': o === '/50',
                                    'bg-UI-primary-light/25 dark:bg-UI-primary-dark/25': o === '/25',
                                    'bg-UI-primary-light/10 dark:bg-UI-primary-dark/10': o === '/10',
                                }"/>
                            <span class="text-2xs font-mono opacity-70">primary{{ o || ' (100)' }}</span>
                        </div>
                    </div>
                    <ul class="flex flex-col gap-1 text-xs">
                        <li v-for="o in opacityScale" :key="o.step"><b class="font-mono">{{ o.step }}</b> — {{ o.use }}</li>
                    </ul>
                </DocsPanel>

                <DocsCodeExample eyebrow="Example" title="Writing color classes" description="Pairs, text-on-fill and subtle borders.">
                    {{ colorPairExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- SURFACES -->
            <DocsArticleSection id="surfaces" title="Surfaces & Elevation">
                <template #description>
                    The page sits on the theme gradient (<b>bg-light-radial</b> / <b>bg-dark-radial</b>). Content lives on
                    translucent glass surfaces made with <b>ContainersBGEffect</b>, which applies the user's card opacity
                    and blur. Use <b>ContainersCard</b>, <b>ContainersBlock</b> or <b>DocsPanel</b> instead of building surfaces by hand.
                </template>

                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3">
                    <ContainersCard variant="glass" shadow title="Glass" text='ContainersBGEffect + border + shadow. Default for panels (ContainersCard variant="glass").'/>
                    <ContainersCard variant="solid" title="Solid" text='Second background. Popovers and lists that must stay readable (variant="solid").'/>
                    <ContainersCard :blur="false" title="Field" text="input-bg + input-ring. Inputs and small info cards (the default variant)."/>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <DocsPanel icon="tabler:shadow" eyebrow="elevation" title="Shadows & borders">
                        <ul class="flex flex-col gap-1.5 text-xs">
                            <li><b class="font-mono">shadow-dark dark:shadow-light</b> — soft outer shadow for surfaces.</li>
                            <li><b class="font-mono">shadow-inner-dark dark:shadow-inner-light</b> — pressed / inset controls.</li>
                            <li><b class="font-mono">border-UI-bg-dark/10 dark:border-UI-bg-light/10</b> — hairline borders.</li>
                            <li>Never stack more than one shadow level on top of another glass surface.</li>
                        </ul>
                    </DocsPanel>
                    <DocsPanel icon="tabler:border-radius" eyebrow="shape" title="Radius">
                        <div class="flex flex-col gap-1.5 text-xs">
                            <div v-for="r in radii" :key="r.cls" class="flex items-center gap-3">
                                <div class="size-6 shrink-0 bg-UI-primary-light/25 dark:bg-UI-primary-dark/25 ring-1 ring-UI-primary-light dark:ring-UI-primary-dark" :class="r.cls"/>
                                <b class="font-mono w-24">{{ r.cls }}</b>
                                <span class="opacity-80">{{ r.use }}</span>
                            </div>
                            <p class="text-2xs opacity-70 mt-1">Radii scale with the user's radius setting — use the tokens, not arbitrary values.</p>
                        </div>
                    </DocsPanel>
                </div>

                <DocsCodeExample eyebrow="Example" title="Glass surface" description="Build surfaces from BGEffect, or use Block.">
                    {{ glassExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- TYPOGRAPHY -->
            <DocsArticleSection id="typography" title="Typography">
                <template #description>
                    The default UI font is <b>Poppins</b>; users can pick another font and a text size in the settings (Font), so
                    never hard-code a font family or a px font size: use the <b>text-*</b> scale below (it follows the chosen size)
                    and inherit the font. Use weight and opacity for hierarchy before size.
                    Labels in toolbars, tabs and headers use <b>whitespace-nowrap</b>.
                </template>

                <DocsPanel icon="tabler:text-size" eyebrow="scale" title="Type scale" body-class="p-0">
                    <table class="w-full">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="t in typeScale" :key="t.cls">
                                <td class="px-4 py-2 font-mono text-2xs whitespace-nowrap">{{ t.cls }}</td>
                                <td class="px-4 py-2 whitespace-nowrap" :class="t.cls">{{ t.sample }}</td>
                                <td class="px-4 py-2 text-xs opacity-80">{{ t.use }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>

                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3">
                    <ContainersCard>
                        <p class="text-2xs uppercase tracking-ultrawide opacity-75">Eyebrow</p>
                        <p class="text-xs opacity-70 font-mono">text-2xs uppercase tracking-ultrawide opacity-75</p>
                    </ContainersCard>
                    <ContainersCard>
                        <p class="text-xs font-bold uppercase tracking-ultrawide opacity-60">Section label</p>
                        <p class="text-xs opacity-70 font-mono">text-xs font-bold uppercase tracking-ultrawide opacity-60</p>
                    </ContainersCard>
                    <ContainersCard>
                        <p class="text-xs opacity-60">Muted helper text</p>
                        <p class="text-xs opacity-70 font-mono">opacity-60 - opacity-70</p>
                    </ContainersCard>
                </div>
            </DocsArticleSection>

            <!-- SPACING -->
            <DocsArticleSection id="spacing" title="Spacing & Layout">
                <template #description>
                    Spacing follows the 4px Tailwind scale. Use <b>gap</b> on flex/grid parents instead of margins on children.
                    Typical values: <b>gap-1 - gap-2</b> inside a control group, <b>gap-3 - gap-4</b> between groups and sections,
                    <b>p-3 - p-4</b> inside panels, <b>p-6</b> for Blocks (built in). The docs page is fluid up to <b>max-w-400</b>
                    (100rem), then centred. Layouts inside an article (Controls / Preview, card grids) stack by the article's width
                    with container queries: <b>grid-cols-1 @3xl/article:grid-cols-2</b>, not by the viewport, because the
                    sidebars take part of the screen. Wide content (code, tables) scrolls inside its own box.
                </template>

                <DocsPanel icon="tabler:layout-grid" eyebrow="utilities" title="Layout shortcuts (main.css)" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="u in layoutUtilities" :key="u.cls">
                                <td class="px-4 py-1.5 font-mono font-bold whitespace-nowrap">{{ u.cls }}</td>
                                <td class="px-4 py-1.5 opacity-80">{{ u.css }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>
            </DocsArticleSection>

            <!-- DENSITY -->
            <DocsArticleSection id="density" title="Sizes & Density">
                <template #description>
                    Most components have a normal and a <b>slim</b> size. Use normal size for primary forms and landing
                    content, slim for panels, toolbars, settings and editors. Don't mix both sizes in one row.
                </template>

                <DocsPanel icon="tabler:ruler-measure" eyebrow="sizes" title="Normal vs slim" body-class="p-0">
                    <table class="w-full text-xs">
                        <thead class="bg-UI-bg-light dark:bg-UI-bg-dark text-2xs uppercase tracking-ultrawide">
                            <tr><th class="px-4 py-1.5 text-left">Element</th><th class="px-4 py-1.5 text-left">Normal</th><th class="px-4 py-1.5 text-left">Slim</th></tr>
                        </thead>
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="s in sizes" :key="s.element">
                                <td class="px-4 py-2 font-bold">{{ s.element }}</td>
                                <td class="px-4 py-2 font-mono text-2xs">{{ s.normal }}</td>
                                <td class="px-4 py-2 font-mono text-2xs">{{ s.slim }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>

                <div class="grid grid-cols-2 gap-3 items-end">
                    <InputsText v-model="demoText" name="uiGuideNormal" label="Normal" placeholder="h-12" icon="tabler:search"/>
                    <InputsText slim v-model="demoText" name="uiGuideSlim" label="Slim" placeholder="h-7" icon="tabler:search"/>
                </div>
            </DocsArticleSection>

            <!-- COMPONENTS -->
            <DocsArticleSection id="components" title="Choosing Components">
                <DocsPanel icon="tabler:components" eyebrow="reference" title="Which component to use" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="c in componentChoices" :key="c.need">
                                <td class="px-4 py-2">{{ c.need }}</td>
                                <td class="px-4 py-2 font-mono text-2xs font-bold">{{ c.use }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>

                <DocsPanel icon="tabler:click" eyebrow="buttons" title="Button colors carry meaning">
                    <div class="grid grid-cols-3 gap-2">
                        <div v-for="b in buttonMeaning" :key="b.color" class="flex flex-col gap-1">
                            <ButtonsButton slim :color="b.color">{{ b.color }}</ButtonsButton>
                            <span class="text-2xs opacity-70">{{ b.meaning }}</span>
                        </div>
                    </div>
                    <p class="text-xs opacity-80 mt-3">
                        One filled primary button per view; other actions are outline buttons. Destructive actions are
                        error-colored and, when not undoable, ask for confirmation.
                    </p>
                </DocsPanel>
            </DocsArticleSection>

            <!-- STATES -->
            <DocsArticleSection id="states" title="Interaction States">
                <DocsPanel icon="tabler:pointer" eyebrow="states" title="State rules" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="s in states" :key="s.state">
                                <td class="px-4 py-2 font-bold whitespace-nowrap">{{ s.state }}</td>
                                <td class="px-4 py-2 opacity-80">{{ s.rule }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>

                <div class="grid grid-cols-1 @lg/article:grid-cols-3 gap-3 items-end">
                    <InputsText v-model="demoText" name="uiGuideStateNormal" label="Normal / focus" placeholder="Klikni…"/>
                    <InputsText v-model="demoText" name="uiGuideStateDisabled" label="Disabled" placeholder="Onemogućeno" disabled/>
                    <InputsCheckBox v-model="demoChecked" name="uiGuideStateCheck" label="Checked" inlineAlign/>
                </div>

                <div class="grid grid-cols-1 @lg/article:grid-cols-3 gap-3 items-end">
                    <InputsText slim v-model="demoText" name="uiGuideStateNormal" label="Normal / focus" placeholder="Klikni…"/>
                    <InputsText slim v-model="demoText" name="uiGuideStateDisabled" label="Disabled" placeholder="Onemogućeno" disabled/>
                    <InputsCheckBox slim v-model="demoChecked" name="uiGuideStateCheck" label="Checked" inlineAlign/>
                </div>
            </DocsArticleSection>

            <!-- FEEDBACK -->
            <DocsArticleSection id="feedback" title="Feedback">
                <template #description>
                    Explain controls with the app tooltip (<b>setTooltip</b> from useTooltip) — never the native
                    <b>title</b> attribute. Report results and errors with popups (<b>pushPopup</b> from usePopups) using
                    message constants from <b>app/utils/messages</b>, and ask with <b>confirmDialog</b> / <b>promptDialog</b> (usePrompt). Don't use <b>alert()</b>, <b>confirm()</b> or <b>prompt()</b>.
                </template>

                <div class="grid grid-cols-2 gap-3">
                    <DocsCodeExample eyebrow="Tooltip" title="setTooltip" description="Show on enter, clear on leave.">
                        {{ tooltipExample }}
                    </DocsCodeExample>
                    <DocsCodeExample eyebrow="Popup" title="pushPopup" description="Messages live in utils/messages." language="typescript">
                        {{ popupExample }}
                    </DocsCodeExample>
                </div>

                <div class="flex items-center gap-2">
                    <ButtonsButton slim outline @mouseenter="setTooltip('Ovo je tooltip aplikacije')" @mouseleave="setTooltip()">
                        Hover me
                    </ButtonsButton>
                    <ButtonsButton slim outline color="confirm"
                        @click="pushPopup({ type: 'success', message: 'Primjer [uspješne] poruke' })">
                        Success popup
                    </ButtonsButton>
                    <ButtonsButton slim outline color="error"
                        @click="pushPopup({ type: 'error', message: 'Primjer poruke o [grešci]' })">
                        Error popup
                    </ButtonsButton>
                </div>
            </DocsArticleSection>

            <!-- ICONS -->
            <DocsArticleSection id="icons" title="Icons">
                <template #description>
                    Icons are Tabler icons (Iconify) rendered with <b>&lt;Icon name="tabler:icon"/&gt;</b>; don't mix in other sets. Size them with text classes
                    and color them with the surrounding text color. Check that an icon name exists before using it.
                </template>

                <div class="grid grid-cols-2 gap-3">
                    <DocsPanel icon="tabler:icons" eyebrow="sets" title="Icon sets">
                        <ul class="flex flex-col gap-1.5 text-xs">
                            <li v-for="i in iconSets" :key="i.set"><b class="font-mono">{{ i.set }}</b> — {{ i.use }}</li>
                        </ul>
                    </DocsPanel>
                    <DocsPanel icon="tabler:photo" eyebrow="sizes" title="Icon sizes">
                        <div class="flex items-end gap-4">
                            <div v-for="s in ['text-base', 'text-lg', 'text-xl', 'text-2xl']" :key="s" class="flex flex-col items-center gap-1">
                                <Icon name="tabler:star" :class="s"/>
                                <span class="text-2xs font-mono opacity-70">{{ s }}</span>
                            </div>
                        </div>
                        <p class="text-xs opacity-80 mt-3">Icon-only buttons always get a tooltip.</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- MOTION -->
            <DocsArticleSection id="motion" title="Motion">
                <template #description>
                    Motion is short and functional. Use the transition utilities from main.css; animate opacity, color,
                    transform and size — not layout-heavy properties on large lists. Movement uses <b>ease-out</b>.
                </template>

                <div class="grid grid-cols-4 gap-2">
                    <ContainersCard v-for="m in motion" :key="m.cls" padding="md" class="group">
                        <div class="h-2 w-1/4 rounded-full bg-UI-primary-light dark:bg-UI-primary-dark group-hover:w-full ease-out" :class="m.cls"/>
                        <b class="font-mono text-xs">{{ m.cls }}</b>
                        <span class="text-2xs opacity-70">{{ m.use }}</span>
                    </ContainersCard>
                </div>
                <p class="text-xs opacity-70">Hover a card to preview its duration.</p>
            </DocsArticleSection>

            <!-- LAYERING -->
            <DocsArticleSection id="layering" title="Layering (z-index)">
                <template #description>
                    The app root is a fixed element and therefore its own stacking context. Floating UI is teleported to
                    <b>body</b> and layered as below. A full-screen modal must stay below <b>z-10</b> so dropdown lists and
                    color pickers opened inside it remain visible.
                </template>

                <DocsPanel icon="tabler:stack-2" eyebrow="layers" title="Stacking order" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="l in layers" :key="l.layer">
                                <td class="px-4 py-2 font-bold">{{ l.layer }}</td>
                                <td class="px-4 py-2 font-mono text-2xs whitespace-nowrap">{{ l.z }}</td>
                                <td class="px-4 py-2 opacity-80">{{ l.note }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>
            </DocsArticleSection>

            <!-- THEMING -->
            <DocsArticleSection id="theming" title="Theming & Dark Mode">
                <template #description>
                    Themes are stored in <b>themeStore</b>: each theme has a <b>light</b> and a <b>dark</b> color list and
                    optional background images. Both lists are written to <b>&lt;html&gt;</b> as CSS variables (the other
                    mode's first, the active one last, as they share the text and scrollbar names), so a token of the
                    other mode such as <b>bg-UI-bg-dark</b> in light mode follows the theme too. The
                    <b>dark</b> class on &lt;html&gt; and the app root enables the <b>dark:</b> variant; a part of the page
                    can be put in one mode with the <b>dark</b> or <b>light</b> class (a <b>.light</b> inside dark mode
                    turns <b>dark:</b> off again), with that mode's CSS variables on it
                    (<b>@custom-variant dark (&amp;:where(.dark, .dark *):not(:where(.light, .light *)))</b>). The app
                    root never gets <b>light</b>, so a <b>.dark</b> part works in light mode.
                </template>

                <DocsPanel icon="tabler:sun-moon" eyebrow="rules" title="Theming rules">
                    <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                        <li>Read the mode from <b>themeStore.isDarkMode</b>; switch it with <b>themeStore.toggleTheme()</b> (pass <b>{ x, y }</b> in viewport px for the circle reveal from that point), set it with <b>themeStore.setDarkMode(dark)</b>.</li>
                        <li>Teleported elements (lists, pickers) are outside the app root — give them the <b>dark</b> class from the store when needed.</li>
                        <li>Inline colors (<b>:style</b>) must use variables: <b>var(--color-UI-primary-light)</b>, or <b>color-mix(in srgb, var(--color-UI-primary-light) 50%, transparent)</b> for transparency.</li>
                        <li>Gradients and the page background come from <b>--color-UI-bg-gradient-light/-dark</b>.</li>
                        <li>Theme images are positioned with plain CSS and edited in the visual image editor; keep decorative images behind content (negative z-index).</li>
                        <li>Test every new screen with at least two themes and both modes.</li>
                    </ul>
                </DocsPanel>
            </DocsArticleSection>

            <!-- COPY -->
            <DocsArticleSection id="copy" title="Language & Copy">
                <DocsPanel icon="tabler:language" eyebrow="copy" title="Writing rules">
                    <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                        <li>App UI text (labels, buttons, tooltips, popups) is <b>Croatian</b>; documentation and code comments are <b>English</b>.</li>
                        <li>Buttons are short verbs: <i>Spremi</i>, <i>Poništi</i>, <i>Odustani</i>, <i>Ukloni</i>.</li>
                        <li>Labels are nouns without a trailing colon; helper text goes in <b>description</b>, not the label.</li>
                        <li>Errors say what happened and, when possible, how to fix it.</li>
                        <li>Highlight a value inside a popup with square brackets: <i>Tema [Ime] je spremljena</i>.</li>
                    </ul>
                </DocsPanel>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
