<!-- @version 1.1.0 (AppPromptDialog, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    // Confirm / prompt / choice dialog for confirmDialog(), promptDialog() and choiceDialog() (usePrompt). Mounted once in app.vue.
    const request = activePrompt;
    const open = computed(() => !!request.value);
    const options = computed(() => request.value?.options);
    const isPrompt = computed(() => request.value?.kind === 'prompt');
    const danger = computed(() => !!options.value?.danger);
    const choices = computed(() => request.value?.kind === 'choice' ? (options.value?.choices ?? []) : []);

    const icon = computed(() => options.value?.icon
        ?? (danger.value ? 'tabler:alert-triangle' : isPrompt.value ? 'tabler:pencil' : 'tabler:help-circle'));
    const parts = computed(() => parsePopupMessage(options.value?.message ?? ''));

    // #region INPUT & VALIDATION
        // the prompt's text, or the selected choice (preselected with defaultValue when it is one of the choices)
        const value = ref('');
        watch(request, (current) => {
            const initial = current?.options.defaultValue ?? '';
            value.value = current?.kind === 'choice' && !current.options.choices?.some((choice) => choice.value === initial) ? '' : initial;
        }, { immediate: true });

        // the error shows once the value was changed; confirm is disabled while invalid (Enter does not submit either)
        const showError = computed(() => value.value !== (options.value?.defaultValue ?? ''));

        const validation = computed(() => isPrompt.value ? (options.value?.validate?.(value.value) ?? true) : true);
        // a choice dialog can be confirmed once something is selected
        const canConfirm = computed(() => !error.value && (!choices.value.length || !!value.value));
        const error = computed(() => validation.value === true ? '' : validation.value);
    // #endregion

    // #region ANSWER & FOCUS
        // Enter / Potvrdi: the prompt's text, or the selected choice
        function confirm() {
            if (canConfirm.value) answerPrompt(true, value.value);
        }

        // Odustani, Escape or a click on the backdrop
        const cancel = () => answerPrompt(false);

        // focus: the input of a prompt; in a choice dialog the preselected choice, or the dialog itself when nothing is
        // selected (Tab goes to the first option); Odustani for a destructive confirm (a stray Enter deletes nothing); else Potvrdi
        const panel = useTemplateRef<HTMLElement>('panel');
        const cancelButton = useTemplateRef<ComponentPublicInstance>('cancelButton');
        const confirmButton = useTemplateRef<ComponentPublicInstance>('confirmButton');
        useDialog(panel, open, cancel, {
            initialFocus: () => isPrompt.value
                ? panel.value?.querySelector<HTMLElement>('input')
                : choices.value.length
                    ? (panel.value?.querySelector<HTMLElement>('input[type="radio"]:checked') ?? panel.value)
                    : ((danger.value ? cancelButton : confirmButton).value?.$el as HTMLElement | undefined),
        });
    // #endregion
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click on it (not on the panel) cancels -->
        <div v-if="request && options" class="fixed inset-0 z-7500 flex-center p-4 backdrop-blur-sm bg-UI-bg-dark/30 dark:bg-UI-bg-dark/50"
            @click.self="cancel">

            <div ref="panel" :key="request.id" tabindex="-1" :role="danger ? 'alertdialog' : 'dialog'" aria-modal="true"
                aria-labelledby="prompt-dialog-title" :aria-describedby="options.message ? 'prompt-dialog-message' : undefined"
                class="w-full max-w-sm outline-none">
                <ContainersBlock class="w-full bg-UI-bg-light/90 dark:bg-UI-bg-dark/90">
                    <div class="flex-col-full gap-4">

                        <!-- HEADER -->
                        <div class="flex items-center gap-2">
                            <Icon :name="icon" aria-hidden="true" class="shrink-0 text-2xl"
                                :class="danger ? 'text-UI-error-light dark:text-UI-error-dark' : 'text-UI-primary-light dark:text-UI-primary-dark'"/>
                            <h2 id="prompt-dialog-title" class="font-bold">{{ options.title }}</h2>
                        </div>

                        <!-- MESSAGE: text only, [highlights] become spans -->
                        <p v-if="options.message" id="prompt-dialog-message" class="text-sm opacity-80 wrap-break-word">
                            <template v-for="(part, index) in parts" :key="index">
                                <span v-if="part.highlight" class="font-bold"
                                    :class="danger ? 'text-UI-error-light dark:text-UI-error-dark' : 'text-UI-primary-light dark:text-UI-primary-dark'">{{ part.text }}</span>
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
                                    class="text-xs text-UI-error-light dark:text-UI-error-dark">{{ error }}</p>
                            </div>

                            <!-- CHOICES: InputsRadioGroup as cards; a click (or the arrow keys) selects, Potvrdi / Enter confirms -->
                            <InputsRadioGroup v-if="choices.length" slim cards name="prompt-dialog-choice" :aria-label="options.title"
                                :options="choices" :model-value="value || null" @update:model-value="(choice) => value = String(choice ?? '')"/>

                            <!-- ACTIONS -->
                            <div class="flex justify-between gap-3">
                                <ButtonsButton ref="cancelButton" slim outline color="neutral" @click="cancel">
                                    {{ options.cancelText ?? $t('common.cancel') }}
                                </ButtonsButton>
                                <ButtonsButton ref="confirmButton" slim type="submit" :color="danger ? 'error' : 'primary'"
                                    :disabled="!canConfirm">
                                    {{ options.confirmText ?? $t('common.confirm') }}
                                </ButtonsButton>
                            </div>
                        </form>

                    </div>
                </ContainersBlock>
            </div>
        </div>
    </Transition>
</template>
