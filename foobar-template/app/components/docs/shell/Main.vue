<script setup lang="ts">
    defineProps<{
        eyebrow?: string;
        title: string;
        summary?: string;
    }>();
</script>

<template>

    <div class="flex justify-center w-full">
    
        <main class="flex flex-col gap-4 max-w-5xl [&_[id]]:scroll-mt-24">

            <div class="flex flex-col gap-2">
                <p class="text-2xs font-semibold uppercase tracking-wider opacity-50">
                    {{ eyebrow }}
                </p>
                
                <h1 class="text-3xl font-bold">
                    {{ title }}
                </h1>

                <p v-if="summary" class="text-base">
                    {{ summary }}
                </p>
            </div>

            <slot/>

        </main>
        
    </div>

</template>