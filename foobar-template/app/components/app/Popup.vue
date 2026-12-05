<script lang="ts">
    // icon and colours per popup type (module-level: built once)
    const POPUP_STYLE: Record<T_PopupTypes, { icon: string; accent: string; border: string; bar: string }> = {
        success: {
            icon: 'tabler:circle-check',
            accent: 'text-TBD-confirm-light dark:text-TBD-confirm-dark',
            border: 'border-TBD-confirm-light/60 dark:border-TBD-confirm-dark/60',
            bar: 'bg-TBD-confirm-light dark:bg-TBD-confirm-dark',
        },
        error: {
            icon: 'tabler:alert-circle',
            accent: 'text-TBD-error-light dark:text-TBD-error-dark',
            border: 'border-TBD-error-light/60 dark:border-TBD-error-dark/60',
            bar: 'bg-TBD-error-light dark:bg-TBD-error-dark',
        },
        warning: {
            icon: 'tabler:alert-triangle',
            accent: 'text-TBD-warning-light dark:text-TBD-warning-dark',
            border: 'border-TBD-warning-light/60 dark:border-TBD-warning-dark/60',
            bar: 'bg-TBD-warning-light dark:bg-TBD-warning-dark',
        },
        info: {
            icon: 'tabler:info-circle',
            accent: 'text-TBD-primary-light dark:text-TBD-primary-dark',
            border: 'border-TBD-primary-light/60 dark:border-TBD-primary-dark/60',
            bar: 'bg-TBD-primary-light dark:bg-TBD-primary-dark',
        },
    };
</script>

<script setup lang="ts">
    // One popup (toast). AppPopups renders the live ones; the debugger shows the history with it.
    const props = defineProps({
        popup:       { type: Object as PropType<Pick<PopupItem, 'type' | 'message'> & Partial<Pick<PopupItem, 'parts' | 'duration'>>>, required: true }, // a PopupItem, or just { type, message }
        dismissible: { type: Boolean, default: false, required: false }, // x button (emits dismiss) and the time-left bar
    });

    const emit = defineEmits<{
        (e: 'dismiss'): void;
    }>();

    const style = computed(() => POPUP_STYLE[props.popup.type] ?? POPUP_STYLE.info);
    const parts = computed(() => props.popup.parts ?? parsePopupMessage(props.popup.message));
</script>

<template>
    <!-- errors interrupt the screen reader (alert); the rest wait for a pause (status, inside AppPopups' polite live region) -->
    <div :role="popup.type === 'error' ? 'alert' : 'status'"
        class="relative flex items-center gap-2 w-fit max-w-full overflow-hidden pl-2 pr-1 py-1 rounded-md border shadow-md
            text-sm font-semibold backdrop-blur-sm pointer-events-auto
            bg-TBD-bg-light/90 dark:bg-TBD-bg-dark/90 text-TBD-text-dark dark:text-TBD-text-light"
        :class="[style.border, !dismissible && 'pr-2']">

        <Icon :name="style.icon" aria-hidden="true" class="shrink-0 text-xl" :class="style.accent"/>

        <!-- text only: [highlights] become spans, nothing is parsed as HTML -->
        <p class="py-0.5 wrap-break-word">
            <template v-for="(part, index) in parts" :key="index">
                <span v-if="part.highlight" class="font-bold" :class="style.accent">{{ part.text }}</span>
                <template v-else>{{ part.text }}</template>
            </template>
        </p>

        <button v-if="dismissible" type="button" :aria-label="$t('popups.dismiss')" v-tip="$t('common.close')"
            class="shrink-0 flex-center size-6 rounded cursor-pointer opacity-60 transition-300
                hover:opacity-100 hover:bg-TBD-bg-dark/10 dark:hover:bg-TBD-bg-light/10
                focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-TBD-primary-light dark:focus-visible:outline-TBD-primary-dark"
            @click="emit('dismiss')">
            <Icon name="tabler:x" aria-hidden="true" class="text-base"/>
        </button>

        <!-- time left; pauses with the timers (AppPopups' group hover / focus) -->
        <span v-if="dismissible && popup.duration" aria-hidden="true"
            class="popup-progress absolute left-0 bottom-0 h-0.5 w-full origin-left opacity-60
                group-hover/popups:[animation-play-state:paused] group-focus-within/popups:[animation-play-state:paused]"
            :class="style.bar" :style="{ animationDuration: `${popup.duration}ms` }"/>
    </div>
</template>

<style scoped>
    .popup-progress {
        animation: popup-progress linear forwards;
    }
    @keyframes popup-progress {
        from { transform: scaleX(1); }
        to   { transform: scaleX(0); }
    }
</style>
