<!-- @version 1.1.0 (AppPopups, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Live popups (bottom-left). Pointer or keyboard focus on them pauses every timer, so there is time to read.
    const hovered = ref(false);
    const focused = ref(false);
    watch(() => hovered.value || focused.value, (hold) => hold ? pausePopups() : resumePopups());

    // focus leaving the whole stack (not moving between its buttons)
    function onFocusOut(event: FocusEvent) {
        if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) focused.value = false;
    }
</script>

<template>
    <section :aria-label="$t('popups.region')"
        class="group/popups fixed bottom-4 left-4 z-10000 flex flex-col items-start max-w-[min(36rem,calc(100vw-2rem))] pointer-events-none"
        @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="onFocusOut">

        <!-- polite live region: new popups are read out; each item collapses its height when it leaves -->
        <TransitionGroup tag="div" name="popup" aria-live="polite" class="flex flex-col items-start max-w-full">
            <div v-for="popup in popups" :key="popup.id" class="popup-item grid max-w-full">
                <div class="min-h-0 overflow-hidden p-1">
                    <AppPopupsItem :popup="popup" dismissible @dismiss="dismissPopup(popup.id)"/>
                </div>
            </div>
        </TransitionGroup>

        <Transition name="popup">
            <div v-if="popups.length > 1" class="popup-item grid">
                <div class="min-h-0 overflow-hidden p-1">
                    <ButtonsButton slim outline color="neutral" class="pointer-events-auto text-xs! backdrop-blur-lg" @click="clearPopups">
                        Zatvori sve ({{ popups.length }})
                    </ButtonsButton>
                </div>
            </div>
        </Transition>
    </section>
</template>

<style scoped>
    /* enter / leave: the row grows / collapses (grid 0fr ↔ 1fr), so the others slide instead of jumping */
    .popup-item {
        grid-template-rows: 1fr;
    }
    .popup-enter-active, .popup-leave-active {
        transition: grid-template-rows 0.3s ease, opacity 0.3s ease, transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .popup-enter-from, .popup-leave-to {
        grid-template-rows: 0fr;
        opacity: 0;
        transform: translateX(-1rem);
    }

    @media (prefers-reduced-motion: reduce) {
        .popup-enter-active, .popup-leave-active { transition: opacity 0.2s ease; }
        .popup-enter-from, .popup-leave-to { transform: none; grid-template-rows: 1fr; }
    }
</style>
