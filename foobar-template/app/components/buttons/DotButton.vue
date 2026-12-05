<script setup lang="ts">
    const props = defineProps({
        icon: { type: String, required: true },
        info: { type: String, required: true }
    });
</script>
<template>
    <div class="flex-center rounded-full bg-UI-bg-dark/50 dark:bg-UI-bg-light/10 shadow-dark p-1
        text-UI-text-light dark:text-UI-text-light/75 transition-300 relative cursor-pointer 
        hover:bg-UI-secondary-light dark:hover:bg-UI-secondary-dark"
        @mouseenter="setTooltip(info)" @mouseleave="setTooltip()">
        <Icon :name="icon"/>
        <slot/>
    </div>
</template>