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
</script>

<template>
    <article class="flex flex-col gap-4 text-sm">

        <header id="overview" class="flex flex-col gap-2">
            <TextMark color="primary" outline :uppercase="false">
                <Icon v-if="icon" :name="icon" class="text-base"/>
                <span class="text-xs">
                    <template v-if="tag">&lt;{{ title }}&gt;</template>
                    <template v-else>{{ title }}</template>
                </span>
            </TextMark>
            <p class="text-justify">
                <slot name="header"/>
            </p>
        </header>

        <slot/>
    </article>
</template>
