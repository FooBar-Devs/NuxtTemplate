<!-- @version-of AppDebugger (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Debugger: one editor field per state property of a store
    import type { StoreGeneric } from 'pinia';

    const props = defineProps<{
        store: StoreGeneric;
    }>();

    const save = (key: string, value: unknown) => {
        props.store.$state[key] = value;
    };
</script>

<template>
    <div class="flex flex-col gap-2 p-2">
        <div class="text-sm font-semibold uppercase tracking-wide opacity-60">{{ store.$id }} editor</div>
        <AppDebuggerStoreField v-for="(value, key) in store.$state" :key="key"
            :name="`${store.$id}.${key}`" :label="String(key)" :value="value" @save="(next) => save(String(key), next)"/>
    </div>
</template>
