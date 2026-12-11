<script setup lang="ts">
    const route = useRoute();

    const pageInfo = computed(() => {
        const section = docsSections.find((section) =>
            section.items.some((item) => item.path === route.path)
        );

        const item = section?.items.find((item) => item.path === route.path);

        if (section && item) {
            return {
                eyebrow: section.title ? `Components / ${section.title}` : '',
                title: item.title,
                summary: item.description,
            };
        }

        // a section page (/components/section/<slug>)
        const ownSection = findDocsSectionByPath(route.path);
        if (ownSection) {
            return {
                eyebrow: 'Components / Sections',
                title: ownSection.title,
                summary: ownSection.description ?? '',
            };
        }

        return {
            eyebrow: 'Component Docs',
            title: 'Inputs Documentation',
            summary: 'A reference space for the shared input components, with API notes, live examples, and route-based docs pages similar to a real package documentation site.',
        };
    });
</script>

<template>
    <DocsShell
        :eyebrow="pageInfo.eyebrow"
        :title="pageInfo.title"
        :summary="pageInfo.summary">

        <NuxtPage
            :page-key="(r) => r.path"
            :transition="{ name: 'components-page', mode: 'out-in' }"/>
    </DocsShell>
</template>

<style scoped>
    .components-page-enter-active,
    .components-page-leave-active {
        transition: opacity 180ms ease, transform 180ms ease;
    }

    .components-page-enter-from,
    .components-page-leave-to {
        opacity: 0;
        transform: translateY(6px);
    }
</style>