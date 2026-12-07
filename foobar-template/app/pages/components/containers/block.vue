<script setup lang="ts">
    const collapsable = ref(true);
    const vertical = ref(false);
    const flip = ref(false);
    const fit = ref(false);
    const rounded = ref(true);
    const shadow = ref(true);

    const previewKey = computed(() => `${collapsable.value}-${vertical.value}-${flip.value}-${fit.value}`);
    const preview = ref<{ triggerCollapse: (value?: boolean) => void } | null>(null);

    const documentedProps = [
        { property: 'collapsable', description: 'Shows a collapse button and allows the block to be collapsed.', type: 'boolean', default: false, required: false },
        { property: 'vertical', description: 'Collapses the height instead of the width. The collapse button moves to the top edge.', type: 'boolean', default: false, required: false },
        { property: 'flip', description: 'Moves the collapse button to the opposite edge: right instead of left, or bottom instead of top.', type: 'boolean', default: false, required: false },
        { property: 'expandedClass', description: 'Utility classes applied while the block is expanded, e.g. a fixed width or height to expand to.', type: 'string', default: '', required: false },
        { property: 'rounded', description: 'Applies rounded corners.', type: 'boolean', default: true, required: false },
        { property: 'shadow', description: 'Applies a subtle drop shadow.', type: 'boolean', default: true, required: false },
        { property: 'class="h-fit" / "w-fit"', description: 'Not a prop: add h-fit (vertical) or w-fit (horizontal) to size a collapsable block by its content. Collapsing still animates.', type: 'class', default: '', required: false },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Block content, rendered on top of the background effect.' },
    ];

    const documentedMethods = [
        { method: 'triggerCollapse(value?)', description: 'Sets the collapsed state. Toggles it when called without a value.', parameters: [{ name: 'value', type: 'boolean', description: 'Collapsed state to set.', required: false, default: '!collapsed' }], returns: 'void' },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'collapsable', title: 'Collapsable' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'methods', title: 'Methods' },
        { id: 'props', title: 'Props' },
    ];

    const basicUsageExample = `
<ContainersBlock>
    <p>Content inside a block.</p>
</ContainersBlock>`;

    const collapsableExample = `
<!-- horizontal: collapses width -->
<ContainersBlock collapsable expanded-class="min-w-64">
    <p>Collapsable content</p>
</ContainersBlock>

<!-- horizontal, button on the right edge -->
<ContainersBlock collapsable flip expanded-class="min-w-64">
    <p>Collapsable content</p>
</ContainersBlock>

<!-- vertical: collapses height -->
<ContainersBlock collapsable vertical expanded-class="min-h-32">
    <p>Collapsable content</p>
</ContainersBlock>`;

    const fitExample = `
<!-- vertical: height follows the content -->
<ContainersBlock collapsable vertical class="h-fit">
    <p>Any amount of content.</p>
</ContainersBlock>

<!-- horizontal: width follows the content -->
<ContainersBlock collapsable class="w-fit">
    <p>Any amount of content.</p>
</ContainersBlock>`;

    const methodsExample = `
<script setup lang="ts">
    const block = ref<{ triggerCollapse: (value?: boolean) => void } | null>(null);
<\/script>

<ContainersBlock ref="block" collapsable expanded-class="min-w-64">
    <p>Content</p>
</ContainersBlock>

<ButtonsButton @click="block?.triggerCollapse()">Toggle</ButtonsButton>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersBlock">
            <template #header>
                <b>ContainersBlock</b> is a padded content container with the theme background effect.
                It supports rounded corners, a drop shadow, and optional horizontal or vertical
                collapsing through a built-in collapse button.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Wrap content in <b>ContainersBlock</b> to group it on a themed surface.
                    Children sit in a plain area (normal flow, no flex or gap) that scrolls when the content is taller than the block, while the glass background stays put. For a row, a column or spacing, wrap the children in your own flex element.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="A simple block with the default rounded corners and shadow.">
                    {{ basicUsageExample }}
                </DocsCodeExample>

                <ContainersBlock>
                    <p>Content inside a block.</p>
                </ContainersBlock>
            </DocsArticleSection>

            <DocsArticleSection id="collapsable" title="Collapsable">
                <template #description>
                    Enable <b>collapsable</b> to add a collapse button. A collapsable block starts at zero
                    size and grows into its parent, so use <b>expandedClass</b> to give it a size while expanded.
                    Add <b>vertical</b> to collapse the height instead of the width, and <b>flip</b> to
                    move the collapse button to the right or bottom edge.
                    To size the block by its content instead, add <b>h-fit</b> (vertical) or <b>w-fit</b>
                    (horizontal) to its class. Collapsing and expanding animate smoothly in both modes.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Collapsable Template"
                    description="Horizontal and vertical collapsable blocks.">
                    {{ collapsableExample }}
                </DocsCodeExample>

                <div class="grid grid-cols-3 gap-4 h-48">
                    <div class="flex h-full">
                        <ContainersBlock collapsable expanded-class="min-w-64">
                            <p>Collapsable content</p>
                        </ContainersBlock>
                    </div>
                    <div class="flex h-full justify-end">
                        <ContainersBlock collapsable flip expanded-class="min-w-64">
                            <p>Flipped content</p>
                        </ContainersBlock>
                    </div>
                    <div class="flex flex-col h-full">
                        <ContainersBlock collapsable vertical expanded-class="min-h-32">
                            <p>Collapsable content</p>
                        </ContainersBlock>
                    </div>
                </div>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Fit to Content"
                    description="Add h-fit or w-fit to let the content decide the expanded size.">
                    {{ fitExample }}
                </DocsCodeExample>

                <div class="grid grid-cols-2 gap-4 items-start">
                    <div class="flex flex-col">
                        <ContainersBlock collapsable vertical class="h-fit">
                            <p>The height of this block follows its content, and it still animates when collapsing.</p>
                        </ContainersBlock>
                    </div>
                    <div class="flex h-24">
                        <ContainersBlock collapsable class="w-fit">
                            <p class="whitespace-nowrap">Width follows the content</p>
                        </ContainersBlock>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the controls to preview the block configuration.
                </template>

                <div class="grid grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls"
                        body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsCheckBox slim v-model="collapsable" label="Collapsable" name="collapsable"/>
                            <InputsCheckBox slim v-model="vertical" label="Vertical" name="vertical"/>
                            <InputsCheckBox slim v-model="flip" label="Flip" name="flip"/>
                            <InputsCheckBox slim v-model="fit" label="Fit content" name="fit"/>
                            <InputsCheckBox slim v-model="rounded" label="Rounded" name="rounded"/>
                            <InputsCheckBox slim v-model="shadow" label="Shadow" name="shadow"/>
                            <ButtonsButton slim class="col-span-2" v-if="collapsable"
                                @click="preview?.triggerCollapse()">
                                Toggle collapse
                            </ButtonsButton>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component"
                        :body-class="'p-6 h-36 flex ' + (vertical ? 'flex-col' : 'flex-row') + (flip ? ' justify-end' : '')">
                        <ContainersBlock
                            ref="preview"
                            :key="previewKey"
                            :collapsable="collapsable"
                            :vertical="vertical"
                            :flip="flip"
                            :rounded="rounded"
                            :shadow="shadow"
                            :class="fit ? (vertical ? 'h-fit' : 'w-fit') : 'grow'"
                            :expanded-class="fit ? '' : (vertical ? '' : '')">
                            <p class="whitespace-nowrap">Block content</p>
                        </ContainersBlock>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="methods" title="Methods">
                <template #description>
                    Call this method through a component ref to collapse or expand the block from code.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Using a Ref"
                    description="Toggle the collapsed state from outside the component.">
                    {{ methodsExample }}
                </DocsCodeExample>

                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    All props are optional and control the block appearance and collapse behaviour.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
