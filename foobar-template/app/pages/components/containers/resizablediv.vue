<script setup lang="ts">
    const minWidth = ref(80);
    const minHeight = ref(80);
    const maxWidth = ref(240);
    const maxHeight = ref(200);
    const initialWidth = ref(200);
    const initialHeight = ref(100);
    const resizeTop = ref(true);
    const resizeBottom = ref(true);
    const resizeLeft = ref(true);
    const resizeRight = ref(true);
    const hideEdges = ref(false);
    const hideCorners = ref(false);
    const fullEdge = ref(true);
    const constraintWidthToParent = ref(false);
    const constraintHeightToParent = ref(false);
    const aspectRatio = ref(-1);
    const sizeW = ref<number | null>(null); // v-model:width
    const sizeH = ref<number | null>(null); // v-model:height
    const lastEvent = ref('');

    const previewKey = computed(() => `${initialWidth.value}-${initialHeight.value}`);
    const preview = ref<{
        collapse: () => void;
        collapseWidth: () => void;
        collapseHeight: () => void;
        expand: () => void;
        expandWidth: () => void;
        expandHeight: () => void;
        resetSize: () => void;
    } | null>(null);

    const documentedProps = [
        { property: 'minWidth', description: 'Minimum width in pixels.', type: 'number', default: 0, required: false },
        { property: 'minHeight', description: 'Minimum height in pixels.', type: 'number', default: 0, required: false },
        { property: 'v-model:width / v-model:height', description: 'Current size in px (null = automatic until resized). Updated while resizing; setting it resizes the box (within the limits).', type: 'number | null', default: 'undefined', required: false },
        { property: 'maxWidth', description: 'Maximum width in pixels. -1 (or Infinity) = no maximum.', type: 'number', default: -1, required: false },
        { property: 'maxHeight', description: 'Maximum height in pixels. -1 (or Infinity) = no maximum.', type: 'number', default: -1, required: false },
        { property: 'aspectRatio', description: 'Keeps width / height while resizing (e.g. 16/9). The dragged axis leads; -1 = free.', type: 'number', default: -1, required: false },
        { property: 'initialWidth', description: 'Initial width in pixels (within the limits). Also the size restored by resetSize and double-clicking a handle.', type: 'number | null', default: null, required: false },
        { property: 'initialHeight', description: 'Initial height in pixels (within the limits). Also the size restored by resetSize and double-clicking a handle.', type: 'number | null', default: null, required: false },
        { property: 'resizeTop', description: 'Enables the top resize handle.', type: 'boolean', default: false, required: false },
        { property: 'resizeBottom', description: 'Enables the bottom resize handle.', type: 'boolean', default: false, required: false },
        { property: 'resizeLeft', description: 'Enables the left resize handle.', type: 'boolean', default: false, required: false },
        { property: 'resizeRight', description: 'Enables the right resize handle.', type: 'boolean', default: false, required: false },
        { property: 'hideEdges', description: 'Hides edge handle indicators.', type: 'boolean', default: false, required: false },
        { property: 'hideCorners', description: 'Hides corner resize handles (they also hide automatically below 48px).', type: 'boolean', default: false, required: false },
        { property: 'fullEdge', description: 'Makes each complete edge draggable.', type: 'boolean', default: true, required: false },
        { property: 'constraintWidthToParent', description: 'Constrains the maximum width to the parent element.', type: 'boolean', default: false, required: false },
        { property: 'constraintHeightToParent', description: 'Constrains the maximum height to the parent element.', type: 'boolean', default: false, required: false },
    ];

    const documentedMethods = [
        { method: 'collapse()', description: 'Collapses both dimensions to zero (an automatic size is measured first, so it animates).', parameters: [], returns: 'void' },
        { method: 'collapseWidth()', description: 'Collapses the width to zero.', parameters: [], returns: 'void' },
        { method: 'collapseHeight()', description: 'Collapses the height to zero.', parameters: [], returns: 'void' },
        { method: 'expand()', description: 'Restores both dimensions with an animation.', parameters: [], returns: 'Promise<void>' },
        { method: 'expandWidth()', description: 'Restores the width from before collapsing, with an animation.', parameters: [], returns: 'Promise<void>' },
        { method: 'expandHeight()', description: 'Restores the height from before collapsing, with an animation.', parameters: [], returns: 'Promise<void>' },
        { method: 'resetSize()', description: 'Restores the initial dimensions (within the limits). Double-clicking a handle does the same.', parameters: [], returns: 'void' },
    ];

    const documentedEvents = [
        { method: 'resize', description: 'Every size change (drag, keys, collapse, reset, v-model).', parameters: [{ name: 'size', type: '{ width, height }', description: 'Rendered size in px.', required: true, default: '' }], returns: 'void' },
        { method: 'resize-start', description: 'A drag began.', parameters: [{ name: 'size', type: '{ width, height }', description: 'Size at the start.', required: true, default: '' }], returns: 'void' },
        { method: 'resize-end', description: 'A drag ended.', parameters: [{ name: 'size', type: '{ width, height }', description: 'Final size.', required: true, default: '' }], returns: 'void' },
    ];

    const documentedSlots = [
        { name: 'default', description: 'Container content.' },
    ];

    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'keyboard', title: 'Keyboard & Accessibility' },
        { id: 'events', title: 'Events' },
        { id: 'methods', title: 'Methods' },
        { id: 'slots', title: 'Slots' },
        { id: 'props', title: 'Props' },
    ];

    const basicUsageExample = `
<ContainersResizableDiv
    :initial-width="320" :initial-height="180"
    resize-right resize-bottom
    constraintWidthToParent
    >
    <div class="p-4">
        Resize me
    </div>
</ContainersResizableDiv>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersResizableDiv">
            <template #header>
                <b>ContainersResizableDiv</b> wraps content in a container that users can resize from
                selected edges and corners. Resizing is always kept within the screen, and the container
                shrinks back into view when the browser window gets smaller.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Enable one or more resize directions and provide initial dimensions when needed.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Resizable Container"
                    description="A container resizable from its bottom and right edges.">
                    {{ basicUsageExample }}
                </DocsCodeExample>

                <ContainersResizableDiv :initial-width="320" :initial-height="120" resize-right resize-bottom constraintWidthToParent>
                    <div class="flex-center h-full rounded-md bg-TBD-bg-dark/10 p-4 dark:bg-TBD-bg-light/10">
                        Resize me
                    </div>
                </ContainersResizableDiv>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Configure the available handles and drag the preview edges to resize it.
                </template>

                <div class="grid gap-4 xl:grid-cols-[420px_minmax(0,1fr)]">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4 flex flex-col gap-4">
                        <div class="grid grid-cols-3 gap-2">
                            <InputsNumber :increment="10" v-model="minWidth" slim label="Min Width" name="resizableMinWidth" :min="0" />
                            <InputsNumber :increment="10" v-model="minHeight" slim label="Min Height" name="resizableMinHeight" :min="0" />
                            <InputsNumber :increment="10" v-model="maxWidth" slim label="Max Width" name="resizableMaxWidth" :min="-1" />
                            <InputsNumber :increment="10" v-model="maxHeight" slim label="Max Height" name="resizableMaxHeight" :min="-1" />
                            <InputsNumber :increment="10" v-model="initialWidth" slim label="Initial Width" name="resizableInitialWidth" :min="0" />
                            <InputsNumber :increment="10" v-model="initialHeight" slim label="Initial Height" name="resizableInitialHeight" :min="0" />
                            <InputsNumber :increment="0.25" v-model="aspectRatio" slim label="Aspect Ratio" name="resizableAspectRatio" :min="-1" :round="2" class="col-span-3"/>
                        </div>
                        <div class="grid grid-cols-12 gap-2">
                            <InputsCheckBox v-model="resizeTop" slim label="Top" name="resizeTop"  class="col-span-3"/>                            
                            <InputsCheckBox v-model="resizeBottom" slim label="Bottom" name="resizeBottom" class="col-span-3"/>
                            <InputsCheckBox v-model="resizeLeft" slim label="Left" name="resizeLeft" class="col-span-3"/>
                            <InputsCheckBox v-model="resizeRight" slim label="Right" name="resizeRight" class="col-span-3"/>
                            <InputsCheckBox v-model="hideEdges" slim label="Hide edges" name="hideEdges" class="col-span-4"/>
                            <InputsCheckBox v-model="hideCorners" slim label="Hide corners" name="hideCorners" class="col-span-4"/>
                            <InputsCheckBox v-model="fullEdge" slim label="Full edge" name="fullEdge" class="col-span-4"/>
                            <InputsCheckBox v-model="constraintWidthToParent" slim label="Constrain width to parent" name="constraintWidthToParent" class="col-span-6"/>
                            <InputsCheckBox v-model="constraintHeightToParent" slim label="Constrain height to parent" name="constraintHeightToParent" class="col-span-6"/>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <ButtonsButton slim type="button" @click="preview?.collapse()">Collapse</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.expand()">Expand</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.collapseWidth()">Collapse width</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.expandWidth()">Expand width</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.collapseHeight()">Collapse height</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.expandHeight()">Expand height</ButtonsButton>
                            <ButtonsButton slim type="button" @click="preview?.resetSize()" class="col-span-2">Reset size</ButtonsButton>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="flex-center grow">
                        <ContainersResizableDiv
                            ref="preview"
                            :key="previewKey"
                            :min-width="minWidth"
                            :min-height="minHeight"
                            :max-width="maxWidth"
                            :max-height="maxHeight"
                            :initial-width="initialWidth"
                            :initial-height="initialHeight"
                            :resize-top="resizeTop"
                            :resize-bottom="resizeBottom"
                            :resize-left="resizeLeft"
                            :resize-right="resizeRight"
                            :hide-edges="hideEdges"
                            :hide-corners="hideCorners"
                            :full-edge="fullEdge"
                            :constraint-width-to-parent="constraintWidthToParent"
                            :constraint-height-to-parent="constraintHeightToParent"
                            :aspect-ratio="aspectRatio"
                            v-model:width="sizeW" v-model:height="sizeH"
                            @resize-start="lastEvent = 'resize-start'" @resize-end="(size) => lastEvent = `resize-end ${size.width}×${size.height}`">
                            <div class="flex-center text-center h-full rounded-md bg-TBD-primary-light/15 p-4 dark:bg-TBD-primary-dark/15">
                                Drag an edge, or focus it (Tab) and use the arrow keys
                            </div>
                        </ContainersResizableDiv>
                    </DocsPanel>
                    <p class="text-xs opacity-60 font-mono mt-3 col-span-2">
                        v-model: {{ sizeW ?? 'auto' }} × {{ sizeH ?? 'auto' }} · last: {{ lastEvent || '-' }}
                    </p>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="keyboard" title="Keyboard & Accessibility">
                <template #description>
                    Every handle is a focusable <b>role="separator"</b> with <b>aria-valuenow / min / max</b> and a label. Focus it with
                    <b>Tab</b>, then <b>⇐/⇒</b> (side handles) or <b>⇑/⇓</b> (top / bottom) resize by 10px, with <b>Shift</b> by 1px; corner
                    handles take all four arrows. <b>Home / End</b> jump to the minimum / maximum, and <b>double-clicking</b> a handle
                    resets the size. Handles sit inside the edges, so a container with overflow-hidden does not clip them.
                </template>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>Emitted events (besides update:width / update:height).</template>
                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="methods" title="Methods">
                <template #description>
                    Call these methods through a component ref to collapse or restore the container.
                </template>

                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>
            <DocsArticleSection id="slots" title="Slots">
                <template #description>
                    Content placed in the default slot fills the resizable area.
                </template>

                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>


            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>