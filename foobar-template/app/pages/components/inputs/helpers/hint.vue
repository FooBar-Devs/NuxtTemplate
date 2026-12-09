<script setup lang="ts">
    const hint = ref('Use at least 8 characters.');
    const position = ref<'left' | 'right'>('left');
    const slim = ref(false);
    const hintAbsolute = ref(false);

    const documentedProps = [
        { property: 'hint', description: 'Helper text shown under the input. Hidden (collapsed) when empty and no slot content is given.', type: 'string', default: '', required: false },
        { property: 'hintAbsolute', description: 'Overlays below the input (fades) instead of pushing the layout, like errorAbsolute. Inputs: hintAbsolute, or messagesAbsolute for hint + error.', type: 'boolean', default: false, required: false },
        { property: 'position', description: 'Side of the text. In InputsHelpersMessages it is always the side opposite the error.', type: '"left" | "right"', default: '"left"', required: false },
        { property: 'slim', description: 'Spacing for the compact input variant.', type: 'boolean', default: false, required: false },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Custom hint content, rendered after the hint text (inputs pass their #below slot here).' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `
<InputsHelpersHint hint="Use at least 8 characters."/>

<!-- on any input: hint prop, or the #below slot for custom content -->
<InputsText name="password" label="Password" hint="Use at least 8 characters."/>

<!-- overlays below the field instead of pushing the layout (messages-absolute: hint + error) -->
<InputsText name="password" label="Password" hint="Use at least 8 characters." hint-absolute/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsHelpersHint">

            <template #header>
                <b>InputsHelpersHint</b> is the helper text under an input. It uses the same box model and
                animation as <b>InputsHelpersErrorMessage</b>, so the two sit on one line (see
                <b>InputsHelpersMessages</b>). Every input has a <b>hint</b> prop and a <b>#below</b> slot that feed it.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Usually you do not use it directly: set <b>hint</b> (or the <b>#below</b> slot) on an input.
                    The hint is linked to the input through <b>aria-describedby</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="A hint on its own and on an input.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsText name="hintDocsPassword" label="Password" type="password" hint="Use at least 8 characters."/>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the props and see how the hint is rendered.
                </template>

                <div class="grid gap-4 grid-cols-1 @2xl/article:grid-cols-3">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText v-model="hint" :maxlength="200" slim label="Hint" name="hintDocsText" class="col-span-2"/>
                            <InputsCheckBox v-model="slim" slim label="Slim" name="hintDocsSlim"/>
                            <InputsCheckBox v-model="hintAbsolute" slim label="Absolute" name="hintDocsAbsolute"/>
                            <InputsDropdown v-model="position" slim label="Position" name="hintDocsPosition" label-name="label" emit-name="value" class="col-span-2"
                                :list="[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4 flex flex-col gap-2" class="col-span-2">
                        <div class="relative flex flex-col gap-1">
                            <div class="min-h-14 rounded-md border border-UI-bg-dark/10 p-4 dark:border-UI-bg-light/10"></div>
                            <InputsHelpersHint :hint="hint" :hint-absolute="hintAbsolute" :position="position" :slim="slim"/>
                        </div>
                        <p class="text-xs opacity-60">Text after the field: an absolute hint overlays it instead of pushing it down.</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    Slot content is rendered after the hint text.
                </template>

                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. All props are optional.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
