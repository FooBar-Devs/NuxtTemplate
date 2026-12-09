<!-- @version 2.0.0 (AppPromptDialog, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    // Confirm / prompt / choice dialog for confirmDialog(), promptDialog() and choiceDialog() (usePrompt). Mounted once in app.vue.
    const request = activePrompt;
    const open = computed(() => !!request.value);
    const options = computed(() => request.value?.options);
    const isPrompt = computed(() => request.value?.kind === 'prompt');
    const choices = computed(() => request.value?.kind === 'choice' ? (options.value?.choices ?? []) : []);

    // colour of the icon, the [highlights] and the confirm button (literal classes, so Tailwind finds them)
    const ACCENT: Record<DialogColor, string> = {
        primary:   'text-UI-primary-light dark:text-UI-primary-dark',
        secondary: 'text-UI-secondary-light dark:text-UI-secondary-dark',
        confirm:   'text-UI-confirm-light dark:text-UI-confirm-dark',
        warning:   'text-UI-warning-light dark:text-UI-warning-dark',
        error:     'text-UI-error-light dark:text-UI-error-dark',
        neutral:   'text-UI-text-dark dark:text-UI-text-light',
    };
    const color = computed<DialogColor>(() => options.value?.color ?? 'primary');
    const accent = computed(() => ACCENT[color.value]);
    // error is destructive: alertdialog, and focus starts on cancel so a stray Enter deletes nothing
    const danger = computed(() => color.value === 'error');

    const icon = computed(() => options.value?.icon
        ?? (color.value === 'error' || color.value === 'warning' ? 'tabler:alert-triangle'
            : color.value === 'confirm' ? 'tabler:circle-check'
            : isPrompt.value ? 'tabler:pencil' : 'tabler:help-circle'));
    const parts = computed(() => parsePopupMessage(options.value?.message ?? ''));

    // #region INPUT & VALIDATION
        // the prompt's text, or the selected choice (preselected with defaultValue when it is one of the choices)
        const value = ref('');
        // extra checkboxes (options.checks) and "Ne pitaj ponovno" (options.remember)
        const checkValues = ref<boolean[]>([]);
        const rememberValue = ref(false);
        watch(request, (current) => {
            const initial = current?.options.defaultValue ?? '';
            value.value = current?.kind === 'choice' && !current.options.choices?.some((choice) => choice.value === initial) ? '' : initial;
            checkValues.value = current?.options.checks?.map((check) => !!check.value) ?? [];
            rememberValue.value = false;
        }, { immediate: true });
        const checks = computed(() => options.value?.checks ?? []);

        // the error shows once the value was changed; confirm is disabled while invalid (Enter does not submit either)
        const showError = computed(() => value.value !== (options.value?.defaultValue ?? ''));

        const validation = computed(() => isPrompt.value ? (options.value?.validate?.(value.value) ?? true) : true);
        // a choice dialog can be confirmed once something is selected
        // ...and once every required checkbox is checked
        const canConfirm = computed(() => !error.value && (!choices.value.length || !!value.value)
            && checks.value.every((check, index) => !check.required || checkValues.value[index]));
        const error = computed(() => validation.value === true ? '' : validation.value);
    // #endregion

    // #region ANSWER & FOCUS
        // Enter / Potvrdi: the prompt's text, or the selected choice
        function confirm() {
            if (canConfirm.value) answerPrompt(true, value.value, { checks: checkValues.value, remember: rememberValue.value });
        }

        // Odustani, Escape or a click on the backdrop
        const cancel = () => answerPrompt(false);

        // a click outside cancels, unless closeOnBackdrop is false: then the dialog nudges to show it is still waiting
        const nudging = ref(false);
        const onBackdrop = () => {
            if (options.value?.closeOnBackdrop !== false) return cancel();
            nudging.value = false;
            requestAnimationFrame(() => nudging.value = true);
        };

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
            @click.self="onBackdrop">

            <div ref="panel" :key="request.id" tabindex="-1" :role="danger ? 'alertdialog' : 'dialog'" aria-modal="true"
                aria-labelledby="prompt-dialog-title" :aria-describedby="options.message ? 'prompt-dialog-message' : undefined"
                class="w-full max-w-sm outline-none" :class="{ 'prompt-dialog-nudge': nudging }" @animationend="nudging = false">
                <!-- limited to the screen: long messages or many choices scroll inside the block -->
                <ContainersBlock class="w-full max-h-[calc(100dvh-2rem)] bg-UI-bg-light/90 dark:bg-UI-bg-dark/90">
                    <div class="flex-col-full gap-4">

                        <!-- HEADER -->
                        <div class="flex items-center gap-2">
                            <Icon :name="icon" aria-hidden="true" class="shrink-0 text-2xl" :class="accent"/>
                            <h2 id="prompt-dialog-title" class="font-bold">{{ options.title }}</h2>
                        </div>

                        <!-- MESSAGE: text only, [highlights] become spans -->
                        <p v-if="options.message" id="prompt-dialog-message" class="text-sm opacity-80 wrap-break-word">
                            <template v-for="(part, index) in parts" :key="index">
                                <span v-if="part.highlight" class="font-bold" :class="accent">{{ part.text }}</span>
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

                            <!-- EXTRA CHECKBOXES: required ones gate Potvrdi; "Ne pitaj ponovno" comes last -->
                            <div v-if="checks.length || options.remember" class="flex flex-col gap-2">
                                <InputsCheckBox v-for="(check, index) in checks" :key="index" v-model="checkValues[index]" slim
                                    :name="`prompt-dialog-check-${index}`" :label="check.label" :description="check.description"
                                    :required="check.required"/>
                                <InputsCheckBox v-if="options.remember" v-model="rememberValue" slim name="prompt-dialog-remember"
                                    :label="options.rememberText ?? $t('dialog.dontAskAgain')"/>
                            </div>

                            <!-- ACTIONS -->
                            <div class="flex justify-between gap-3">
                                <ButtonsButton ref="cancelButton" slim outline color="neutral" @click="cancel">
                                    {{ options.cancelText ?? $t('common.cancel') }}
                                </ButtonsButton>
                                <ButtonsButton ref="confirmButton" slim type="submit" :color="color"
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

<style scoped>
    /* closeOnBackdrop: false — a short shake instead of closing */
    .prompt-dialog-nudge { animation: prompt-dialog-nudge 0.3s ease-out; }
    @keyframes prompt-dialog-nudge {
        0%, 100% { transform: translateX(0); }
        25%      { transform: translateX(-0.375rem); }
        75%      { transform: translateX(0.375rem); }
    }
    @media (prefers-reduced-motion: reduce) {
        .prompt-dialog-nudge { animation: none; }
    }
</style>
