<script setup lang="ts">
    const pageSections = [
        { id: 'basic-usage', title: 'Basic Usage' }
    ];

    const basicUsageExample = `
<div class="relative h-48 overflow-hidden">
    <ContainersBGEffect />
    <div class="relative z-1 p-6">
        Content over the theme background
    </div>
</div>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersBGEffect">
            <template #header>
                <b>ContainersBGEffect</b> renders the active theme background as a full-size,
                non-interactive layer behind its parent content.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Place <b>ContainersBGEffect</b> inside a positioned container. Keep the visible
                    content positioned above the background layer.
                </template>

                <DocsCodeExample eyebrow="Example" title="Theme Background Layer" description="A positioned container with content layered over the current theme background.">
                    {{ basicUsageExample }}
                </DocsCodeExample>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections" />
    </div>
</template>