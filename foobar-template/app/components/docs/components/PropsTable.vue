<script setup lang="ts">

    interface DocsPropRow {
        property: string;
        description: string;
        type: Array<string> | string;
        default: any;
        required: boolean;
    }

    withDefaults(defineProps<{
        rows: DocsPropRow[];
        title?: string; // panel title
    }>(), { title: 'Props' });

</script>

<template>
    <DocsPanel eyebrow="api reference" :title="title" bodyClass="p-0">
        
        <div class="flex bg-UI-bg-light dark:bg-UI-bg-dark px-3 py-1.5 
            text-xs tracking-ultrawide uppercase font-bold text-UI-text-dark dark:text-UI-text-light
            border-b border-UI-bg-dark/10 dark:border-UI-bg-light/10 transition-300">
            
            <div class="min-w-1/5 max-w-1/5">Property</div>
            <div class="grow">Description</div>
            <div class="min-w-1/5 max-w-1/5">Type</div>
            <div class="min-w-1/5 max-w-1/5">Default</div>
            <div class="min-w-18 max-w-18">Required</div>

        </div>

        <div class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10
            bg-UI-bg-light/25 dark:bg-UI-bg-dark/25">

            <div v-for="row in rows" :key="row.property"
                class="flex gap-2 items-center p-2 text-xs
                    bg-UI-bg-light/5 dark:bg-UI-bg-dark/5
                    even:bg-UI-bg-dark/5 even:dark:bg-UI-bg-light/5 transition-300">
                
                <div class="min-w-1/5 max-w-1/5 font-semibold text-UI-primary-light dark:text-UI-primary-dark 
                    transition-300 overflow-x-auto scrollbar-size-1.25">
                    {{ row.property }}
                </div>

                <div class="grow">
                    {{ row.description }}
                </div>

                <div class="min-w-1/5 max-w-1/5 flex items-center h-full pb-0.5 text-UI-secondary-light dark:text-UI-secondary-dark 
                    overflow-x-auto overflow-y-hidden scrollbar-size-1.25 transition-300">
                    
                    <TextMark v-if="typeof row.type === 'string'" color="neutral" :uppercase="false" class="ml-1">
                        {{ row.type }}
                    </TextMark>
                    <TextMark v-else v-for="type in row.type" :key="type" color="neutral" :uppercase="false" class="ml-1">
                        {{ type }}
                    </TextMark>

                </div>

                <div class="h-full min-w-1/5 max-w-1/5">
                    
                    <span v-if="row.default === ''" class="italic opacity-50">
                        (empty string)
                    </span>
                    
                    <span v-else-if="row.default === null" class="italic text-UI-error-light dark:text-UI-error-dark transition-300">
                        (null)
                    </span>
                    
                    <span v-else-if="row.default === undefined" class="italic text-UI-error-light dark:text-UI-error-dark transition-300">
                        (undefined)
                    </span>
                    
                    <span v-else>
                        
                        <span v-if="row.type === 'string'" class="text-UI-warning-light dark:text-UI-warning-dark transition-300">
                            "{{ row.default }}"
                        </span>
                        
                        <span v-else-if="row.type === 'boolean'">
                            <span v-if="row.default" class="text-UI-confirm-light dark:text-UI-confirm-dark transition-300">true</span>
                            <span v-else class="text-UI-error-light dark:text-UI-error-dark transition-300">false</span>
                        </span>
                        
                        <span v-else-if="row.type === 'number'" class="text-UI-secondary-light dark:text-UI-secondary-dark transition-300">
                            {{ row.default }}
                        </span>
                        
                        <span v-else class="text-UI-text-dark dark:text-UI-text-light transition-300">
                            {{ row.default }}
                        </span>
                    </span>

                </div>

                <div class="min-w-18 max-w-18">
                    <TextMark :color="row.required ? 'error' : 'confirm'" class="ml-1">
                        {{ row.required ? 'Yes' : 'No' }}
                    </TextMark>
                </div>

            </div>

        </div>

    </DocsPanel>
</template>