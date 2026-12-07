<!-- @version-of AppDebugger (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Debugger: editor for one store property, chosen by the value's type. Every edit is emitted as save;
    // the field shows the live value (no local copy, no deep watchers).
    import VueJsonPretty from 'vue-json-pretty';

    const props = defineProps<{
        name: string;       // unique per store and key (<store>.<key>): input ids and labels
        label: string;
        value: unknown;
    }>();

    const emit = defineEmits<{
        save: [value: unknown];
    }>();

    const globalStore = useGlobalStore();

    const kind = computed(() => {
        if (props.value === null) return 'null';
        if (Array.isArray(props.value)) return 'object';
        return typeof props.value;   // string, number, boolean, object, undefined, function, ...
    });

    // numbers: an empty or unfinished field (NaN, null) is not saved
    const saveNumber = (value: number | null) => {
        if (typeof value === 'number' && Number.isFinite(value)) emit('save', value);
    };

    // null: typed as JSON (42, "text", true, {...}), applied with Enter or the button; the type can change on purpose
    const draft = ref('');
    const draftError = ref('');
    function applyDraft() {
        const raw = draft.value.trim();
        if (!raw) return;
        try {
            emit('save', JSON.parse(raw));
            draft.value = '';
            draftError.value = '';
        } catch {
            draftError.value = 'Not valid JSON (text needs "quotes").';
        }
    }
</script>

<template>
    <div class="p-2 rounded text-xs bg-UI-bg-dark/10 dark:bg-UI-bg-light/5">

        <template v-if="kind === 'object'">
            <InputsHelpersLabel :label="label"/>
            <VueJsonPretty editable show-icon :data="(value as any)" :deep="globalStore.depth" @update:data="emit('save', $event)"/>
        </template>

        <InputsTextArea v-else-if="kind === 'string'" :name="name" :label="label" slim :height="64" :maxlength="-1"
            :model-value="(value as string)" @update:model-value="emit('save', $event)"/>

        <InputsNumber v-else-if="kind === 'number'" :name="name" :label="label" slim
            :model-value="(value as number)" @update:model-value="saveNumber"/>

        <InputsCheckBox v-else-if="kind === 'boolean'" :name="name" :label="label" slim
            :model-value="(value as boolean)" @update:model-value="emit('save', $event)"/>

        <div v-else-if="kind === 'null'" class="flex flex-col gap-1">
            <div class="flex items-end gap-2">
                <InputsText v-model="draft" :name="name" :label="`${label} (null)`" slim :maxlength="-1" class="grow"
                    placeholder="null: type a JSON value" @keydown.enter="applyDraft"/>
                <ButtonsButton slim outline :disabled="!draft.trim()" @click="applyDraft">Set</ButtonsButton>
            </div>
            <p v-if="draftError" class="text-UI-error-light dark:text-UI-error-dark">{{ draftError }}</p>
        </div>

        <!-- undefined, function, symbol, bigint: shown only -->
        <p v-else><b>{{ label }}</b>: <code>{{ String(value) }}</code> <span class="opacity-60">({{ kind }}, read only)</span></p>
    </div>
</template>
