<script setup lang="ts">
    // #region PLAYGROUND

        const SAMPLES: Record<string, string> = {
            javascript: `// Ctrl + wheel changes the font size; the gear opens the settings
export function greet(name) {
    return \`Hello, \${name}!\`;
}
`,
            html: `<!-- typing the > of an opening tag adds its closing tag -->
<section class="card">
    <h1>Title</h1>
</section>
`,
            css: `.card {
    padding: 1rem;
    border-radius: 0.5rem;
}
`,
            markdown: `# Notes

Select a word and type * to make it *italic*.
`,
        };

        const language = ref('javascript');
        const code = ref(SAMPLES.javascript!);
        const showSettings = ref(true);
        const lineNumbers = ref(true);
        const blend = ref(false);
        const maxlength = ref(-1);

        // a new language starts with its own sample
        watch(language, (value) => { code.value = SAMPLES[value] ?? ''; });

    // #endregion

    // #region CODE

        const basicExample =
`<div class="h-80">
    <InputsMonacoEditorWrapper v-model="code" language="javascript" show-settings/>
</div>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model / modelValue', description: 'The code.', type: 'string', default: '', required: true },
            { property: 'language', description: 'Monaco\'s language: javascript, typescript, html, css, json, markdown…', type: 'string', default: '"javascript"', required: false },
            { property: 'lineNumbers', description: 'Shows line numbers (this editor\'s default; the user can change it in the settings).', type: 'boolean', default: true, required: false },
            { property: 'wordWrap', description: 'Wraps long lines (default; the settings can change it).', type: '"off" | "on" | "wordWrapColumn" | "bounded"', default: '"off"', required: false },
            { property: 'showSettings', description: 'A settings button in the corner: font size, line height, tab size, whitespace, wrapping, minimap, formatting and closing HTML tags. The changes are shared by every editor and kept in localStorage; reset brings this editor\'s defaults back.', type: 'boolean', default: false, required: false },
            { property: 'blend', description: 'A transparent background, so the editor takes the look of its card or panel.', type: 'boolean', default: false, required: false },
            { property: 'maxlength', description: 'Most characters: an edit past it keeps as much as fits (or is undone), and a counter shows near the limit. -1 = no limit.', type: 'number', default: -1, required: false },
            { property: 'options', description: 'Monaco construction options, applied under the user\'s settings.', type: 'IStandaloneEditorConstructionOptions', default: '{ tabSize: 2, insertSpaces: true, autoIndent: "full", formatOnPaste: true, formatOnType: true, minimap: { enabled: false } }', required: false },
        ];

        const documentedEvents = [
            { method: 'update:modelValue', description: 'The code changed.', parameters: [
                { name: 'value', type: 'string', description: 'The whole code.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'onMounted', description: 'The component mounted (Monaco loads right after).', parameters: [], returns: 'void' },
        ];

        const documentedMethods = [
            { method: 'editorInstance', description: 'The Monaco editor once it has loaded (a shallow ref), for anything the props do not cover.', parameters: [], returns: 'IStandaloneCodeEditor | null' },
        ];

        const documentedSlots = [
            { name: 'default', description: 'Content over the editor (e.g. your own buttons, positioned absolutely).' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsMonacoEditorWrapper">
            <template #header>
                <b>InputsMonacoEditorWrapper</b> is the code editor of VS Code
                (<a class="text-link" href="https://microsoft.github.io/monaco-editor/" target="_blank">Monaco</a>, through
                nuxt-monaco-editor) with the app's light / dark mode, a settings popover shared by every editor, a length
                limit with a counter, Ctrl + wheel zoom and closing HTML tags. It is the code view of
                <NuxtLink to="/components/inputs/markdowneditor" class="underline">InputsMarkdownEditor</NuxtLink>.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>Bind the code with <b>v-model</b> and set the <b>language</b>. It fills its parent, so give the parent a height.</template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A JavaScript editor with settings.">
                    {{ basicExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the props to preview the component.</template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-[18rem_1fr]">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="flex flex-col gap-2">
                            <InputsHelpersInputWrapper slim label="Language">
                                <template #input>
                                    <ButtonsTabs v-model="language" slim grid
                                        :tabs="[{ label: 'JS', value: 'javascript' }, { label: 'HTML', value: 'html' }, { label: 'CSS', value: 'css' }, { label: 'MD', value: 'markdown' }]"/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsNumber slim label="Max length (-1 = none)" v-model="maxlength" name="monacoMaxlength" :min="-1" :max="5000" :increment="10"/>
                            <InputsCheckBox slim v-model="showSettings" label="Show settings" name="monacoShowSettings"/>
                            <InputsCheckBox slim v-model="lineNumbers" label="Line numbers" name="monacoLineNumbers"/>
                            <InputsCheckBox slim v-model="blend" label="Blend" name="monacoBlend"/>
                            <span class="text-xs font-mono opacity-60">length: {{ code.length }}</span>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-0">
                        <div class="h-96">
                            <InputsMonacoEditorWrapper v-model="code" :language="language" :show-settings="showSettings"
                                :line-numbers="lineNumbers" :blend="blend" :maxlength="maxlength"/>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
            </DocsArticleSection>

            <!-- SLOTS -->
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <!-- METHODS -->
            <DocsArticleSection id="methods" title="Methods">
                <template #description>Exposed through a component ref.</template>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
