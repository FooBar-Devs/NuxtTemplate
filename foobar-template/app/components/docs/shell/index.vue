<script setup lang="ts">
    defineProps<{
        eyebrow?: string;
        title: string;
        summary?: string;
    }>();
</script>

<template>
    <div class="flex flex-col w-full min-h-dvh self-start items-center p-4 gap-4 text-TBD-text-dark dark:text-TBD-text-light">
        
        <DocsShellHeader/>

        <div class="w-full flex items-start gap-4 grow">
            
            <DocsShellAside/>
                
            <DocsShellMain :eyebrow="eyebrow" :title="title" :summary="summary">
                <slot/>
            </DocsShellMain>

        </div>

        <DocsShellFooter/>
        
    </div>
</template>
