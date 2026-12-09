<script setup lang="ts">
    // playground state
    const vertical = ref(false);
    const slim = ref(false);
    const thickness = ref(-1);
    const variant = ref<'solid' | 'dashed' | 'dotted'>('solid');
    const color = ref<'neutral' | 'primary' | 'secondary' | 'error' | 'warning' | 'confirm'>('neutral');
    const inset = ref(0);
    const label = ref('');

    const variants = ['solid', 'dashed', 'dotted'];

    // all permutations shown in Basic Usage / Vertical: variant x slim (rows) and colour (columns)
    const lineRows = (['solid', 'dashed', 'dotted'] as const).flatMap((style) =>
        [false, true].map((isSlim) => ({ variant: style, slim: isSlim, label: `${style}${isSlim ? ' · slim' : ''}` })));
    const colors = ['neutral', 'primary', 'secondary', 'error', 'warning', 'confirm'] as const;
    // playground: each colour as a dot in the colour it selects (the name is the tooltip and accessible name)
    const colorTabs = colors.map((value) => ({ value, color: value, label: '', icon: 'tabler:circle-filled', tip: value }));

    const documentedProps = [
        { property: 'vertical', description: 'Vertical line; it stretches to the height of its flex row.', type: 'boolean', default: false, required: false },
        { property: 'slim', description: 'Subtle style: 1px and a lighter colour (unless thickness is set).', type: 'boolean', default: false, required: false },
        { property: 'thickness', description: 'Line thickness in px. -1 = automatic: 4px, or 1px with slim. Any other value wins over slim.', type: 'number', default: -1, required: false },
        { property: 'variant', description: 'Stroke style.', type: "'solid' | 'dashed' | 'dotted'", default: "'solid'", required: false },
        { property: 'color', description: 'Line colour (slim lines use it at half strength).', type: "'neutral' | 'primary' | 'secondary' | 'error' | 'warning' | 'confirm'", default: "'neutral'", required: false },
        { property: 'inset', description: 'Px cut off at both ends, for dividers inside cards and lists.', type: 'number', default: 0, required: false },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Label in the middle of the line ("— or —", section titles).' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'label', title: 'With a Label' },
        { id: 'vertical', title: 'Vertical' },
        { id: 'layout', title: 'Inset' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const code = {
        basic: `<TextLine/>
<TextLine slim/>
<TextLine :thickness="2"/>
<TextLine variant="dashed" color="primary"/>
<TextLine variant="dotted" color="error" slim/>`,
        label: `<TextLine slim>or</TextLine>
<TextLine color="primary">Section</TextLine>`,
        vertical: `<div class="flex items-center gap-2">
    Left <TextLine vertical slim/> Right
</div>`,
        layout: `<TextLine slim :inset="12"/>
<!-- no built-in margin: space it with classes or the parent's gap -->
<TextLine slim class="my-4"/>`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="TextLine">
            <template #header>
                <b>TextLine</b> is a divider between groups of content: horizontal or vertical, solid, dashed or dotted, in any
                theme colour, with an optional label in the middle. Unlabelled lines are a <b>role="separator"</b> for screen readers.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Place it between content groups. <b>variant</b> solid, dashed or dotted, a <b>color</b> from the theme, and
                    <b>slim</b> for a subtle 1px line in the colour at half strength (<b>thickness</b> sets any width in px). All
                    permutations:
                </template>
                <DocsCodeExample eyebrow="Example" title="Variants, colours, slim" description="Every variant and colour, normal and slim.">{{ code.basic }}</DocsCodeExample>
                <div class="grid grid-cols-[7rem_repeat(6,minmax(0,1fr))] items-center gap-x-4 gap-y-3 text-2xs font-mono">
                    <span/>
                    <span v-for="name in colors" :key="name" class="opacity-70 text-center">{{ name }}</span>
                    <template v-for="row in lineRows" :key="row.label">
                        <span class="opacity-70">{{ row.label }}</span>
                        <TextLine v-for="name in colors" :key="name" :variant="row.variant" :slim="row.slim" :color="name"/>
                    </template>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="label" title="With a Label">
                <template #description>
                    Text in the default slot sits in the middle with a line on each side, e.g. "or" between options or a section title.
                </template>
                <DocsCodeExample eyebrow="Example" title="Labelled lines" description="Between two buttons, and as a section title.">{{ code.label }}</DocsCodeExample>
                <div class="flex flex-col max-w-sm">
                    <ButtonsButton slim>Log in with e-mail</ButtonsButton>
                    <TextLine slim class="my-2">or</TextLine>
                    <ButtonsButton slim outline color="neutral">Continue as guest</ButtonsButton>
                    <TextLine color="primary" :thickness="2" class="my-4">Section</TextLine>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="vertical" title="Vertical">
                <template #description>
                    <b>vertical</b> lines stretch to the height of their flex row, also when the row's height comes from its content.
                    Below the toolbar: every variant and colour, normal and slim.
                </template>
                <DocsCodeExample eyebrow="Example" title="Between inline items" description="A toolbar-like row.">{{ code.vertical }}</DocsCodeExample>
                <div class="flex items-center gap-2 text-sm">
                    <span>Bold</span><TextLine vertical slim/><span>Italic</span><TextLine vertical slim/>
                    <span>Underline</span><TextLine vertical :thickness="2" color="primary"/><span>Link</span>
                </div>
                <!-- all permutations: variant x slim (columns), colour (rows) -->
                <div class="grid grid-cols-[5rem_repeat(6,minmax(0,1fr))] items-center gap-x-4 gap-y-2 text-2xs font-mono">
                    <span/>
                    <span v-for="row in lineRows" :key="row.label" class="opacity-70 text-center">{{ row.label }}</span>
                    <template v-for="name in colors" :key="name">
                        <span class="opacity-70">{{ name }}</span>
                        <div v-for="row in lineRows" :key="row.label" class="flex justify-center h-10">
                            <TextLine vertical :variant="row.variant" :slim="row.slim" :color="name"/>
                        </div>
                    </template>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="layout" title="Spacing & Inset">
                <template #description>
                    <b>inset</b> shortens the line at both ends, as in this list. The line has no margin of its own: space it with
                    classes (<b>my-2</b>, <b>mx-2</b>) or the parent's <b>gap</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="List dividers" description="Inset slim lines between list items.">{{ code.layout }}</DocsCodeExample>
                <div class="flex flex-col max-w-sm rounded-md input-bg input-ring text-sm">
                    <template v-for="(item, i) in ['Profile', 'Notifications', 'Privacy', 'Sign out']" :key="item">
                        <TextLine v-if="i" slim :inset="12"/>
                        <span class="px-3 py-2">{{ item }}</span>
                    </template>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Adjust every prop to preview the line.
                </template>

                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsHelpersInputWrapper slim label="Variant" class="col-span-2">
                                <template #input><ButtonsTabs v-model="variant" :tabs="variants" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsHelpersInputWrapper slim label="Color" class="col-span-2">
                                <template #input><ButtonsTabs v-model="color" :tabs="colorTabs" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsNumber v-model="inset" slim name="lineInset" label="Inset (px)" :min="0" :max="120" :increment="4"/>
                            <InputsNumber v-model="thickness" slim name="lineThickness" label="Thickness" :min="-1" :max="24"/>
                            <InputsText v-model="label" slim name="lineLabel" label="Label (slot)" placeholder="or" :maxlength="30" class="col-span-2"/>
                            <InputsCheckBox v-model="vertical" slim label="Vertical" name="lineVertical"/>
                            <InputsCheckBox v-model="slim" slim label="Slim" name="lineSlim"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component"
                        body-class="p-4 flex gap-2 min-h-32">
                        <div class="flex grow items-center gap-2" :class="vertical ? 'flex-row' : 'flex-col justify-center'">
                            <span class="text-xs opacity-60">Before</span>
                            <TextLine :vertical="vertical" :slim="slim" :thickness="thickness"
                                :variant="variant" :color="color" :inset="inset"
                                :class="vertical ? '' : 'w-full'">
                                <template v-if="label" #default>{{ label }}</template>
                            </TextLine>
                            <span class="text-xs opacity-60">After</span>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="slots" title="Slots">
                <template #description>Optional label in the middle of the line.</template>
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
