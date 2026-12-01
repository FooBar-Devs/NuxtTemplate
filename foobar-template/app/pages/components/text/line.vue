<script setup lang="ts">
    const vertical = ref(false);
    const slim = ref(false);
    const thickness = ref(4);

    const documentedProps = [
        {
            property: 'vertical',
            description: 'Renders the line vertically instead of horizontally.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'thickness',
            description: 'Line thickness in pixels. Ignored when slim is enabled.',
            type: 'number',
            default: 4,
            required: false,
        },
        {
            property: 'slim',
            description: 'Uses a subtle one-pixel line style.',
            type: 'boolean',
            default: false,
            required: false,
        },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'examples', title: 'Examples' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'props', title: 'Props' },
    ];

    const basicUsageExample = `
<TextLine :thickness="2"/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="TextLine">
            <template #header>
                <b>TextLine</b> is a visual divider for separating related content. It supports
                horizontal and vertical layouts, configurable thickness, and a subtle slim style.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Place <b>TextLine</b> between content groups. By default, it renders as a
                    horizontal divider spanning the available width.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="Use a horizontal line to separate sections of related content.">
                    {{ basicUsageExample }}
                </DocsCodeExample>

                <TextLine :thickness="2"/>
            </DocsArticleSection>

            <DocsArticleSection id="examples" title="Examples">
                <template #description>
                    Adjust thickness for stronger separation, enable <b>slim</b> for a more subtle
                    divider, or use <b>vertical</b> within horizontal layouts.
                </template>

                <div class="grid gap-4">
                    <TextLine/>
                    <TextLine slim/>
                    <TextLine :thickness="2"/>

                    <div class="flex h-12 items-center gap-4">
                        <span>Previous</span>
                        <TextLine vertical/>
                        <span>Next</span>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the controls to preview the divider configuration.
                </template>

                <div class="grid grid-cols-3 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" 
                        body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsNumber slim v-model="thickness" label="Thickness" name="lineThickness" :min="1" :max="100" class="col-span-2"/>
                            <InputsCheckBox slim v-model="vertical" label="Vertical" name="vertical"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="slim"/>
                        </div>    
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="flex-center min-h-32 p-6" class="col-span-2">
                        <div class="flex-center wh-full gap-2" :class="vertical ? 'justify-center' : 'flex-col'">
                            <span>Before</span>
                            <TextLine :vertical="vertical" :slim="slim" :thickness="thickness"/>
                            <span>After</span>
                        </div>
                    </DocsPanel>
                </div>

            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    All props are optional and control the divider orientation and appearance.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>