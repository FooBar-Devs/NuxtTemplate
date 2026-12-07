<!-- @version-of AppReportBugDialog (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { renderBugReportEmail, type BugReportParams } from '~/utils/reportBug';

    // Preview of the bug report e-mail (the EmailJS template filled with the report), opened over the bug report form
    const props = defineProps({
        params:   { type: Object as PropType<BugReportParams | null>, default: null, required: false }, // null = closed
        canSend:  { type: Boolean, default: false, required: false }, // EmailJS is configured
        sending:  { type: Boolean, default: false, required: false }, // send in progress
    });

    const emit = defineEmits<{
        (e: 'back'): void;  // close the preview, back to the form
        (e: 'send'): void;
    }>();

    const open = computed(() => !!props.params);
    const panel = useTemplateRef<HTMLElement>('panel');
    useDialog(panel, open, () => { if (!props.sending) emit('back'); });

    const html = computed(() => props.params ? renderBugReportEmail(props.params) : '');

    // the e-mail is rendered in a sandboxed iframe (its inline styles do not leak in, nothing in it can run);
    // the frame grows to the e-mail's height, the dialog body scrolls
    const frameHeight = ref(400);
    function fitFrame(event: Event) {
        const doc = (event.target as HTMLIFrameElement).contentDocument;
        if (doc) frameHeight.value = doc.documentElement.scrollHeight;
    }
</script>

<template>
    <Transition name="blur-fade">
        <div v-if="params" class="fixed inset-0 z-3100 flex-center p-4 backdrop-blur-sm bg-UI-bg-dark/30 dark:bg-UI-bg-dark/50">

            <div ref="panel" role="dialog" aria-modal="true" aria-labelledby="report-bug-preview-title"
                aria-describedby="report-bug-preview-note" tabindex="-1" class="w-full max-w-2xl outline-none">
                <ContainersBlock no-padding class="w-full max-h-[85vh] bg-UI-bg-light/90 dark:bg-UI-bg-dark/90">
                <div class="flex flex-col">

                    <!-- HEADER -->
                    <div class="flex items-center gap-2 px-6 pt-5 pb-4">
                        <Icon name="tabler:mail" aria-hidden="true"
                            class="text-2xl text-UI-primary-light dark:text-UI-primary-dark"/>
                        <h2 id="report-bug-preview-title" class="font-bold">{{ $t('reportBug.preview.title') }}</h2>
                    </div>

                    <!-- E-MAIL -->
                    <div class="overflow-y-auto px-6 py-4 border-y border-UI-bg-dark/15 dark:border-UI-bg-light/15">
                        <iframe :srcdoc="html" sandbox="allow-same-origin" :title="$t('reportBug.preview.frame')"
                            class="w-full rounded-md bg-white" :style="{ height: `${frameHeight}px` }" @load="fitFrame"/>
                    </div>

                    <!-- ACTIONS -->
                    <div class="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                        <p id="report-bug-preview-note" class="text-xs opacity-60">
                            {{ canSend ? $t('reportBug.preview.canSend') : $t('reportBug.preview.previewOnly') }}
                        </p>
                        <div class="flex gap-3 ml-auto">
                            <ButtonsButton slim outline color="neutral" :disabled="sending" @click="emit('back')">{{ $t('common.back') }}</ButtonsButton>
                            <ButtonsButton slim :disabled="!canSend" :loading="sending" @click="emit('send')">{{ $t('reportBug.preview.send') }}</ButtonsButton>
                        </div>
                    </div>

                </div>
                </ContainersBlock>
            </div>
        </div>
    </Transition>
</template>
