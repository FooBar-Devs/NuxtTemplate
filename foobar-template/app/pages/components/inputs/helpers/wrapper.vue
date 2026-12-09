<script setup lang="ts">
    const required = ref(true);
    const slim = ref(false);
    const errorAbsolute = ref(false);
    const hintAbsolute = ref(false);
    const messagesAbsolute = ref(false);
    const errorMessage = ref('Example wrapper error');
    const hintMessage = ref('Example wrapper hint');
    const errorPosition = ref<ErrorPosition>('right');
    const inputValue = ref('');

    const documentedProps = [
        { property: 'required', description: 'Marks the field as required.', type: 'boolean', default: false, required: false },
        { property: 'label', description: 'Label text displayed above the input.', type: 'string', default: '', required: false },
        { property: 'description', description: 'Optional helper text displayed below the label.', type: 'string', default: '', required: false },
        { property: 'slim', description: 'Uses the compact variant.', type: 'boolean', default: false, required: false },
        { property: 'hint', description: 'Helper text under the input, on the same line as the error (opposite side). Also the #below slot.', type: 'string', default: '', required: false },
        { property: 'inputId', description: 'Id of the input inside the slot. Sets the label for attribute and gives the description and error the ids <inputId>-description and <inputId>-error, for aria-describedby.', type: 'string', default: '', required: false },
        { property: 'errorMessage', description: 'Validation error message displayed below the input.', type: 'string', default: '', required: false },
        { property: 'errorAbsolute', description: 'Controls error message positioning mode.', type: 'boolean', default: false, required: false },
        { property: 'hintAbsolute', description: 'Hint overlays below the field (fades) instead of pushing the layout.', type: 'boolean', default: false, required: false },
        { property: 'messagesAbsolute', description: 'Hint and error both overlay below the field (same as hintAbsolute + errorAbsolute).', type: 'boolean', default: false, required: false },
        { property: 'errorPosition', description: 'Position of the error message relative to the input (left or right).', type: '"left" | "right"', default: '"right"', required: false },
        { property: 'errorStyle', description: 'Optional style override for error message container.', type: 'string', default: '', required: false },
    ];

    const documentedSlots = [
        { name: 'label', description: 'Custom content rendered after the label text.' },
        { name: 'description', description: 'Custom content rendered after the description text.' },
        { name: 'input', description: 'Input control rendered inside the wrapper.' },
        { name: 'below', description: 'Custom hint content: rendered as the hint, on the same line as the error (opposite side).' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample = `
<InputsHelpersInputWrapper
    label="Wrapped Input"
    :error-message="errorMessage"
>

    <template #input>
        // text input...
    </template>

</InputsHelpersInputWrapper>`;

    const slotsExample = `
<InputsHelpersInputWrapper>

    <template #label>
        Custom Label
    </template>

    <template #description>
        Custom Description
    </template>

    <template #input>
        Custom Input
    </template>

</InputsHelpersInputWrapper>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsHelpersInputWrapper">

            <template #header>
                <b>InputsHelpersInputWrapper</b> is the shared scaffold used across form controls.
                It combines labels, descriptions, input content, and validation feedback
                into a single reusable structure for building custom input components.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass label-related props directly to the wrapper and provide the control
                    through the <b>input</b> slot. This keeps labeling and validation logic
                    consistent across inputs.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="Wrap an input control with shared label and validation behavior.">
                    {{ basicExample }}
                </DocsCodeExample>

                <InputsHelpersInputWrapper
                    label="Wrapped Input"
                    description="Input injected via slot"
                    :required="true"
                    error-message="Example wrapper error"
                >
                    <template #input>
                        <input
                            class="h-9 w-full rounded-md input-bg input-ring px-3 outline-none"
                            placeholder="Type here"
                        >
                    </template>
                </InputsHelpersInputWrapper>

            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to interactively change the component props
                    and immediately see how the wrapper is rendered.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">

                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">

                            <InputsText v-model="errorMessage" :maxlength="200" slim label="Error Message" name="errorMessage">
                            </InputsText>

                            <InputsText v-model="hintMessage" :maxlength="200" slim label="Hint Message" name="hintMessage">
                            </InputsText>

                            <InputsCheckBox v-model="required" slim label="Required" name="required" >
                            </InputsCheckBox>

                            <InputsCheckBox v-model="slim" slim label="Slim" name="slim" >
                            </InputsCheckBox>

                            <InputsCheckBox v-model="errorAbsolute" slim label="Error Absolute" name="errorAbsolute" >
                            </InputsCheckBox>
                            <InputsCheckBox v-model="hintAbsolute" slim label="Hint Absolute" name="errorAbsoluteHint"/>

                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{label: 'Left', value: 'left'}, {label: 'Right', value: 'right'}]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox v-model="messagesAbsolute" slim label="Messages Absolute" name="errorAbsoluteMessages" inline-align/>

                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Wrapper" body-class="p-4">

                        <InputsHelpersInputWrapper
                            label="Wrapped Input"
                            description="Input injected via slot"
                            :required="required"
                            :slim="slim"
                            :hint="hintMessage"
                            :error-message="errorMessage"
                            :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"
                            :error-position="errorPosition"
                        >
                            <template #input>
                                <input
                                    v-model="inputValue"
                                    class="h-9 w-full rounded-md px-3 border"
                                    placeholder="Some input..."
                                >
                            </template>
                        </InputsHelpersInputWrapper>

                    </DocsPanel>

                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    The component exposes slots for customizing label content, description
                    content, and the rendered input control.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Custom Content"
                    description="Use slots to customize the wrapper content.">
                    {{ slotsExample }}
                </DocsCodeExample>

                <InputsHelpersInputWrapper>
                    <template #label>
                        Custom Labels
                    </template>

                    <template #description>
                        Custom Description
                    </template>

                    <template #input>
                        Custom Input
                    </template>
                </InputsHelpersInputWrapper>

                <DocsSlotsTable :rows="documentedSlots"/>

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