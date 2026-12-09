<script setup lang="ts">
    const hint = ref('Shown to other users.');
    const errorMessage = ref('Field is required.');
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorPosition = ref<ErrorPosition>('right');
    const slim = ref(false);

    const documentedProps = [
        { property: 'inputId', description: 'Id of the input. The hint gets <inputId>-hint and the error <inputId>-error, for aria-describedby.', type: 'string', default: '', required: false },
        { property: 'hint', description: 'Helper text (or the #hint slot).', type: 'string', default: '', required: false },
        { property: 'errorMessage', description: 'Validation error text.', type: 'string', default: '', required: false },
        { property: 'errorAbsolute', description: 'Error overlays below the field instead of pushing the layout.', type: 'boolean', default: false, required: false },
        { property: 'hintAbsolute', description: 'Hint overlays below the field (fades) instead of pushing the layout.', type: 'boolean', default: false, required: false },
        { property: 'messagesAbsolute', description: 'Hint and error both overlay below the field (same as hintAbsolute + errorAbsolute).', type: 'boolean', default: false, required: false },
        { property: 'errorPosition', description: 'Side of the error. The hint always takes the other side.', type: '"left" | "right"', default: '"right"', required: false },
        { property: 'errorStyle', description: 'Optional style override for the error container.', type: 'string', default: '', required: false },
        { property: 'slim', description: 'Spacing for the compact input variant.', type: 'boolean', default: false, required: false },
    ];

    const documentedSlots = [
        { name: 'hint', description: 'Custom hint content (inputs forward their #below slot here).' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `
<InputsHelpersMessages input-id="email" hint="Shown to other users." :error-message="errorMessage"/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsHelpersMessages">

            <template #header>
                <b>InputsHelpersMessages</b> is the line under an input: <b>InputsHelpersHint</b> on one side and
                <b>InputsHelpersErrorMessage</b> on the other. <b>InputsHelpersInputWrapper</b> and <b>InputsCheckBox</b>
                render it, so the inputs show hints and errors the same way. While an error is shown
                the hint shrinks to half the width.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Use it in a custom control under the input element. Pass <b>inputId</b> so the ids match the input's
                    <b>aria-describedby</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Hint left, error right.">
                    {{ basicExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the texts and positions to see how the hint and error share the line.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText v-model="hint" :maxlength="200" slim label="Hint" name="messagesDocsHint" class="col-span-2"/>
                            <InputsText v-model="errorMessage" :maxlength="200" slim label="Error Message" name="messagesDocsError" class="col-span-2"/>
                            <InputsCheckBox v-model="errorAbsolute" slim label="Error Absolute" name="messagesDocsAbsolute"/>
                            <InputsCheckBox v-model="hintAbsolute" slim label="Hint Absolute" name="messagesDocsAbsoluteHint"/>
                            <InputsCheckBox v-model="messagesAbsolute" slim label="Messages Absolute" name="messagesDocsAbsoluteMessages"/>
                            <InputsCheckBox v-model="slim" slim label="Slim" name="messagesDocsSlim"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4 flex flex-col gap-2">
                        <div class="relative flex flex-col gap-1">
                            <div class="min-h-14 rounded-md border border-UI-bg-dark/10 p-4 dark:border-UI-bg-light/10"></div>
                            <InputsHelpersMessages :hint="hint" :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                                :error-position="errorPosition" :slim="slim"/>
                        </div>
                        <p id="messagesDocsAfter" class="text-xs opacity-60">Text after the field: absolute messages overlay it instead of pushing it down.</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    Custom hint content.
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
