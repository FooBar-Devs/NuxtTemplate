<script setup lang="ts">
    const variant = ref<'field' | 'glass' | 'solid'>('field');
    const rounded = ref<'none' | 'md' | 'lg' | 'xl'>('lg');
    const padding = ref<'sm' | 'md' | 'lg'>('lg');
    const shadow = ref<'default' | 'none' | 'normal' | 'strong' | 'pixelated'>('default');
    const inner = ref<'none' | 'normal' | 'strong'>('none');
    const blur = ref(true);
    const badge = ref(false);
    const showIcon = ref(true);
    const eyebrow = ref('');
    const title = ref('Themeable');
    const text = ref('Colours, radius, glass and images come from the theme.');

    const variantTabs = [{ value: 'field', label: 'Field' }, { value: 'glass', label: 'Glass' }, { value: 'solid', label: 'Solid' }];
    const roundedTabs = [{ value: 'none', label: '0' }, { value: 'md', label: 'md' }, { value: 'lg', label: 'lg' }, { value: 'xl', label: 'xl' }];
    const shadowTabs = ['default', 'none', 'normal', 'strong', 'pixelated'].map((value) => ({ value, label: value }));
    const innerTabs = ['none', 'normal', 'strong'].map((value) => ({ value, label: value }));
    const paddingTabs = [{ value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }, { value: 'lg', label: 'lg' }];

    const swatches = [
        { name: 'Primary', swatch: 'bg-UI-primary-light dark:bg-UI-primary-dark' },
        { name: 'Error', swatch: 'bg-UI-error-light dark:bg-UI-error-dark' },
    ];

    const documentedProps = [
        { property: 'variant', description: "Surface (see UI Guidelines ⇒ Surfaces): 'field' = translucent background + input ring, for small info cards; 'glass' = card background + border, like panels; 'solid' = second background, always readable.", type: "'field' | 'glass' | 'solid'", default: "'field'", required: false },
        { property: 'blur', description: "Glass layer (ContainersBGEffect) with the user's card opacity and blur. Off: only the variant's own surface. Not used by solid (opaque).", type: 'boolean', default: true, required: false },
        { property: 'shadow', description: "Drop shadow, for every variant. true = 'normal', false = 'none'. Not set: field and solid 'normal', glass 'none'. 'pixelated' is a hard 4px offset shadow.", type: "boolean | 'none' | 'normal' | 'strong' | 'pixelated'", default: 'by variant', required: false },
        { property: 'inner', description: "Inner shadow, drawn above the glass layer. true = 'normal'.", type: "boolean | 'none' | 'normal' | 'strong'", default: "'none'", required: false },
        { property: 'rounded', description: "Corner radius: rounded-none, rounded-md, rounded-lg or rounded-xl.", type: "'none' | 'md' | 'lg' | 'xl'", default: "'lg'", required: false },
        { property: 'padding', description: 'p-2, p-3 or p-4.', type: "'sm' | 'md' | 'lg'", default: "'lg'", required: false },
        { property: 'row', description: 'Lays the content out in a row with a gap (e.g. a swatch next to text). Default: a column.', type: 'boolean', default: false, required: false },
        { property: 'as', description: 'Root element: div, section, li, article…', type: 'string', default: "'div'", required: false },
        { property: 'eyebrow', description: 'Small uppercase label above the title.', type: 'string', default: "''", required: false },
        { property: 'icon', description: 'Icon name, shown before the title in the primary colour.', type: 'string', default: "''", required: false },
        { property: 'badge', description: 'Shows the icon in a tinted square next to the text instead of inline with the title.', type: 'boolean', default: false, required: false },
        { property: 'title', description: 'Bold title.', type: 'string', default: "''", required: false },
        { property: 'text', description: 'Description under the title.', type: 'string', default: "''", required: false },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Extra content under the text. Without any header prop it is the whole content of the card.' },
        { name: 'title', description: 'Replaces the title text (e.g. a title with a mark or a link).' },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'variants', title: 'Variants' },
        { id: 'custom-content', title: 'Custom Content' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const code = {
        basic: `
<ContainersCard icon="tabler:accessible" title="Accessible" text="Keyboard support and focus rings in every component."/>

<!-- icon in a tinted square -->
<ContainersCard badge icon="tabler:palette" title="Themeable" text="Colours come from the theme."/>

<!-- label + text -->
<ContainersCard eyebrow="Overview" text="A brief description of the component."/>`,
        variants: `
<ContainersCard title="Field" text="Info cards (default)."/>
<ContainersCard variant="glass" shadow rounded="xl" title="Glass" text="Like a panel."/>
<ContainersCard variant="solid" title="Solid" text="Always readable."/>

<!-- shadow, inner shadow, blur and radius work on every variant -->
<ContainersCard variant="solid" :shadow="false" rounded="none" title="Flat"/>
<ContainersCard shadow="strong" title="Raised"/>
<ContainersCard variant="glass" shadow="pixelated" title="Pixel"/>
<ContainersCard inner="strong" :blur="false" title="Pressed"/>`,
        custom: `
<!-- content only: no header props -->
<ContainersCard row padding="sm">
    <div class="size-10 rounded-md bg-UI-primary-light dark:bg-UI-primary-dark"/>
    <span class="font-bold text-xs">Primary</span>
</ContainersCard>

<!-- header + extra content, custom title -->
<ContainersCard icon="tabler:forms" text="5 components">
    <template #title>Inputs <TextMark color="neutral">5</TextMark></template>
    <ButtonsButton slim>Open</ButtonsButton>
</ContainersCard>`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersCard">
            <template #header>
                <b>ContainersCard</b> is a small info card: an optional eyebrow, icon, title and text on one of the
                three surfaces from the UI guidelines. Use it for feature lists, token swatches and short notes; use
                <b>DocsPanel</b> or <b>ContainersBlock</b> for larger sections.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>Set <b>title</b>, <b>text</b> and optionally <b>icon</b> or <b>eyebrow</b>.</template>
                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Inline icon, badge icon and eyebrow.">{{ code.basic }}</DocsCodeExample>
                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3">
                    <ContainersCard icon="tabler:accessible" title="Accessible" text="Keyboard support and focus rings in every component."/>
                    <ContainersCard badge icon="tabler:palette" title="Themeable" text="Colours come from the theme."/>
                    <ContainersCard eyebrow="Overview" text="A brief description of the component."/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="variants" title="Variants">
                <template #description>
                    <b>field</b> for info cards, <b>glass</b> to match panels, <b>solid</b> where the text must stay readable
                    over busy backgrounds. <b>shadow</b>, <b>inner</b>, <b>blur</b> and <b>rounded</b> work on every variant.
                </template>
                <DocsCodeExample eyebrow="Example" title="Surfaces" description="The three variants.">{{ code.variants }}</DocsCodeExample>
                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3">
                    <ContainersCard title="Field" text="Info cards (default)."/>
                    <ContainersCard variant="glass" shadow rounded="xl" title="Glass" text="Like a panel."/>
                    <ContainersCard variant="solid" title="Solid" text="Always readable."/>
                    <ContainersCard variant="solid" :shadow="false" rounded="none" title="Flat" text="Solid, no shadow, no radius."/>
                    <ContainersCard shadow="strong" title="Raised" text='shadow="strong"'/>
                    <ContainersCard variant="glass" shadow="pixelated" title="Pixel" text='shadow="pixelated"'/>
                    <ContainersCard inner="strong" :blur="false" title="Pressed" text='inner="strong", no blur'/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="custom-content" title="Custom Content">
                <template #description>
                    Without header props the default slot is the whole card (add <b>row</b> for a horizontal layout). With
                    them, the slot goes under the text, and <b>#title</b> replaces the title.
                </template>
                <DocsCodeExample eyebrow="Example" title="Slots" description="A swatch row and a card with extra content.">{{ code.custom }}</DocsCodeExample>
                <div class="grid grid-cols-1 @lg/article:grid-cols-2 @3xl/article:grid-cols-3 gap-3 items-start">
                    <ContainersCard v-for="s in swatches" :key="s.name" row padding="sm">
                        <div class="size-10 shrink-0 rounded-md" :class="s.swatch"/>
                        <span class="font-bold text-xs">{{ s.name }}</span>
                    </ContainersCard>
                    <ContainersCard icon="tabler:forms" text="5 components">
                        <template #title>Inputs <TextMark color="neutral">5</TextMark></template>
                        <ButtonsButton slim class="w-fit">Open</ButtonsButton>
                    </ContainersCard>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the controls to preview the card.</template>
                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4 grid grid-cols-2 gap-2">
                        <div class="flex flex-col gap-1"><p class="text-xs font-bold">Variant</p><ButtonsTabs v-model="variant" :tabs="variantTabs" slim/></div>
                        <div class="flex flex-col gap-1"><p class="text-xs font-bold">Inner shadow</p><ButtonsTabs v-model="inner" :tabs="innerTabs" slim/></div>
                        <div class="flex flex-col gap-1"><p class="text-xs font-bold">Rounded</p><ButtonsTabs v-model="rounded" :tabs="roundedTabs" slim/></div>
                        <div class="flex flex-col gap-1"><p class="text-xs font-bold">Padding</p><ButtonsTabs v-model="padding" :tabs="paddingTabs" slim/></div>
                        <div class="flex flex-col gap-1 col-span-2"><p class="text-xs font-bold">Shadow</p><ButtonsTabs v-model="shadow" :tabs="shadowTabs" slim/></div>
                        <InputsText slim v-model="eyebrow" name="cardEyebrow" label="Eyebrow"/>
                        <InputsText slim v-model="title" name="cardTitle" label="Title"/>
                        <InputsText slim v-model="text" name="cardText" label="Text"/>
                        <InputsCheckBox slim v-model="blur" label="Blur" name="cardBlur" inline-align/>
                        <InputsCheckBox slim v-model="showIcon" label="Icon" name="cardIcon"/>
                        <InputsCheckBox slim v-model="badge" label="Badge" name="cardBadge"/>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-6 flex items-start">
                        <ContainersCard class="w-72" :variant="variant" :rounded="rounded" :padding="padding"
                            :shadow="shadow === 'default' ? undefined : shadow" :inner="inner" :blur="blur" :badge="badge" :icon="showIcon ? 'tabler:palette' : ''"
                            :eyebrow="eyebrow" :title="title" :text="text"/>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
