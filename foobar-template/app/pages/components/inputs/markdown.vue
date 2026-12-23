<script setup lang="ts">
    // #region PLAYGROUND

        const content = ref(`# Release notes

Markdown with **GitHub flavour**: tables, task lists, ~~strikethrough~~ and code.

## Example

\`\`\`javascript
// code blocks are highlighted and get a copy button
const greet = (name) => \`Hello, \${name}!\`;
\`\`\`

| Option | Default |
| --- | --- |
| showSettings | false |
| blend | true |

> HTML is allowed but sanitized: <b>bold</b> stays, <span onclick="alert(1)">scripts</span> do not.

- [x] Headings get ids (links to #example work)
- [ ] Ctrl + wheel changes the text size
`);
        const showSettings = ref(true);
        const blend = ref(true);
        const highlights = ref(0);

    // #endregion

    // #region CODE

        const basicExample =
`<div class="h-80">
    <InputsMarkdown :content="text" show-settings/>
</div>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'content', description: 'The Markdown to show (GitHub flavour). HTML in it is sanitized, so text from users is safe to show.', type: 'string', default: '', required: true },
            { property: 'showSettings', description: 'A settings button in the corner: text size, line height, letter spacing and font. The choice is shared by every InputsMarkdown and kept with the UI settings (themeStore.readingPreferences).', type: 'boolean', default: false, required: false },
            { property: 'blend', description: 'No background or padding of its own, and no margin above the first / below the last block, so it sits in a card or panel.', type: 'boolean', default: true, required: false },
        ];

        const documentedEvents = [
            { method: 'highlight', description: 'The content was rendered and its code highlighted (after every change).', parameters: [], returns: 'void' },
            { method: 'scroll', description: 'The text scrolled.', parameters: [
                { name: 'position', type: '{ top: number; left: number }', description: 'Scroll position in px.', required: true, default: '' },
            ], returns: 'void' },
        ];

        const documentedMethods = [
            { method: 'applyHighligth', description: 'Renders the content again (e.g. after the element became visible).', parameters: [], returns: 'Promise<void>' },
            { method: 'markdown / scrollContainer', description: 'Template refs of the rendered text and of its scrolling box.', parameters: [], returns: 'HTMLElement | null' },
            { method: 'mdFontSize / mdLineHeight / mdLetterSpacing / mdFontFamily', description: 'The reading preferences as writable refs (the shared settings).', parameters: [], returns: 'Ref' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'events', title: 'Events' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsMarkdown">
            <template #header>
                <b>InputsMarkdown</b> shows a Markdown text: GitHub flavour (tables, task lists, heading ids), highlighted
                code blocks with a copy button, and sanitized HTML. The reader can change the text size, spacing and font
                (<b>showSettings</b>, also Ctrl + wheel), and the choice applies to every Markdown text in the app. It is
                the preview of <NuxtLink to="/components/inputs/markdowneditor" class="underline">InputsMarkdownEditor</NuxtLink>.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>Pass the text in <b>content</b>. It fills its parent and scrolls, so give the parent a height.</template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A Markdown text with reader settings.">
                    {{ basicExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Edit the Markdown on the left; the right side renders it.</template>

                <div class="flex flex-wrap items-center gap-4">
                    <InputsCheckBox slim v-model="showSettings" label="Show settings" name="markdownShowSettings"/>
                    <InputsCheckBox slim v-model="blend" label="Blend" name="markdownBlend"/>
                    <span class="text-xs font-mono opacity-60">highlight events: {{ highlights }}</span>
                </div>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:markdown" eyebrow="Source" title="Markdown" body-class="p-4">
                        <InputsTextArea v-model="content" name="markdownSource" label="Content" :height="440" slim/>
                    </DocsPanel>
                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-0">
                        <div class="h-120">
                            <InputsMarkdown :content="content" :show-settings="showSettings" :blend="blend" @highlight="highlights++"/>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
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
