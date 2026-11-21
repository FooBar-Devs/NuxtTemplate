<script lang="ts" setup>
    defineProps<{
        title: string;
    }>();
</script>

<template>
    <article class="flex flex-col gap-4 text-sm">

        <header id="overview" class="flex flex-col gap-2">
            <TextMark color="primary" hasOutline> 
                <span class="normal-case">&lt;{{ title }}&gt;</span> 
            </TextMark>
            <p class="text-justify">
                <slot name="header"/>
            </p>
        </header>

        <slot/>
    </article>
</template>