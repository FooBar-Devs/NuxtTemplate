<script lang="ts" setup>
    withDefaults(defineProps<{
        title: string;
        // shows the title as a component tag (<Title>); turn off for non-component pages such as guidelines
        tag?: boolean;
    }>(), {
        tag: true,
    });

    // icon of the current page, taken from the docs navigation
    const route = useRoute();
    const icon = computed(() => findDocsItem(route.path)?.icon);
    // version of the documented component or guide (utils/componentVersions.ts), when the nav item names one
    const version = computed(() => docsItemVersion(findDocsItem(route.path)));
    const versionKind = computed(() => findDocsItem(route.path)?.guide ? 'Guide' : 'Component');
</script>

<template>
    <!-- a size container: page grids stack by the article width (@3xl/article:…), not the viewport -->
    <article class="@container/article flex flex-col flex-1 min-w-0 gap-4 text-sm">

        <header id="overview" class="flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-2">
                <TextMark color="primary" outline :uppercase="false">
                    <Icon v-if="icon" :name="icon" class="text-base"/>
                    <span class="text-xs">
                        <template v-if="tag">&lt;{{ title }}&gt;</template>
                        <template v-else>{{ title }}</template>
                    </span>
                </TextMark>
                <TextMark v-if="version" :uppercase="false" tabindex="0"
                    :aria-label="`${versionKind} version ${version.version}, since app ${version.since}`"
                    v-tip="`${versionKind} version · since app ${version.since}`">
                    <span class="text-xs font-mono tabular-nums">v{{ version.version }}</span>
                </TextMark>
            </div>
            <p class="text-justify">
                <slot name="header"/>
            </p>
        </header>

        <slot/>
    </article>
</template>
