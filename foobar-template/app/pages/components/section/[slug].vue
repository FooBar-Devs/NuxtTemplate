<script setup lang="ts">
    // A docs navigation section as a page: every page of the section as a card (icon, title, version, description).
    // Opened from the section titles in the docs navigation; the slug comes from the section title (docsSectionSlug).
    const route = useRoute();
    const section = computed(() => findDocsSection(String(route.params.slug ?? '')));

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'pages', title: 'Pages' },
    ];
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle :title="section?.title ?? 'Section not found'" :tag="false" :icon="section?.icon ?? 'tabler:category'">
            <template #header>
                <template v-if="section">
                    {{ section.items.length }} {{ section.items.length === 1 ? 'page' : 'pages' }} in this section. Open one for its
                    usage, live example and API, or pick a section in the navigation.
                </template>
                <template v-else>
                    There is no docs section “{{ route.params.slug }}”.
                    <NuxtLink to="/components" class="underline">Back to the overview</NuxtLink>
                </template>
            </template>

            <DocsArticleSection v-if="section" id="pages" title="Pages">

                <!-- PAGE CARDS -->
                <ul class="grid grid-cols-1 @2xl/article:grid-cols-2 @5xl/article:grid-cols-3 gap-3">
                    <li v-for="item in section.items" :key="item.title" class="flex">
                        <NuxtLink v-if="item.path" :to="item.path"
                            class="group flex flex-col gap-1.5 w-full p-3 rounded-lg border outline-none transition-300
                                border-UI-bg-dark/10 dark:border-UI-bg-light/10 bg-UI-bg-light/25 dark:bg-UI-bg-dark/25
                                hover:border-UI-primary-light/50 dark:hover:border-UI-primary-dark/50 hover:bg-UI-bg-light/50 dark:hover:bg-UI-bg-dark/50
                                focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark">
                            <span class="flex items-center gap-2">
                                <Icon :name="item.icon" aria-hidden="true" class="shrink-0 size-5 text-UI-primary-light dark:text-UI-primary-dark"/>
                                <span class="grow min-w-0 truncate font-semibold">{{ item.title }}</span>
                                <span v-if="docsItemVersion(item)" class="shrink-0 text-xs font-mono tabular-nums opacity-50"
                                    :aria-label="`v${docsItemVersion(item)!.version}`">
                                    {{ docsItemVersion(item)!.version }}
                                </span>
                                <Icon name="tabler:arrow-right" aria-hidden="true"
                                    class="shrink-0 size-4 opacity-0 -translate-x-1 transition-300 group-hover:opacity-60 group-hover:translate-x-0"/>
                            </span>
                            <span class="text-xs opacity-70 line-clamp-3">{{ item.description }}</span>
                        </NuxtLink>
                    </li>
                </ul>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="section ? pageSections : pageSections.slice(0, 1)"/>
    </div>
</template>
