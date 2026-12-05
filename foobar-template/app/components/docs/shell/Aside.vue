<script setup lang="ts">

</script>

<template>
    <DocsPanel id="docs-navigation" sticky icon="tabler:books" eyebrow="Documentation"
        title="UI Components" tone="primary" body-class="p-0"
        class="min-w-64 w-64 top-23! max-h-[calc(100dvh-108px)]">

        <TextLine slim/>

        <div class="grow p-2 max-h-[calc(100dvh-164px)] overflow-y-auto scrollbar-size-1.5">
            
            <div v-for="section in docsSections" :key="section.title" class="mb-2 last:mb-0">
                
                <p class="px-1 pb-2 text-xs tracking-ultrawide uppercase font-bold opacity-60">
                    {{ section.title }}
                </p>

                <div class="flex flex-col gap-1">
                    <template v-for="item in section.items" :key="item.title">
                        <NuxtLink v-if="item.path" :to="item.path">
                            <DocsCard :item="item"/>
                        </NuxtLink>

                        <DocsCard v-else :item="item"/>
                    </template>
                </div>
            </div>
        </div>
    </DocsPanel>
</template>