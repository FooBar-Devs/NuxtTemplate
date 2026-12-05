<script setup lang="ts">
    defineProps<{
        item: DocsNavItem;
    }>();

    const route = useRoute();
    const isActive = (path?: string) => path ? route.path === path : false;
</script>

<template>
    <div class="flex relative items-center gap-2 w-full rounded-md border p-2 transition-300"
        :class="isActive(item.path)
            ? 'border-UI-primary-light/75 bg-UI-primary-light/5 dark:border-UI-primary-dark/75 dark:bg-UI-primary-dark/5'
            : 'border-UI-bg-dark/10 bg-UI-bg-light/25 text-UI-text-dark hover:border-UI-text-dark/50 hover:bg-UI-bg-light/50 dark:border-UI-bg-light/10 dark:bg-UI-bg-dark/25 dark:text-UI-text-light dark:hover:border-UI-text-light/25 dark:hover:bg-UI-bg-dark/50'">

        <!-- COMPONENT ICON -->
        <Icon :name="item.icon" class="shrink-0 size-4.5 transition-300"
            :class="isActive(item.path) ? 'text-UI-primary-light dark:text-UI-primary-dark' : 'opacity-60'"/>

        <p class="text-sm" :class="isActive(item.path) ? 'font-semibold' : ''">{{ item.title }}</p>
    </div>
</template>