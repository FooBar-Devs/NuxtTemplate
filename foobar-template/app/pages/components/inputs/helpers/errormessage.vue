<script setup lang="ts">
    const errorMessage = ref('Field is required.');
    const errorAbsolute = ref(false);
    const errorPosition = ref<ErrorPosition>('right');
    const slim = ref(false);

    const documentedProps = [
        { property: 'errorMessage', description: 'Displayed validation or error text.', type: 'string', default: '', required: false },
        { property: 'errorAbsolute', description: 'Displays the error using absolute positioning.', type: 'boolean', default: false, required: false },        
        { property: 'errorPosition', description: 'Position of the error message relative to the input (left or right).', type: '"left" | "right"', default: '"left"', required: false },
        { property: 'errorStyle', description: 'Optional style override for error message container.', type: 'string', default: '', required: false },
        { property: 'slim', description: 'Switches to a more compact layout for smaller inputs.', type: 'boolean', default: false, required: false },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `
<InputsHelpersErrorMessage error-message="Field is required.">`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsHelpersErrorMessage">

            <template #header>
                <b>InputsHelpersErrorMessage</b> is the shared validation feedback component used across
                form inputs. It supports animated inline expansion and absolute positioning for
                compact layouts.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass the validation text through <b>errorMessage</b>. Enable
                    <b>errorAbsolute</b> when the message should not affect layout flow.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="Display validation feedback below an input field.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsHelpersErrorMessage error-message="Field is required." >
                </InputsHelpersErrorMessage>

            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to interactively change the component props
                    and immediately see how the error message is rendered.
                </template>

                <div class="grid gap-4 grid-cols-1 @2xl/article:grid-cols-3">

                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">

                            <InputsText v-model="errorMessage" :maxlength="200" slim label="Error Message" name="errorMessage" class="col-span-2" >
                            </InputsText>

                            <InputsCheckBox v-model="errorAbsolute" slim label="Absolute" name="errorAbsolute" >
                            </InputsCheckBox>

                            <InputsCheckBox v-model="slim" slim label="Slim" name="slim" >
                            </InputsCheckBox>

                            <InputsDropdown v-model="errorPosition" slim label="Position" name="errorPosition" label-name="label"  emit-name="value" class="col-span-2"
                                :list="[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]" >
                            </InputsDropdown>

                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4 flex flex-col gap-2" class="col-span-2">

                        <div class="relative flex flex-col gap-1">
                            <div class="min-h-14 rounded-md border border-UI-bg-dark/10 p-4 dark:border-UI-bg-light/10">

                            </div>

                            <InputsHelpersErrorMessage
                                :error-message="errorMessage"
                                :error-absolute="errorAbsolute"
                                :error-position="errorPosition"
                                :slim="slim"
                            >
                            </InputsHelpersErrorMessage>
                        </div>

                    </DocsPanel>

                </div>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. All props are optional
                    unless otherwise noted.
                </template>

                <DocsPropsTable :rows="documentedProps" >
                </DocsPropsTable>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections" >
        </DocsOnThisPage>
    </div>
</template>