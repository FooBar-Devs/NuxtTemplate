<!-- @version 1.1.1 (GuideCode, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const pageSections = [
        { id: 'stack', title: 'Stack' },
        { id: 'structure', title: 'Project Structure' },
        { id: 'auto-imports', title: 'Auto-imports & Names' },
        { id: 'naming', title: 'Naming' },
        { id: 'anatomy', title: 'Component Anatomy' },
        { id: 'props', title: 'Props' },
        { id: 'events', title: 'Events & v-model' },
        { id: 'templates', title: 'Templates' },
        { id: 'scripts', title: 'Scripts' },
        { id: 'styling', title: 'Styling' },
        { id: 'state', title: 'State & Stores' },
        { id: 'forms', title: 'Forms & Validation' },
        { id: 'feedback', title: 'Messages, Tooltips & Popups' },
        { id: 'docs-workflow', title: 'Documenting Components' },
        { id: 'versioning', title: 'Component Versions' },
        { id: 'formatting', title: 'Formatting' },
        { id: 'checklist', title: 'Checklist' },
    ];

    const stack = [
        { name: 'Nuxt 4', note: 'SPA mode (ssr: false), file-based routing, auto-imports.' },
        { name: 'Vue 3 + TypeScript', note: '<script setup lang="ts"> in every component.' },
        { name: 'Tailwind CSS 4', note: 'CSS-first config in app/assets/css/main.css (@theme, @utility, @custom-variant).' },
        { name: 'Pinia', note: 'Setup stores, persisted to localStorage with pinia-plugin-persistedstate.' },
        { name: 'VeeValidate + yup', note: 'useField in every form input; schemas with yup.' },
        { name: '@nuxt/icon', note: 'Tabler icons (Iconify) via <Icon name="tabler:icon"/>.' },
        { name: 'VueUse', note: 'Utilities such as onClickOutside, auto-imported.' },
    ];

    const structure = `
app/
├─ app.vue                  app shell: quick actions, settings, tooltip, popups, pages
├─ assets/css/main.css      Tailwind config, theme tokens, custom utilities
├─ components/
│  ├─ app/                  app shell pieces; single files flat (Tooltip, Runner, Background…),
│  │  │                     a feature with parts in its own folder, root file named like it
│  │  ├─ context-menu/      ContextMenu, ContextMenuList
│  │  ├─ debugger/          Debugger, DebuggerConsole, DebuggerStores, DebuggerStoreField
│  │  ├─ popups/            Popups, PopupsItem
│  │  ├─ report-bug/        ReportBugDialog, ReportBugPreview
│  │  └─ settings/          Settings, SettingsUI, SettingsFont, SettingsEffects
│  │     ├─ theme/          ThemeSelector, ThemeActions, ThemeColorPreview, ThemeColorEditor, ThemeImageEditor
│  │     └─ visual-image-editor/  visual image editor split into parts (index, Stage, Header, panels)
│  ├─ buttons/              buttons (Button, ToggleButton, CollapseButton, Tabs)
│  ├─ inputs/               form controls (Text, Number, Dropdown, CheckBox, Color…)
│  │  └─ helpers/           building blocks for inputs (Label, Hint, ErrorMessage, Messages, InputWrapper)
│  ├─ text/                 inline text elements (Mark, Line)
│  ├─ containers/           layout containers (Block, ResizableDiv, BGEffect, ImagePreview)
│  └─ docs/                 documentation site (shell, article, components)
├─ composables/             shared reactive helpers (useTooltip, usePopups)
├─ pages/                   routes; docs pages live in pages/components/…
├─ plugins/                 third-party component registration
├─ stores/                  Pinia stores (themeStore)
├─ types/                   global .d.ts types (declare global)
└─ utils/                   pure helpers, grouped in folders (themes/, messages/, docs/, styles/)
scripts/
└─ docs_generator.py        GUI that generates a docs page for a component`;

    const autoImports = [
        { what: 'Components', rule: 'Name = folder path + file name in PascalCase: components/inputs/helpers/Label.vue -> <InputsHelpersLabel>. A file name that starts with its folder name is not repeated.' },
        { what: 'Docs components', rule: 'components/docs/components/* get the Docs prefix without the path: <DocsPanel>, <DocsPropsTable>.' },
        { what: 'Composables', rule: 'Exports of composables/*.ts and composables/*/*.ts are global (setTooltip, pushPopup).' },
        { what: 'Utils', rule: 'Exports of utils/*.ts and utils/*/*.ts are global (JSONIFY, parseCssStyle, docsSections). Keep export names unique.' },
        { what: 'Stores', rule: 'useThemeStore() is available everywhere.' },
        { what: 'Types', rule: 'Global types are declared in types/*.d.ts inside declare global — no imports needed.' },
    ];

    const naming = [
        { thing: 'Component files', rule: 'PascalCase in lowercase folders', example: 'containers/ResizableDiv.vue' },
        { thing: 'Pages', rule: 'lowercase, one word per route segment', example: 'pages/components/inputs/textarea.vue' },
        { thing: 'Composables', rule: 'useCamelCase.ts', example: 'composables/useTooltip.ts' },
        { thing: 'Stores', rule: 'camelCaseStore.ts exporting useXStore', example: 'stores/themeStore.ts -> useThemeStore' },
        { thing: 'Variables & functions', rule: 'camelCase, functions start with a verb', example: 'selectedTheme, applyColorsToRoot()' },
        { thing: 'Constants', rule: 'UPPER_SNAKE_CASE at the top of the script', example: 'MAX_IMAGES, SNAP_DISTANCE' },
        { thing: 'Message keys', rule: 'WHAT_HAPPENED__TYPE inside a *_MSGS object', example: 'THEME_NAME_ALREADY_EXISTS__WARNING' },
        { thing: 'Global types', rule: 'PascalCase; shared message types use the T_ prefix', example: 'ColorTheme, T_Message' },
        { thing: 'Props / emits', rule: 'camelCase in script, kebab-case in templates', example: 'errorPosition -> :error-position' },
        { thing: 'Custom utilities', rule: 'kebab-case, named by what they do', example: 'flex-center, input-bg, transition-300' },
    ];

    const anatomyExample = `
<script setup lang="ts">
    // 1. imports and local types (only what is not auto-imported)
    import type { Directive } from 'vue';
    type Variant = 'light' | 'dark';

    // 2. props, then models and emits
    const props = defineProps({ ... });
    const open = defineModel<boolean>('open', { default: false });
    const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

    // 3. stores and composables
    const themeStore = useThemeStore();

    // 4. constants
    const MAX_IMAGES = 10;

    // 5. state (refs), template refs
    const selected = ref(0);
    const container = ref<HTMLElement | null>(null);

    // 6. computed values
    const current = computed(() => images.value[selected.value]);

    // 7. functions (each with a one-line comment)
    // Selects an image by index; -1 deselects
    const selectImage = (index: number) => { ... };

    // 8. watchers
    watch(() => props.modelValue, (value) => { ... });

    // 9. lifecycle (always clean up what you add)
    onMounted(() => window.addEventListener('resize', onResize));
    onBeforeUnmount(() => window.removeEventListener('resize', onResize));

    // 10. exposed API
    defineExpose({ selectImage });
<\/script>

<template>
    ...
</template>

<!-- optional, only for transitions or third-party overrides -->
<style scoped> ... </style>`;

    const propsExample = `
import { inputBaseProps } from '~/utils/inputs/props';

const props = defineProps({
    // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
    ...inputBaseProps,

    // line orientation
    vertical:  { type: Boolean, default: false, required: false },

    // line thickness in pixels
    thickness: { type: Number,  default: 4,     required: false },
});`;

    const eventsExample = `
// Vue v-model emit definition
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

// Central update function (syncs local + parent state)
const update = (value: string) => {
    emit('update:modelValue', value);
    inputValue.value = value;
};

// Keep internal value in sync if parent changes modelValue externally
watch(() => props.modelValue, (newValue) => inputValue.value = newValue);

// Expose method for parent components
defineExpose({ update });`;

    const templateExample = `
<template>
    <!-- BLOCK WRAPPER -->
    <div class="relative flex p-8 overflow-hidden transition-500
        text-UI-text-dark dark:text-UI-text-light"
        :class="[
            // visual style modifiers
            { 'rounded-2xl' : rounded },
            { 'shadow-dark dark:shadow-light' : shadow },

            // collapsed vs expanded state
            collapsable && collapse ? 'min-w-0! p-1.5!' : expandedClass,
        ]">

        <!-- BACKGROUND EFFECT -->
        <ContainersBGEffect/>

        <slot/>
    </div>
</template>`;

    const storeExample = `
export const useThemeStore = defineStore('themeStore', () => {
    // state
    const isDarkMode = ref(false);
    const selectedTheme = ref(JSONIFY(defaultColorTheme) as ColorTheme);

    // getters
    const themeName = computed(() => selectedTheme.value.name);

    // actions
    const toggleTheme = async (): Promise<void> => {
        isDarkMode.value = !isDarkMode.value;
        setRootStyle();
    };

    return { isDarkMode, selectedTheme, themeName, toggleTheme };
}, {
    persist: { storage: localStorage },
});`;

    const formExample = `
// reactive reference to field name
const name = toRef(props, 'name');

// form field integration (vee-validate useField)
const { value: inputValue, errorMessage, handleBlur, handleChange } = useField(name, undefined, {
    initialValue: props.modelValue,
});`;

    const messagesExample = `
// app/utils/messages/theme_msgs.ts
export const THEME_MSGS = {
    THEME__ERROR: {
        type: popupType.error,
        message: \`Greška pri učitavanju teme!\`,
    },
    // dynamic message
    THEME_SAVED__SUCCESS: (name: string) => ({
        type: popupType.success,
        message: \`Tema [\${name}] je spremljena!\`,
    }),
} satisfies Record<string, T_MessageType>;

// usage
pushPopup(getMessage(THEME_MSGS.THEME_SAVED__SUCCESS, theme.name));`;

    const docsExample = `
const documentedProps = [
    { property: 'vertical', description: 'Renders the line vertically.', type: 'boolean', default: false, required: false },
];

const pageSections = [
    { id: 'basic-usage', title: 'Basic Usage' },
    { id: 'live-example', title: 'Live Example' },
    { id: 'props', title: 'Props' },
];`;

    // what each part of a component version means
    const versionRules = [
        { part: 'Major', when: 'Existing usages break', example: 'Renamed or moved (new tag name), a prop / slot / event removed or renamed, a changed layout (ContainersBlock 3.0.0: children no longer laid out by the block)' },
        { part: 'Minor', when: 'New capability, old usages still work', example: 'A new prop, slot, variant or behaviour (ButtonsTabs: fill, menu)' },
        { part: 'Patch', when: 'Any other change: a fix or a small visual tweak', example: 'No API change: a bug fix (AppTooltip 1.1.1: re-placed when its text changes) or a style tweak (InputsRadioGroup 1.0.1: blurred option cards)' },
    ];

    const versionRegistryExample = `
// app/utils/componentVersions.ts
export const componentVersions = {
    InputsText:   { version: '1.4.0', since: '0.2.0',  file: 'inputs/Text.vue' },  // file: relative to app/components
    InputsFile:   { version: '1.0.0', since: '0.13.0', file: 'inputs/File.vue' },
    …
};

export const guideVersions = {
    GuideCode:    { version: '1.1.0', since: '0.9.0',  file: 'components/guidelines/code.vue' },  // relative to app/pages
    …
};`;

    const versionCommentExample = `
<!-- first line of app/components/inputs/File.vue -->
<!-- @version 1.0.0 (InputsFile, see utils/componentVersions.ts) -->
<script setup lang="ts">
    …

<!-- a part of a bigger component (app/components/containers/panels/Group.vue) -->
<!-- @version-of ContainersPanels (versioned with its parent, see utils/componentVersions.ts) -->

<!-- app/utils/docs/navigation.ts: shows the version in the docs navigation and next to the page title -->
{ title: 'File Input', path: '/components/inputs/file', component: 'InputsFile', icon: 'tabler:file-upload' },
{ title: 'Code Guidelines', path: '/components/guidelines/code', guide: 'GuideCode', icon: 'tabler:code' },`;

    const formatting = [
        '4 spaces for indentation, also inside <script> and <template> (the script body is indented one level).',
        'Semicolons at the end of statements; trailing commas in multi-line objects and arrays.',
        'Single quotes in TypeScript, double quotes for template attributes; template literals for interpolation.',
        'Align related declarations in columns (props, handle tables) when it improves scanning.',
        'Self-closing components without a space: <TextLine slim/>.',
        'Wrap long attribute lists and class strings onto indented lines; keep one concern per line.',
        'One blank line between logical groups; section comments in templates are UPPERCASE: <!-- HEADER -->.',
        'Comments explain intent ("why"), not syntax. Every function gets a one-line comment.',
    ];

    const checklist = [
        'Colors only through UI tokens, written as light/dark pairs.',
        'Works in light and dark mode and with at least two themes.',
        'Slim/normal size respected; text sizes from the scale.',
        'Hover, focus, disabled (and error) states exist.',
        'Tooltips via setTooltip, messages via pushPopup — no title, alert or confirm.',
        'Props documented with comments, required: false and defaults.',
        'Listeners, timers and observers are removed in onBeforeUnmount.',
        'Floating UI is teleported and layered per the z-index table.',
        'UI text in Croatian, code and docs in English.',
        'Docs page added or updated, navigation entry with an icon.',
        'Version bumped in utils/componentVersions.ts and in the file’s @version comment (npm run versions:check passes).',
    ];
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Code Guidelines" :tag="false">
            <template #header>
                How the code in this template is organized and written. New components, pages and stores should
                follow the same structure, so any file can be read the same way as the ones already in the project.
            </template>

            <!-- STACK -->
            <DocsArticleSection id="stack" title="Stack">
                <DocsPanel icon="tabler:stack-2" eyebrow="technology" title="What the template is built with" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="s in stack" :key="s.name">
                                <td class="px-4 py-2 font-bold whitespace-nowrap">{{ s.name }}</td>
                                <td class="px-4 py-2 opacity-80">{{ s.note }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>
            </DocsArticleSection>

            <!-- STRUCTURE -->
            <DocsArticleSection id="structure" title="Project Structure">
                <template #description>
                    Put a file where its kind lives. Components are grouped by what they are (inputs, text, containers),
                    not by the page that uses them. Helpers that only exist to build other components go into a
                    <b>helpers/</b> subfolder. A feature made of several components gets its own kebab-case folder; its
                    root file is named like the folder and its parts start with the folder name, so Nuxt does not repeat
                    it (<b>app/popups/Popups.vue</b> ⇒ &lt;AppPopups&gt;, <b>PopupsItem.vue</b> ⇒ &lt;AppPopupsItem&gt;).
                    Every component carries its own version; see <a href="#versioning" class="text-link">Component Versions</a>.
                </template>

                <DocsCodeExample eyebrow="Tree" title="Folders" description="foobar-template/" language="typescript">
                    {{ structure }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- AUTO-IMPORTS -->
            <DocsArticleSection id="auto-imports" title="Auto-imports & Names">
                <template #description>
                    Nuxt auto-imports components, composables, utils and stores (configured in <b>nuxt.config.ts</b>).
                    Don’t import them manually; import only from libraries and for types.
                </template>

                <DocsPanel icon="tabler:file-import" eyebrow="rules" title="What is global" body-class="p-0">
                    <table class="w-full text-xs">
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="a in autoImports" :key="a.what">
                                <td class="px-4 py-2 font-bold whitespace-nowrap align-top">{{ a.what }}</td>
                                <td class="px-4 py-2 opacity-80">{{ a.rule }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>
                <p class="text-xs opacity-70">
                    Moving a component to another folder changes its name — update every usage and its docs page.
                </p>
            </DocsArticleSection>

            <!-- NAMING -->
            <DocsArticleSection id="naming" title="Naming">
                <DocsPanel icon="tabler:abc" eyebrow="conventions" title="Names" body-class="p-0">
                    <table class="w-full text-xs">
                        <thead class="bg-UI-bg-light dark:bg-UI-bg-dark text-2xs uppercase tracking-ultrawide">
                            <tr><th class="px-4 py-1.5 text-left">What</th><th class="px-4 py-1.5 text-left">Rule</th><th class="px-4 py-1.5 text-left">Example</th></tr>
                        </thead>
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="n in naming" :key="n.thing">
                                <td class="px-4 py-2 font-bold whitespace-nowrap">{{ n.thing }}</td>
                                <td class="px-4 py-2 opacity-80">{{ n.rule }}</td>
                                <td class="px-4 py-2 font-mono text-2xs">{{ n.example }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>
            </DocsArticleSection>

            <!-- ANATOMY -->
            <DocsArticleSection id="anatomy" title="Component Anatomy">
                <template #description>
                    A single-file component is ordered <b>script -> template -> style</b>. Inside the script, keep this
                    order so every file reads top to bottom the same way.
                </template>

                <DocsCodeExample eyebrow="Order" title="Script setup layout" description="Skip sections a component does not need.">
                    {{ anatomyExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <template #description>
                    Use the runtime object syntax: <b>{ type, default, required }</b> for every prop, with
                    <b>required: false</b> written out. Group props under a short comment and add an inline comment per
                    prop. Use <b>PropType</b> for unions and literal types. Every prop appears in the component’s docs page.
                </template>

                <DocsCodeExample eyebrow="Example" title="defineProps" description="Grouped, commented, aligned." language="typescript">
                    {{ propsExample }}
                </DocsCodeExample>

                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Boolean props describe the non-default look or behaviour: <b>slim</b>, <b>vertical</b>, <b>disabled</b>.</li>
                    <li>Class override props end with <b>Class</b>: <b>inputClass</b>, <b>expandedClass</b>.</li>
                    <li>Form inputs spread the shared base props from <b>utils/inputs/props.ts</b> (<b>inputBaseProps</b>: disabled, readonly, required, label, description, error*, slim) instead of copying them. Import them explicitly, since <b>defineProps</b> is hoisted. Override a single prop after the spread when its default differs.</li>
                    <li>Typed <b>defineProps&lt;{…}&gt;()</b> with <b>withDefaults</b> is fine for internal docs components.</li>
                </ul>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events & v-model">
                <template #description>
                    Emits are typed. A component with a value implements <b>v-model</b> through <b>modelValue</b> +
                    <b>update:modelValue</b>, routes every change through one <b>update()</b> function, watches
                    <b>modelValue</b> for outside changes and exposes <b>update</b>. Use <b>defineModel</b> for simple
                    two-way state such as <b>v-model:open</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="v-model pattern" description="From the input components." language="typescript">
                    {{ eventsExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- TEMPLATES -->
            <DocsArticleSection id="templates" title="Templates">
                <template #description>
                    Mark each part of a template with an UPPERCASE comment. Put static classes in <b>class</b> and
                    conditional ones in a <b>:class</b> array with a comment per group. Keep light/dark pairs next to
                    each other.
                </template>

                <DocsCodeExample eyebrow="Example" title="Template structure" description="From ContainersBlock.">
                    {{ templateExample }}
                </DocsCodeExample>

                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Class order: layout -> position -> size -> spacing -> typography -> color -> effects -> transition.</li>
                    <li>Prefer the shortcut utilities (<b>flex-center</b>, <b>wh-full</b>…) over long equivalents.</li>
                    <li>Use the important suffix (<b>h-9!</b>) only to override a child component’s defaults.</li>
                    <li>Keep logic out of templates: move anything longer than a short expression into a computed or function.</li>
                    <li>Floating elements (lists, pickers, modals) use <b>&lt;Teleport to="body"&gt;</b>.</li>
                </ul>
            </DocsArticleSection>

            <!-- SCRIPTS -->
            <DocsArticleSection id="scripts" title="Scripts">
                <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                    <li>Functions are <b>const</b> arrow functions with a one-line comment above them: <i>// Collapses only the width</i>.</li>
                    <li><b>ref</b> for state, <b>computed</b> for anything derived — don’t store values you can compute.</li>
                    <li>No <b>any</b> in new code; type template refs: <b>ref&lt;HTMLElement | null&gt;(null)</b>.</li>
                    <li>Early returns instead of nested ifs.</li>
                    <li>Pointer events (<b>pointerdown/move/up</b>) for dragging; throttle move handlers with <b>requestAnimationFrame</b>.</li>
                    <li>Every listener, timer, observer and animation frame added is removed in <b>onBeforeUnmount</b>.</li>
                    <li>Use template refs instead of <b>document.querySelector</b>; reach for the DOM only for measuring.</li>
                    <li>Deep copies with <b>JSONIFY()</b>, comparisons with <b>STRINGIFY()</b>; delays with <b>await wait(seconds)</b>.</li>
                    <li>Watchers that save to stores use <b>debouncedWatch(getter, callback, key)</b>.</li>
                </ul>
            </DocsArticleSection>

            <!-- STYLING -->
            <DocsArticleSection id="styling" title="Styling">
                <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                    <li>Style with Tailwind utilities; the design rules are on the <NuxtLink to="/components/guidelines/ui" class="text-link">UI Guidelines</NuxtLink> page.</li>
                    <li>A repeated combination becomes an <b>@utility</b> in main.css, placed in the matching section (TRANSITION, FLEX, STYLE…).</li>
                    <li>New theme tokens are added to <b>@theme</b> as <b>--color-UI-*-light</b> / <b>-dark</b> and to every theme’s color lists.</li>
                    <li><b>&lt;style&gt;</b> blocks only for transitions, keyframes or third-party overrides; use <b>scoped</b>.</li>
                    <li>Inline <b>:style</b> only for computed values (positions, sizes, theme variables).</li>
                </ul>
            </DocsArticleSection>

            <!-- STATE -->
            <DocsArticleSection id="state" title="State & Stores">
                <template #description>
                    Global state lives in Pinia setup stores: refs for state, computed for getters, functions for actions,
                    and an explicit return object. Persisted stores use <b>persist: { storage: localStorage }</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Setup store" description="Shortened themeStore." language="typescript">
                    {{ storeExample }}
                </DocsCodeExample>

                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Components change store state through actions when more than one field changes.</li>
                    <li>Copy objects with <b>JSONIFY</b> when moving them between store fields (selected vs. default theme).</li>
                    <li>Long-running actions set <b>updating</b> and reset it via <b>pushPopup(msg, { unlock: updating })</b>.</li>
                </ul>
            </DocsArticleSection>

            <!-- FORMS -->
            <DocsArticleSection id="forms" title="Forms & Validation">
                <template #description>
                    Every input registers with VeeValidate through <b>useField</b>, keyed by its <b>name</b>. Names must be
                    unique on a page. Validation rules come from yup schemas on the form; the input only shows
                    <b>errorMessage</b> through <b>InputsHelpersInputWrapper</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="useField in an input" description="Shared by all inputs." language="typescript">
                    {{ formExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- FEEDBACK -->
            <DocsArticleSection id="feedback" title="Messages, Tooltips & Popups">
                <template #description>
                    Popup texts are constants in <b>app/utils/messages/*_msgs.ts</b> (one file per area), typed with
                    <b>satisfies Record&lt;string, T_MessageType&gt;</b>. Dynamic messages are functions. Show them with
                    <b>pushPopup(getMessage(...))</b>; show hints with <b>setTooltip(text)</b> / <b>setTooltip()</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Message constants" description="Static and dynamic messages." language="typescript">
                    {{ messagesExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- DOCS WORKFLOW -->
            <DocsArticleSection id="docs-workflow" title="Documenting Components">
                <template #description>
                    Every reusable component has a page in <b>app/pages/components/…</b> and an entry (with an icon) in
                    <b>app/utils/docs/navigation.ts</b>. Generate a first version with
                    <b>python3 scripts/docs_generator.py</b>, then refine the texts.
                </template>

                <ol class="flex flex-col gap-1 text-xs list-decimal pl-4">
                    <li>Header: what the component is for, in one or two sentences.</li>
                    <li><b>Basic Usage</b>: the smallest working template plus the rendered result.</li>
                    <li><b>Live Example</b>: a Controls panel and a Preview panel.</li>
                    <li><b>Slots</b>, <b>Events</b>, <b>Methods</b> when the component has them.</li>
                    <li><b>Props</b>: one row per prop, matching the component’s comments and defaults.</li>
                </ol>

                <DocsCodeExample eyebrow="Example" title="Docs page data" description="Rows for the tables and the On This Page list." language="typescript">
                    {{ docsExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- VERSIONING -->
            <DocsArticleSection id="versioning" title="Component Versions">
                <template #description>
                    Every component has its own semantic version, independent of the app version in the version history.
                    It tells whoever uses a component whether an update is safe: a new <b>major</b> needs their code
                    checked, a <b>minor</b> or <b>patch</b> does not. Guide pages (these guidelines, Languages, Themes) are
                    versioned the same way. Versions are shown in the docs navigation and as a badge next to the page title.
                </template>

                <DocsPanel icon="tabler:versions" eyebrow="semver" title="Which number to raise" body-class="p-0">
                    <table class="w-full text-xs">
                        <thead class="bg-UI-bg-light dark:bg-UI-bg-dark text-2xs uppercase tracking-ultrawide">
                            <tr><th class="px-4 py-1.5 text-left">Part</th><th class="px-4 py-1.5 text-left">When</th><th class="px-4 py-1.5 text-left">Examples</th></tr>
                        </thead>
                        <tbody class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10">
                            <tr v-for="r in versionRules" :key="r.part">
                                <td class="px-4 py-2 font-bold whitespace-nowrap align-top">{{ r.part }}</td>
                                <td class="px-4 py-2 whitespace-nowrap align-top">{{ r.when }}</td>
                                <td class="px-4 py-2 opacity-80">{{ r.example }}</td>
                            </tr>
                        </tbody>
                    </table>
                </DocsPanel>

                <ol class="flex flex-col gap-1 text-xs list-decimal pl-4">
                    <li>When you change a component, raise its number in <b>app/utils/componentVersions.ts</b>. Only the highest part counts: a change with a fix and a new prop is a minor; reset the lower parts (1.3.1 ⇒ 1.4.0 ⇒ 2.0.0).</li>
                    <li>Write the same number in the <b>&lt;!-- @version x.y.z --&gt;</b> comment on the first line of the component's file.</li>
                    <li><b>Every change bumps, at least the patch</b>: even a one-class style tweak (a colour, a line height, a blur) raises x.y.<b>Z</b>. Changes made together are one bump (the highest kind among them); a later change bumps again, also within the same app release.</li>
                    <li>A new component starts at <b>1.0.0</b> with <b>since</b> set to the current app version, gets the comment, and its nav entry gets <b>component</b> (guides: <b>guide</b>).</li>
                    <li>Child parts of a component (<b>panels/Group.vue</b>, <b>ContextMenuList.vue</b>) are not versioned on their own; they carry <b>&lt;!-- @version-of Parent --&gt;</b> and a change in them bumps the parent.</li>
                    <li>Mention the change and the new number in <b>app/utils/versionHistory.ts</b> (e.g. "ContainersBlock 3.0.0: …"), especially for a major.</li>
                    <li>Run <b>npm run versions:check</b>: it fails when a comment and the registry disagree, a file is missing, or a component has no comment.</li>
                </ol>

                <DocsCodeExample eyebrow="Registry" title="componentVersions.ts" description="One line per component and guide." language="typescript">
                    {{ versionRegistryExample }}
                </DocsCodeExample>

                <DocsCodeExample eyebrow="Files" title="Comment and navigation" description="The comment on the first line, and the nav entry that shows the badge.">
                    {{ versionCommentExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- FORMATTING -->
            <DocsArticleSection id="formatting" title="Formatting">
                <ul class="flex flex-col gap-1.5 text-xs list-disc pl-4">
                    <li v-for="f in formatting" :key="f">{{ f }}</li>
                </ul>
            </DocsArticleSection>

            <!-- CHECKLIST -->
            <DocsArticleSection id="checklist" title="Checklist">
                <template #description>Before calling a component or screen done:</template>

                <DocsPanel icon="tabler:checklist" eyebrow="review" title="Definition of done">
                    <ul class="flex flex-col gap-1.5 text-xs">
                        <li v-for="c in checklist" :key="c" class="flex items-start gap-2">
                            <Icon name="tabler:square-check" class="text-base shrink-0 text-UI-confirm-light dark:text-UI-confirm-dark"/>
                            <span>{{ c }}</span>
                        </li>
                    </ul>
                </DocsPanel>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
