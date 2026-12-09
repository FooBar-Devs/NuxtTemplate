<script setup lang="ts">
    // playground state
    const color = ref<'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'>('primary');
    const outline = ref(false);
    const uppercase = ref(true);
    const icon = ref('');
    const removable = ref(false);
    const text = ref('Example Mark');
    const removed = ref(0);

    const colors = ['primary', 'secondary', 'error', 'warning', 'confirm', 'neutral'] as const;
    // playground: each colour as a dot in the colour it selects (the name is the tooltip and accessible name)
    const colorTabs = colors.map((value) => ({ value, color: value, label: '', icon: 'tabler:circle-filled', tip: value }));

    // removable tags example
    const tags = ref(['Vue', 'Nuxt', 'Tailwind', 'Pinia', 'TypeScript']);
    const resetTags = () => { tags.value = ['Vue', 'Nuxt', 'Tailwind', 'Pinia', 'TypeScript']; };

    const documentedProps = [
        { property: 'color', description: 'Colour theme. An unknown value falls back to primary (with a dev warning).', type: "'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'", default: "'primary'", required: false },
        { property: 'outline', description: 'Thin ring in the mark colour.', type: 'boolean', default: false, required: false },
        { property: 'uppercase', description: 'Upper-case text. Turn off for values like types, file names or mixed-case labels.', type: 'boolean', default: true, required: false },
        { property: 'icon', description: 'Leading Iconify icon.', type: 'string', default: "''", required: false },
        { property: 'removable', description: 'Shows an x button that emits remove (tags, active filters).', type: 'boolean', default: false, required: false },
        { property: 'removeLabel', description: 'Accessible name and tooltip of the x button.', type: 'string', default: "'Ukloni'", required: false },
    ];

    const documentedEvents = [
        { method: 'remove', description: 'The x button of a removable mark was clicked.', parameters: [], returns: 'void' },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Mark text (or any inline content).' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'removable', title: 'Removable Tags' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'events', title: 'Events' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const code = {
        basic: `<TextMark color="confirm">Complete</TextMark>
<TextMark color="warning" outline>Pending</TextMark>
<TextMark color="error" icon="tabler:alert-triangle">Failed</TextMark>
<TextMark color="neutral" :uppercase="false">string | number</TextMark>`,
        removable: `<TextMark v-for="tag in tags" :key="tag" color="neutral" :uppercase="false" removable
    @remove="tags = tags.filter((t) => t !== tag)">{{ tag }}</TextMark>`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="TextMark">
            <template #header>
                <b>TextMark</b> is a compact label for statuses, categories, tags and other short context. It has six colour
                themes, an optional outline, an optional icon, and can be removable (for tags and active filters).
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Put the text in the default slot and pick one of the six <b>color</b>s to match its meaning. <b>outline</b>
                    adds a thin ring in the same colour for more definition, and <b>icon</b> a leading Iconify icon. Text is
                    upper-case unless <b>:uppercase="false"</b> (for values whose case matters, like types or file names).
                </template>
                <DocsCodeExample eyebrow="Example" title="Colour, outline, icon" description="Every colour with and without outline, and marks with icons.">{{ code.basic }}</DocsCodeExample>
                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap gap-2">
                        <TextMark v-for="name in colors" :key="name" :color="name">{{ name }}</TextMark>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <TextMark v-for="name in colors" :key="'o' + name" :color="name" outline>{{ name }}</TextMark>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <TextMark color="error" icon="tabler:alert-triangle">Failed</TextMark>
                        <TextMark color="confirm" icon="tabler:circle-check" outline>Done</TextMark>
                        <TextMark color="primary" icon="tabler:sparkles">New</TextMark>
                        <TextMark color="secondary" icon="tabler:clock" :uppercase="false">2 min ago</TextMark>
                        <TextMark color="neutral" :uppercase="false">string | number</TextMark>
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="removable" title="Removable Tags">
                <template #description>
                    <b>removable</b> shows an × that emits <b>remove</b>; remove the item from your list in the handler.
                </template>
                <DocsCodeExample eyebrow="Example" title="Tag list" description="Click × to remove a tag.">{{ code.removable }}</DocsCodeExample>
                <div class="flex flex-wrap items-center gap-2">
                    <TextMark v-for="tag in tags" :key="tag" color="neutral" :uppercase="false" removable
                        :remove-label="`Ukloni ${tag}`" @remove="tags = tags.filter((t) => t !== tag)">{{ tag }}</TextMark>
                    <ButtonsButton v-if="tags.length < 5" slim outline color="neutral" @click="resetTags">Reset</ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Adjust every prop to preview the mark.
                </template>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsText v-model="text" slim name="markText" label="Text" :maxlength="40" class="col-span-2"/>
                            <InputsHelpersInputWrapper slim label="Color" class="col-span-2">
                                <template #input><ButtonsTabs v-model="color" :tabs="colorTabs" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsText v-model="icon" slim name="markIcon" label="Icon" placeholder="tabler:star" :maxlength="60"/>
                            <InputsCheckBox v-model="outline" slim label="Outline" name="markOutline"/>
                            <InputsCheckBox v-model="uppercase" slim label="Uppercase" name="markUppercase"/>
                            <InputsCheckBox v-model="removable" slim label="Removable" name="markRemovable"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="flex-center flex-col gap-2 grow">
                        <TextMark :color="color" :outline="outline" :uppercase="uppercase"
                            :icon="icon" :removable="removable" @remove="removed++">
                            {{ text }}
                        </TextMark>
                        <p v-if="removable" class="text-xs opacity-60 font-mono">remove events: {{ removed }}</p>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>Emitted events.</template>
                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>Place the text inside the default slot.</template>
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>All props are optional.</template>
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
