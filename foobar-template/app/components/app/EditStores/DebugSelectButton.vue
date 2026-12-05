<script setup>
    const props = defineProps({
        name: {
            type: String,
            required: true,
        },
    });

    const globalStore = useGlobalStore();

    const isSelected = computed(() => globalStore.storeSelected === props.name);

    const selectStore = async () => {
        globalStore.storeSelected = props.name;
        const rememberDepth = globalStore.depth;
        globalStore.depth = -1;
        await nextTick();    
        globalStore.depth = rememberDepth;
    };
</script>

<template>
    <button  @click="selectStore" class="px-4 py-1 whitespace-nowrap cursor-pointer hover:underline transition-300"
        :class="isSelected ? 'bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark shadow-md hover:shadow-lg' : 'bg-TBD-bg-light/50 dark:bg-TBD-bg-dark/50 hover:bg-TBD-bg-light/75 dark:hover:bg-TBD-bg-dark/75 text-TBD-text-dark dark:text-TBD-text-light hover:shadow-sm'">
        {{ name }}
    </button>
</template>
