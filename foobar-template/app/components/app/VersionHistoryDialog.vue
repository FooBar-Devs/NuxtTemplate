<script lang="ts">
    // icon and colour per change type (module-level: built once)
    const CHANGE_STYLE: Record<VersionChange['type'], { icon: string; color: string; label: string }> = {
        new:         { icon: 'tabler:circle-plus',       color: 'text-TBD-confirm-dark dark:text-TBD-confirm-light', label: 'Novo' },
        fix:         { icon: 'tabler:bug',       color: 'text-TBD-error-dark dark:text-TBD-error-light',     label: 'Ispravak' },
        improvement: { icon: 'tabler:circle-arrow-up',  color: 'text-TBD-primary-light dark:text-TBD-primary-dark', label: 'Poboljšanje' },
    };
</script>

<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';
    import { versionHistory, APP_VERSION } from '~/utils/versionHistory';

    const globalStore = useGlobalStore();
    const { visible, close } = useVersionHistory();

    const panelRef = useTemplateRef<HTMLElement>('panel');
    const closeRef = useTemplateRef<ComponentPublicInstance>('closeButton');

    // releases with the changes this user may see (admin-only lines need globalStore.isAdmin); empty releases are dropped
    const entries = computed(() => versionHistory
        .map((entry) => ({ ...entry, changes: entry.changes.filter((change) => !change.admin || globalStore.isAdmin) }))
        .filter((entry) => entry.changes.length));

    // focus in / back, Escape and the Tab trap (focus starts on the close button)
    useDialog(panelRef, visible, close, { initialFocus: () => closeRef.value?.$el as HTMLElement | undefined });
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click on it (not on the panel) closes -->
        <div v-if="visible" class="fixed inset-0 z-3000 flex-center p-4 backdrop-blur-sm bg-TBD-bg-dark/30 dark:bg-TBD-bg-dark/50"
            @click.self="close">

            <div ref="panel" role="dialog" aria-modal="true" aria-labelledby="version-history-title" class="w-full max-w-md">
                <ContainersBlock class="flex-col w-full gap-0! p-0! max-h-[80vh] bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75">

                    <!-- HEADER -->
                    <div class="flex items-center justify-between gap-3 px-6 pt-5 pb-4">
                        <h2 id="version-history-title" class="flex items-center gap-2 font-bold">
                            <Icon name="tabler:history" aria-hidden="true"
                                class="text-2xl text-TBD-primary-light dark:text-TBD-primary-dark"/>
                            Pregled verzija
                        </h2>
                        <ButtonsButton ref="closeButton" slim icon color="neutral" aria-label="Zatvori pregled verzija" @click="close">
                            <Icon name="tabler:x" class="text-lg"/>
                        </ButtonsButton>
                    </div>

                    <!-- RELEASES -->
                    <div class="flex flex-col overflow-y-auto px-6 pb-4 border-t border-TBD-bg-dark/15 dark:border-TBD-bg-light/15">
                        <section v-for="entry in entries" :key="entry.version" :aria-labelledby="`version-${entry.version}`"
                            class="flex flex-col gap-2 py-4 not-last:border-b border-TBD-bg-dark/15 dark:border-TBD-bg-light/15">

                            <div class="flex items-center gap-2">
                                <h3 :id="`version-${entry.version}`" class="font-bold text-sm">v{{ entry.version }}</h3>
                                <TextMark v-if="entry.version === APP_VERSION" color="primary">trenutna</TextMark>
                                <span class="ml-auto text-xs opacity-50">{{ entry.date }}</span>
                            </div>

                            <ul class="flex flex-col gap-1.5">
                                <li v-for="change in entry.changes" :key="change.text" class="flex items-start gap-2 text-sm"
                                    :class="{ 'rounded-md p-1 -mx-1 bg-TBD-primary-light/10 dark:bg-TBD-primary-dark/10': change.admin }">
                                    <span class="flex-col-center gap-1 shrink-0 mt-px">
                                        <Icon :name="CHANGE_STYLE[change.type].icon" class="text-base"
                                            :class="CHANGE_STYLE[change.type].color" :aria-label="CHANGE_STYLE[change.type].label"/>
                                        <Icon v-if="change.admin" name="tabler:user-shield" aria-label="Samo za administratore"
                                            class="text-base text-TBD-primary-light dark:text-TBD-primary-dark"/>
                                    </span>
                                    <span class="opacity-80">{{ change.text }}</span>
                                </li>
                            </ul>
                        </section>
                    </div>

                </ContainersBlock>
            </div>
        </div>
    </Transition>
</template>
