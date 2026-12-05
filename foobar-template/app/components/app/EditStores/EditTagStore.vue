<script setup>
	const props = defineProps({
		store: {
			type: Object,
			required: true,
		},
		storeLabel: {
			type: String,
			required: true,
		},
	});

	const handleSave = (key, value) => {
		props.store[key] = value;
	};
</script>

<template>
	<div class="space-y-2 p-2">
		<div class="text-sm font-semibold text-TBD-text-dark/60 dark:text-TBD-text-light/60 uppercase tracking-wide">{{ storeLabel }} Editor</div>
		<AppEditStoresEditStoreField v-for="(value, key) in props.store.$state" :key="key" :label="key" 
			:value="value" :on-save="(val) => handleSave(key, val)"/>
	</div>
</template>
