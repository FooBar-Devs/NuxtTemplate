<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    // Confirm / prompt dialog for confirmDialog() and promptDialog() (usePrompt). Mounted once in app.vue.
    const request = activePrompt;
    const open = computed(() => !!request.value);
    const options = computed(() => request.value?.options);
    const isPrompt = computed(() => request.value?.kind === 'prompt');
    const danger = computed(() => !!options.value?.danger);

    const icon = computed(() => options.value?.icon
        ?? (danger.value ? 'tabler:alert-triangle' : isPrompt.value ? 'tabler:pencil' : 'tabler:help-circle'));
    const parts = computed(() => parsePopupMessage(options.value?.message ?? ''));

    // #region INPUT & VALIDATION

        const value = ref('');
        watch(request, (current) => { value.value = current?.options.defaultValue ?? ''; }, { immediate: true });

        // the error shows once the value was changed; confirm is disabled while invalid (Enter does not submit either)
        const showError = computed(() => value.value !== (options.value?.defaultValue ?? ''));

        const validation = computed(() => isPrompt.value ? (options.value?.validate?.(value.value) ?? true) : true);
        const error = computed(() => validation.value === true ? '' : validation.value);

    // #endregion

    // #region ANSWER & FOCUS

        function confirm() {
            if (!error.value) answerPrompt(true, value.value);
        }

        const cancel = () => answerPrompt(false);

        // focus: the input of a prompt, Odustani for a destructive confirm (a stray Enter deletes nothing), else Potvrdi
        const panel = useTemplateRef<HTMLElement>('panel');
        const cancelButton = useTemplateRef<ComponentPublicInstance>('cancelButton');
        const confirmButton = useTemplateRef<ComponentPublicInstance>('confirmButton');
        useDialog(panel, open, cancel, {
            initialFocus: () => isPrompt.value
                ? panel.value?.querySelector<HTMLElement>('input')
                : ((danger.value ? cancelButton : confirmButton).value?.$el as HTMLElement | undefined),
        });

    // #endregion
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click on it (not on the panel) cancels -->
        <div v-if="request && options" class="fixed inset-0 z-7500 flex-center p-4 backdrop-blur-sm bg-TBD-bg-dark/30 dark:bg-TBD-bg-dark/50"
            @click.self="cancel">

            <div ref="panel" :key="request.id" :role="danger ? 'alertdialog' : 'dialog'" aria-modal="true"
                aria-labelledby="prompt-dialog-title" :aria-describedby="options.message ? 'prompt-dialog-message' : undefined"
                class="w-full max-w-sm">
                <ContainersBlock class="flex-col w-full gap-4! p-6! bg-TBD-bg-light/90 dark:bg-TBD-bg-dark/90">

                    <!-- HEADER -->
                    <div class="flex items-center gap-2">
                        <Icon :name="icon" aria-hidden="true" class="shrink-0 text-2xl"
                            :class="danger ? 'text-TBD-error-light dark:text-TBD-error-dark' : 'text-TBD-primary-light dark:text-TBD-primary-dark'"/>
                        <h2 id="prompt-dialog-title" class="font-bold">{{ options.title }}</h2>
                    </div>

                    <!-- MESSAGE: text only, [highlights] become spans -->
                    <p v-if="options.message" id="prompt-dialog-message" class="text-sm opacity-80 wrap-break-word">
                        <template v-for="(part, index) in parts" :key="index">
                            <span v-if="part.highlight" class="font-bold"
                                :class="danger ? 'text-TBD-error-light dark:text-TBD-error-dark' : 'text-TBD-primary-light dark:text-TBD-primary-dark'">{{ part.text }}</span>
                            <template v-else>{{ part.text }}</template>
                        </template>
                    </p>

                    <form class="flex flex-col gap-4" novalidate @submit.prevent="confirm">
                        <!-- INPUT (prompt) -->
                        <div v-if="isPrompt" class="flex flex-col gap-1">
                            <InputsText v-model="value" slim name="prompt-dialog-input" :label="options.label" :type="options.type"
                                :placeholder="options.placeholder" :maxlength="options.maxlength ?? 64"
                                :aria-invalid="showError && !!error" :aria-describedby="showError && error ? 'prompt-dialog-error' : undefined"/>
                            <p v-if="showError && error" id="prompt-dialog-error" role="alert"
                                class="text-xs text-TBD-error-light dark:text-TBD-error-dark">{{ error }}</p>
                        </div>

                        <!-- ACTIONS -->
                        <div class="flex justify-between gap-3">
                            <ButtonsButton ref="cancelButton" slim outline color="neutral" @click="cancel">
                                {{ options.cancelText ?? $t('common.cancel') }}
                            </ButtonsButton>
                            <ButtonsButton ref="confirmButton" slim type="submit" :color="danger ? 'error' : 'primary'"
                                :disabled="!!error">
                                {{ options.confirmText ?? $t('common.confirm') }}
                            </ButtonsButton>
                        </div>
                    </form>

                </ContainersBlock>
            </div>
        </div>
    </Transition>
</template>
