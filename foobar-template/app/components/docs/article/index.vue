<script lang="ts" setup>
    defineProps<{
        title: string;
    }>();

    // icon of the current page, taken from the docs navigation
    const route = useRoute();
    const icon = computed(() => findDocsItem(route.path)?.icon);
</script>

<template>
    <article class="flex flex-col gap-4 text-sm">

        <header id="overview" class="flex flex-col gap-2">
            <TextMark color="primary" hasOutline> 
                <Icon v-if="icon" :name="icon" class="text-base"/>
                <span class="normal-case text-xs">&lt;{{ title }}&gt;</span> 
            </TextMark>
            <p class="text-justify">
                <slot name="header"/>
            </p>
        </header>

        <slot/>
    </article>
</template>