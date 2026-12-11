<script setup lang="ts">
    defineProps<{
        eyebrow?: string;
        title: string;
        summary?: string;
    }>();
</script>

<template>
    <main class="flex flex-col flex-1 min-w-0 gap-4 **:[[id]]:scroll-mt-24">
        <!-- takes the space next to the navigation and may shrink below its content (min-w-0), so wide content
             scrolls inside its own box instead of widening the page -->

        <!-- PAGE TITLE -->
        <div class="flex flex-col gap-2">
            <p class="text-2xs font-semibold uppercase tracking-wider opacity-50">
                {{ eyebrow }}
            </p>

            <h1 class="text-2xl sm:text-3xl font-bold">
                {{ title }}
            </h1>

            <p v-if="summary" class="text-sm sm:text-base">
                {{ summary }}
            </p>
        </div>

        <slot/>

    </main>
</template>
