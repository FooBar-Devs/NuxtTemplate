<script lang="ts" setup>
    const modelValue = ref(false);
    const modelValueBasic = ref(false);
    const disabled = ref(false);
    const vertical = ref(false);
    const flip = ref(false);
    const slim = ref(false);

    const documentedProps = [
        { property: 'v-model / modelValue', description: 'Collapsed state (true = collapsed). Exposed as aria-expanded.', type: 'boolean', default: false, required: false },
        { property: 'disabled', description: 'Disables the button.', type: 'boolean', default: false, required: false },
        { property: 'vertical', description: 'Horizontal strip on a top/bottom edge; the arrow points up/down.', type: 'boolean', default: false, required: false },
        { property: 'flip', description: 'Mirrors the side: right instead of left edge, bottom instead of top (same meaning as on ContainersBlock).', type: 'boolean', default: false, required: false },
        { property: 'slim', description: 'Thinner strip (8px instead of 12px).', type: 'boolean', default: false, required: false },
        { property: 'label', description: 'Accessible name (aria-label). Defaults to "Sažmi" / "Proširi" depending on the state.', type: 'string', default: "''", required: false },
        { property: 'controls', description: 'Id of the element it collapses (aria-controls).', type: 'string', default: "''", required: false },
        { property: 'wrapperClass', description: 'Custom classes for the button (outer element).', type: 'string', default: "''", required: false },
        { property: 'buttonClass', description: 'Custom classes for the visible face.', type: 'string', default: "''", required: false },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample =`                        
<div class="flex items-center gap-2 h-full overflow-hidden transition-300 bg-UI-bg-light dark:bg-UI-bg-dark"
    :class="!modelValue ? 'w-3' : 'w-full'">

    <ButtonsCollapseButton v-model="modelValue"/>

    <span class="text-xs opacity-75">
        {{ modelValue ? 'Open' : 'Closed' }}
    </span>

</div>`;

const liveExample =`    
<div class="h-full w-full flex" 
    :class="vertical ? 
        flip ? 'flex-col-reverse' : 'flex-col' : 
        flip ? 'flex-row-reverse' : 'flex-row'">
    <!-- COLLAPSE BUTTON PREVIEW -->
    <div class="flex items-center gap-2 overflow-hidden transition-300
        bg-UI-bg-light dark:bg-UI-bg-dark rounded"
        :class="[

            // Adjusts the flex direction based on orientation and flip props
            vertical
                ? flip ? 'flex-col-reverse' : 'flex-col'
                : flip ? 'flex-row-reverse' : 'flex-row',

            // Adjusts the container size based on orientation and toggle state
            vertical
                ? !collapsed ? 'h-3' : 'h-full'
                : !collapsed ? 'w-3 h-full' : 'wh-full',
        ]">
        <!-- COLLAPSE BUTTON -->
        <ButtonsCollapseButton
            v-model="collapsed"
            :disabled="disabled"
            :vertical="vertical"
            :slim="slim"
            :flip="flip"/>
        <!-- CURRENT STATE -->
        <span class="text-xs opacity-75">
            {{ collapsed ? 'Open' : 'Closed' }}
        </span>

    </div>
</div>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ButtonsCollapseButton">

            <template #header>
                <b>ButtonsCollapseButton</b> is a compact control for expandable and collapsible
                UI elements. It is a real button (keyboard focusable, <b>aria-expanded</b>), supports <b>v-model</b>,
                <b>disabled</b>, <b>vertical</b> and <b>flip</b> orientation (the same options as <b>ContainersBlock</b>), a
                <b>slim</b> size and custom classes.
            </template>


            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the component with <b>v-model</b> to control its state.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Basic v-model usage.">
                    {{ basicExample }}
                </DocsCodeExample>

                <div class="flex items-center gap-3 h-16">

                    <div class="flex items-center gap-2 h-full overflow-hidden transition-300 bg-UI-bg-light dark:bg-UI-bg-dark"
                        :class="!modelValue ? 'w-3' : 'w-full'">

                        <ButtonsCollapseButton v-model="modelValue"/>

                        <span class="text-xs opacity-75">
                            {{ modelValue ? 'Open' : 'Closed' }}
                        </span>

                    </div>
                </div>
            </DocsArticleSection>


            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to toggle the component's state and adjust its orientation (vertical, flip) and size.
                    You can also see the component in action with different configurations. 
                    Advanced usage can be achieved by combining vertical and flip to create unique visual effects.
                </template>

                <div class="grid gap-4 grid-cols-1 @2xl/article:grid-cols-3">

                    <DocsCodeExample class="col-span-3" eyebrow="Example" title="Advanced Template" description="Adjust the controls to see how the component behaves with different props.">
                        {{ liveExample }}
                    </DocsCodeExample>

                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">

                        <div class="grid gap-2 grid-cols-2">
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="disabled"/>
                            <InputsCheckBox slim v-model="vertical" label="Vertical" name="collapseVertical"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="collapseSlim"/>
                            <InputsCheckBox slim v-model="flip" label="Flip" name="flip"/>
                        </div>

                    </DocsPanel>


                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" class="col-span-2"
                        :body-class="'p-4 h-24 flex ' + (vertical ? flip ? 'flex-col-reverse' : 'flex-col' : flip ? 'flex-row-reverse' : 'flex-row')">
                        
                        <!-- COLLAPSE BUTTON PREVIEW -->
                        <div class="flex items-center gap-2 overflow-hidden transition-300
                            bg-UI-bg-light dark:bg-UI-bg-dark rounded"
                            :class="[
                                // Adjusts the flex direction based on orientation and flip props
                                vertical
                                    ? flip ? 'flex-col-reverse' : 'flex-col'
                                    : flip ? 'flex-row-reverse' : 'flex-row',

                                // Adjusts the container size based on orientation and toggle state
                                vertical
                                    ? !modelValueBasic ? (slim ? 'h-2' : 'h-3') : 'h-full'
                                    : !modelValueBasic ? (slim ? 'w-2 h-full' : 'w-3 h-full') : 'wh-full',
                            ]">

                            <!-- COLLAPSE BUTTON -->
                            <ButtonsCollapseButton
                                v-model="modelValueBasic"
                                :disabled="disabled"
                                :vertical="vertical"
                                :slim="slim"
                                :flip="flip"/>

                            <!-- CURRENT STATE -->
                            <span class="text-xs opacity-75">
                                {{ modelValueBasic ? 'Open' : 'Closed' }}
                            </span>

                        </div>

                    </DocsPanel>

                </div>
            </DocsArticleSection>


            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>