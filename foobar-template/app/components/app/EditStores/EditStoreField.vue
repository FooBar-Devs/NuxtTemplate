<script setup>
	const globalStore = useGlobalStore();
	const props = defineProps({
		label: {
			type: String,
			required: true,
		},
		value: {
			type: [String, Number, Boolean, Object, Array, null],
			required: true,
		},
		onSave: {
			type: Function,
			required: true,
		},
	});

	const editingValue = ref(props.value);

	const updateValue = () => {
		try {
			let parsedValue = editingValue.value;

			if (typeof props.value === "number") {
				parsedValue = Number(editingValue.value);
			} else if (typeof props.value === "boolean") {
				parsedValue = editingValue.value;
			} else if (typeof props.value === "object") {
				parsedValue = editingValue.value;
			}

			props.onSave(parsedValue);
		} catch (error) {
			console.error("Error updating value:", error.message);
		}
	};

	watch(() => props.value, (newValue) => {
		editingValue.value = newValue;
	});

	watch(editingValue, () => {
		updateValue();
	}, { deep: true });
</script>

<template>
    <div class="p-2 bg-TBD-bg-dark/10 dark:bg-TBD-bg-light/5 rounded text-xs">

		<InputsHelpersLabel v-if="typeof value === 'object'" :label="label"/>
		<VueJsonPretty v-if="typeof value === 'object' && value !== null" editable 
			showIcon :deep="globalStore.depth" v-model:data="editingValue"/> 

		<InputsText v-else-if="typeof value === 'object' && value === null"
			:label="label + ' (null)'" slim v-model="editingValue" name="editingValue" placeholder="null"/>

		<InputsTextArea v-else-if="typeof value === 'string'" :height="64"
			:label="label" slim  v-model="editingValue" name="editingValue"/>

		<InputsNumber v-else-if="typeof value === 'number'" 
			:label="label" slim v-model="editingValue" name="editingValue"/>

		<InputsCheckBox v-else-if="typeof value === 'boolean'"
			:label="label" slim v-model="editingValue" name="editingValue"/>
    </div>
</template>
