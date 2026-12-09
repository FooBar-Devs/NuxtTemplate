<script setup lang="ts">
    import { docsItems } from '~/utils/docs/navigation';

    const featuredItems = docsItems.filter((item) => item.path !== '/components');

    // the sections a component page is made of
    const pageParts = [
        { title: 'Overview', text: 'A brief description of the component and its purpose.' },
        { title: 'Basic Usage', text: 'How to use the component in a basic scenario.' },
        { title: 'Live Example', text: 'A live example of the component in action.' },
        { title: 'On Key Press', text: 'How the component behaves when a key is pressed.' },
        { title: 'Validation', text: 'How the component validates its input.' },
        { title: 'Props', text: 'The props that the component accepts.' },
    ];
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

            <div class="grid gap-4 grid-cols-1 md:grid-cols-3 text-sm">
                <ContainersCard v-for="section in pageParts" :key="section.title" rounded="md" :eyebrow="section.title" :text="section.text"/>
            </div>

            <DocsPanel icon="tabler:components" eyebrow="Available Pages" title="Current Docs Pages">
                <div class="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    <NuxtLink v-for="item in featuredItems" :key="item.title" :to="item.path">
                        <DocsCard :item="item" class="h-full"/>
                    </NuxtLink>
                </div>
            </DocsPanel>
    </div>
</template>