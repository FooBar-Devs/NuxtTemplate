<!-- @version 1.1.0 (AppVersionHistoryDialog, see utils/componentVersions.ts) -->
<script lang="ts">
    // icon and colour per change type (module-level: built once)
    const CHANGE_STYLE: Record<VersionChange['type'], { icon: string; color: string }> = {
        new:         { icon: 'tabler:circle-plus',       color: 'text-UI-confirm-dark dark:text-UI-confirm-light' },
        fix:         { icon: 'tabler:bug',       color: 'text-UI-error-dark dark:text-UI-error-light' },
        improvement: { icon: 'tabler:circle-arrow-up',  color: 'text-UI-primary-light dark:text-UI-primary-dark' },
    };
</script>

<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';
    import { versionHistory, APP_VERSION, changeText, releaseDate } from '~/utils/versionHistory';

    const { visible, close } = useVersionHistory();

    const panelRef = useTemplateRef<HTMLElement>('panel');
    const closeRef = useTemplateRef<ComponentPublicInstance>('closeButton');

    // releases with the changes shown in this build (dev-only lines in development); empty releases are dropped
    const entries = computed(() => versionHistory
        .map((entry) => ({ ...entry, changes: entry.changes.filter((change) => !change.dev || import.meta.dev) }))
        .filter((entry) => entry.changes.length));

    // focus in / back, Escape and the Tab trap (focus starts on the close button)
    useDialog(panelRef, visible, close, { initialFocus: () => closeRef.value?.$el as HTMLElement | undefined });
</script>

<template>
    <Transition name="blur-fade">
        <!-- backdrop: a click on it (not on the panel) closes -->
        <div v-if="visible" class="fixed inset-0 z-1000 flex-center p-4 backdrop-blur-sm bg-UI-bg-dark/30 dark:bg-UI-bg-dark/50"
            @click.self="close">

            <div ref="panel" role="dialog" aria-modal="true" aria-labelledby="version-history-title" class="w-full max-w-md">
                <ContainersBlock no-padding class="w-full max-h-[80vh] bg-UI-bg-light/75 dark:bg-UI-bg-dark/75">
                    <div class="flex-col-full gap-0">

                        <!-- HEADER -->
                        <div class="flex items-center justify-between shrink-0 gap-3 px-6 pt-5 pb-4">
                            <h2 id="version-history-title" class="flex items-center gap-2 font-bold">
                                <Icon name="tabler:history" aria-hidden="true"
                                    class="text-2xl text-UI-primary-light dark:text-UI-primary-dark"/>
                                {{ $t('versionHistory.title') }}
                            </h2>
                            <ButtonsButton ref="closeButton" slim icon color="neutral" :aria-label="$t('actions.version.close')" @click="close">
                                <Icon name="tabler:x" class="text-lg"/>
                            </ButtonsButton>
                        </div>

                        <!-- RELEASES -->
                        <div class="flex flex-col min-h-0 overflow-y-auto px-6 pb-4 border-t border-UI-bg-dark/15 dark:border-UI-bg-light/15">
                            <section v-for="entry in entries" :key="entry.version" :aria-labelledby="`version-${entry.version}`"
                                class="flex flex-col gap-2 py-4 not-last:border-b border-UI-bg-dark/15 dark:border-UI-bg-light/15">

                                <div class="flex items-center gap-2">
                                    <h3 :id="`version-${entry.version}`" class="font-bold text-sm">v{{ entry.version }}</h3>
                                    <TextMark v-if="entry.version === APP_VERSION" color="primary">{{ $t('common.current') }}</TextMark>
                                    <span v-if="entry.commits?.length" class="ml-auto flex items-center gap-0.5 text-xs opacity-50 tabular-nums cursor-default"
                                        v-tip="entry.commits.join(', ')">
                                        <Icon name="tabler:git-commit" aria-hidden="true" class="text-sm"/>
                                        {{ $t('versionHistory.commits', { count: entry.commits.length }) }}
                                    </span>
                                    <span class="text-xs opacity-50" :class="{ 'ml-auto': !entry.commits?.length }">{{ releaseDate(entry) }}</span>
                                </div>

                                <ul class="flex flex-col gap-1.5">
                                    <li v-for="change in entry.changes" :key="changeText(change)" class="flex items-start gap-2 text-sm"
                                        :class="{ 'rounded-md p-1 -mx-1 bg-UI-primary-light/10 dark:bg-UI-primary-dark/10': change.dev }">
                                        <span class="flex-col-center gap-1 shrink-0 mt-px">
                                            <Icon :name="CHANGE_STYLE[change.type].icon" class="text-base"
                                                :class="CHANGE_STYLE[change.type].color" :aria-label="$t(`versionHistory.types.${change.type}`)"/>
                                            <Icon v-if="change.dev" name="tabler:code" :aria-label="$t('versionHistory.devOnly')"
                                                class="text-base text-UI-primary-light dark:text-UI-primary-dark"/>
                                        </span>
                                        <span class="opacity-80">{{ changeText(change) }}</span>
                                    </li>
                                </ul>
                            </section>
                        </div>

                    </div>
                </ContainersBlock>
            </div>
        </div>
    </Transition>
</template>
