<script setup lang="ts">
    import { docsReadyItems, docsSections } from '~/utils/docs/navigation';

    const featuredItems = docsReadyItems.filter((item) => item.path !== '/components');
    const queuedItems = docsSections
        .flatMap((section) => section.items)
        .filter((item) => item.status !== 'ready');
</script>

<template>
    <div class="flex flex-col gap-4">

            <div class="flex flex-col gap-2">
                <h2 class="text-2xl font-bold">
                    Introduction
                </h2>

                <p class="text-sm">
                    Use the sidebar to move between component pages. Each page consists of following sections:
                </p>
            </div>

            <div class="grid gap-4 grid-cols-3 text-sm">
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">Overview</p>
                    <p class="mt-2">A brief description of the component and its purpose.</p>
                </div>
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">Basic Usage</p>
                    <p class="mt-2">How to use the component in a basic scenario.</p>
                </div>
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">Live Example</p>
                    <p class="mt-2">A live example of the component in action.</p>
                </div>
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">On Key Press</p>
                    <p class="mt-2">How the component behaves when a key is pressed.</p>
                </div>
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">Validation</p>
                    <p class="mt-2">How the component validates its input.</p>
                </div>
                <div class="rounded-md input-bg input-ring p-4">
                    <p class="text-xs tracking-ultrawide uppercase font-bold">Props</p>
                    <p class="mt-2">The props that the component accepts.</p>
                </div>
            </div>

            <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <DocsPanel icon="tabler:components" eyebrow="Available Pages" title="Current Docs Pages">
                    <div class="grid gap-3 grid-cols-2">
                        <NuxtLink v-for="item in featuredItems" :key="item.title" :to="item.path">
                            <DocsCard :item="item" class="h-full"/>
                        </NuxtLink>
                    </div>
                </DocsPanel>

                <DocsPanel icon="tabler:clock-hour-4" eyebrow="Roadmap" title="Queued Components" tone="contrast">
                    <div class="space-y-2">
                        <DocsCard v-for="item in queuedItems" :key="item.title" :item="item"/>
                    </div>
                </DocsPanel>
            </div>
    </div>
</template>