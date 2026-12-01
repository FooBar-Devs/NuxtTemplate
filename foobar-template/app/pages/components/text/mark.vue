<script setup lang="ts">
    const color = ref<'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'>('primary');
    const hasOutline = ref(false);

    const documentedProps = [
        {
            property: 'color',
            description: 'Mark color theme.',
            type: "'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'",
            default: 'primary',
            required: false,
        },
        {
            property: 'hasOutline',
            description: 'Adds a one-pixel outline matching the selected color theme.',
            type: 'boolean',
            default: false,
            required: false,
        },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Highlighted text content.' },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'examples', title: 'Examples' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicUsageExample = `
<TextMark color="confirm" hasOutline>
    Complete
</TextMark>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="TextMark">
            <template #header>
                <b>TextMark</b> displays compact highlighted text for statuses, categories, and
                other short pieces of contextual information. It includes themed color variants
                and an optional outline style.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass the displayed label through the default slot. Use <b>color</b> to match
                    the meaning of the mark and <b>hasOutline</b> when additional definition is needed.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="Use TextMark to communicate concise status or category information.">
                    {{ basicUsageExample }}
                </DocsCodeExample>

                <TextMark color="confirm" hasOutline>
                    Complete
                </TextMark>
            </DocsArticleSection>

            <DocsArticleSection id="examples" title="Examples">
                <template #description>
                    Choose a color variant that matches the context of the label. Marks can also
                    include an outline for a more defined appearance.
                </template>

                <div class="flex flex-wrap gap-2">
                    <TextMark color="primary"> Primary </TextMark>
                    <TextMark color="secondary"> Secondary </TextMark>
                    <TextMark color="error"> Error </TextMark>
                    <TextMark color="warning"> Warning </TextMark>
                    <TextMark color="confirm"> Confirm </TextMark>
                    <TextMark color="neutral"> Neutral </TextMark>
                </div>

                <div class="flex flex-wrap gap-2">
                    <TextMark hasOutline color="primary"> Primary </TextMark>
                    <TextMark hasOutline color="secondary"> Secondary </TextMark>
                    <TextMark hasOutline color="error"> Error </TextMark>
                    <TextMark hasOutline color="warning"> Warning </TextMark>
                    <TextMark hasOutline color="confirm"> Confirm </TextMark>
                    <TextMark hasOutline color="neutral"> Neutral </TextMark>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Adjust the available props to preview the resulting mark style.
                </template>

                <div class="grid grid-cols-3 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-3">
                            <InputsDropdown v-model="color" slim name="markColor" label="Color"
                                :list="['primary', 'secondary', 'error', 'warning', 'confirm', 'neutral']"
                                :showItemsAmount="6" :close-on-select="false"/>
                            <InputsCheckBox v-model="hasOutline" slim label="Outline" name="markOutline" class="self-end mb-2.25"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="flex-center grow" class="col-span-2">
                        <TextMark :color="color" :hasOutline="hasOutline">
                            Example Mark
                        </TextMark>
                    </DocsPanel>
                </div>
            </DocsArticleSection>
            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    Place the highlighted text inside the default slot.
                </template>

                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>


            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following optional props control the mark color and outline appearance.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>