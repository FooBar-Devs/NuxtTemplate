<script setup lang="ts">

    interface DocsSlotRow {
        name: string;
        description: string;
    }

    defineProps<{
        rows: DocsSlotRow[];
    }>();

</script>

<template>
    <DocsPanel eyebrow="api reference" title="Slots" bodyClass="p-0">

        <div class="flex bg-UI-bg-light dark:bg-UI-bg-dark px-3 py-1.5
            text-xs tracking-ultrawide uppercase font-bold text-UI-text-dark dark:text-UI-text-light
            border-b border-UI-bg-dark/10 dark:border-UI-bg-light/10 transition-300">

            <div class="min-w-32">Slot</div>
            <div class="grow">Description</div>

        </div>

        <div class="divide-y divide-UI-bg-dark/10 dark:divide-UI-bg-light/10
            bg-UI-bg-light/25 dark:bg-UI-bg-dark/25">

            <div
                v-for="row in rows"
                :key="row.name"
                class="flex gap-2 items-center p-2 text-xs
                    bg-UI-bg-light/5 dark:bg-UI-bg-dark/5
                    even:bg-UI-bg-dark/5 even:dark:bg-UI-bg-light/5 transition-300">

                <div class="min-w-32 font-semibold text-UI-primary-light dark:text-UI-primary-dark transition-300">
                    {{ row.name }}
                </div>

                <div class="grow">
                    {{ row.description }}
                </div>

            </div>

        </div>

    </DocsPanel>
</template>