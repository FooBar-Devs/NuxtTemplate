<script setup lang="ts">
    const props = defineProps({
        icon: { type: String, required: true },
        info: { type: String, required: true }
    });
</script>
<template>
    <div class="flex-center rounded-full bg-TBD-bg-dark/50 dark:bg-TBD-bg-light/10 shadow-dark p-1
        text-TBD-text-light dark:text-TBD-text-light/75 transition-300 relative cursor-pointer 
        hover:bg-TBD-secondary-light dark:hover:bg-TBD-secondary-dark"
        @mouseenter="setTooltip(info)" @mouseleave="setTooltip()">
        <Icon :name="icon"/>
        <slot/>
    </div>
</template>