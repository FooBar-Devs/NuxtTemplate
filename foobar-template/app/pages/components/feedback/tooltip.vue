<script setup lang="ts">
    // #region DEMO STATE

        const placements = ['top', 'bottom', 'left', 'right'] as const;
        const count = ref(0);

        // the button of the Hiding demo: removed under the pointer, so no mouseleave comes
        const removable = ref(true);
        const { start: removeSoon } = useTimeoutFn(() => removable.value = false, 2000, { immediate: false });

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'v-tip', description: 'Directive: shows the tooltip while the pointer is over the element, hides it on leave, press and unmount. Updates live when the value changes.', parameters: [
                { name: 'value', type: 'string | undefined', description: 'Tooltip text; empty or undefined shows nothing.', required: true, default: '' },
            ], returns: '' },
            { method: 'setTooltip', description: 'Shows (with content) or hides (without) the tooltip. v-tip calls it; use it directly for a placement, offset or extra classes.', parameters: [
                { name: 'content', type: 'string', description: 'Text to show; empty hides the tooltip.', required: false, default: "''" },
                { name: 'type', type: "'top' | 'bottom' | 'left' | 'right'", description: 'Side of the pointer; flips when there is no room.', required: false, default: "'top'" },
                { name: 'css', type: 'string', description: 'Classes on the tooltip wrapper.', required: false, default: "'justify-center'" },
                { name: 'offset', type: '[number, number]', description: 'Extra x / y offset in px.', required: false, default: '[0, 0]' },
                { name: 'owner', type: 'Element | null', description: 'The element the tooltip belongs to: it hides once the pointer is no longer on it. Found on its own inside a @mouseenter handler; pass it when calling from anywhere else.', required: false, default: 'the @mouseenter element' },
            ], returns: 'void' },
        ];

        const documentedState = [
            { property: 'tooltip.active', description: 'The tooltip is visible.', type: 'boolean', default: false, required: false },
            { property: 'tooltip.content', description: 'Current text.', type: 'string', default: "''", required: false },
            { property: 'tooltip.type', description: 'Requested side (the rendered side may be flipped).', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'dynamic', title: 'Dynamic Text' },
        { id: 'placement', title: 'Placement' },
        { id: 'hiding', title: 'Hiding' },
        { id: 'guidance', title: 'Guidance' },
        { id: 'functions', title: 'Functions' },
        { id: 'state', title: 'State' },
    ];

    const code = {
        basic: `<ButtonsButton v-tip="'Spremi temu'">Spremi</ButtonsButton>
<Icon name="tabler:info-circle" v-tip="'Promjene se spremaju automatski'"/>`,
        dynamic: `<ButtonsToggleButton v-model="dark" label="Tamna tema"
    v-tip="dark ? 'Prebaci na svijetlu temu' : 'Prebaci na tamnu temu'"/>`,
        placement: `<div @mouseenter="setTooltip('Lijevo', 'left')" @mouseleave="setTooltip()">…</div>
setTooltip('Pomaknuto', 'top', 'justify-center', [0, -8]);   // offset [x, y]`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Tooltip">
            <template #header>
                One app-wide <b>tooltip</b> follows the pointer and explains what a control does. Add it with the
                <b>v-tip</b> directive (plugins/tooltip.ts); <b>AppTooltip</b> in app.vue renders it on top of everything
                (z-20000) and keeps it inside the window.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Put <b>v-tip</b> on any element with a short Croatian text. It appears on hover and hides when the
                    pointer leaves, on press, and when the element unmounts.
                </template>
                <DocsCodeExample eyebrow="Example" title="v-tip" description="Hover the button and the icon." language="html">{{ code.basic }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim v-tip="'Spremi temu'">Spremi</ButtonsButton>
                    <Icon name="tabler:info-circle" class="text-xl" v-tip="'Promjene se spremaju automatski'"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="dynamic" title="Dynamic Text">
                <template #description>
                    The value is reactive: describe what a click does <b>now</b> (the quick actions say "Otvori postavke"
                    or "Zatvori postavke"). A tooltip that is open updates in place.
                </template>
                <DocsCodeExample eyebrow="Example" title="State-dependent tooltip" description="Click while hovering: the text changes." language="html">{{ code.dynamic }}</DocsCodeExample>
                <ButtonsButton slim outline class="w-fit" v-tip="`Kliknuto ${count}× (klikni opet)`" @click="count++">Klikni</ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="placement" title="Placement">
                <template #description>
                    The tooltip sits above the pointer and flips to the other side near the window's edge. For another
                    side, an offset or extra classes call <b>setTooltip</b> directly (and <b>setTooltip()</b> to hide).
                </template>
                <DocsCodeExample eyebrow="Example" title="setTooltip" description="Hover the boxes." language="typescript">{{ code.placement }}</DocsCodeExample>
                <div class="flex flex-wrap gap-2">
                    <div v-for="side in placements" :key="side" tabindex="-1"
                        class="flex-center w-24 h-12 rounded-lg border border-dashed border-UI-bg-dark/30 dark:border-UI-bg-light/30 text-xs"
                        @mouseenter="setTooltip(`Tooltip: ${side}`, side)" @mouseleave="setTooltip()">
                        {{ side }}
                    </div>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="hiding" title="Hiding">
                <template #description>
                    A tooltip cannot get stuck when the browser sends no <b>mouseleave</b>: <b>AppTooltip</b> remembers the
                    element it belongs to and hides the tooltip on its own.
                </template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The element is removed or hidden, or the pointer is no longer on it (checked a few times a second while a tooltip shows).</li>
                    <li>A press anywhere, <b>Escape</b>, scrolling the area the element is in, or a page change.</li>
                    <li>The pointer leaves the window, or the window loses focus.</li>
                    <li>On touch it never shows: a tap has no hover to end.</li>
                    <li>While an element is shown full screen (a video, the image lightbox), the tooltip moves into it, since the browser shows nothing else then.</li>
                </ul>
                <ButtonsButton v-if="removable" slim outline class="w-fit"
                    @mouseenter="setTooltip('Nestajem za 2 sekunde'); removeSoon()" @mouseleave="setTooltip()">
                    Hover: this button disappears
                </ButtonsButton>
                <ButtonsButton v-else slim outline class="w-fit" @click="removable = true">Show it again</ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="guidance" title="Guidance">
                <template #description>When to use a tooltip, and what it is not for.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Keep it to a few words; it is one line (no wrapping).</li>
                    <li>A tooltip is hover-only: it does not replace an accessible name. Icon-only buttons still need <b>aria-label</b> (ToggleButton's <b>label</b>, CollapseButton's <b>label</b>).</li>
                    <li>Never put the only copy of important information in a tooltip; touch and keyboard users do not see it.</li>
                    <li>The content may contain simple HTML (<b>&lt;b&gt;</b>, <b>&lt;kbd&gt;</b>, <b>&lt;br&gt;</b>, <b>&lt;span class&gt;</b>, …). It is sanitised with <b>sanitizeHtml</b>: other tags are reduced to their text, scripts, event handlers and links are removed, so names from imported themes or user input are safe.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>The directive and useTooltip's setter (auto-imported).</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>The reactive <b>tooltip</b> object (useTooltip) that AppTooltip renders.</template>
                <DocsPropsTable :rows="documentedState" title="tooltip"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
