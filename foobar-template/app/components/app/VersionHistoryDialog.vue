<!-- @version 1.2.0 (AppVersionHistoryDialog, see utils/componentVersions.ts) -->
<script lang="ts">
    // icon and colour per change type (module-level: built once). Accent tokens go light/dark like everywhere else: a
    // theme writes only the current mode's accents, so the other mode's variable is stale and would not follow the theme
    const CHANGE_STYLE: Record<VersionChange['type'], { icon: string; color: string }> = {
        new:         { icon: 'tabler:circle-plus',      color: 'text-UI-confirm-light dark:text-UI-confirm-dark' },
        fix:         { icon: 'tabler:bug',              color: 'text-UI-error-light dark:text-UI-error-dark' },
        improvement: { icon: 'tabler:circle-arrow-up',  color: 'text-UI-primary-light dark:text-UI-primary-dark' },
    };
</script>

<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';
    import { versionHistory, APP_VERSION, changeText, releaseDate, commitDate } from '~/utils/versionHistory';

    const { visible, close } = useVersionHistory();

    const panelRef = useTemplateRef<HTMLElement>('panel');
    const closeRef = useTemplateRef<ComponentPublicInstance>('closeButton');

    // releases with the changes shown in this build (dev-only lines in development); empty releases are dropped
    const entries = computed(() => versionHistory
        .map((entry) => ({ ...entry, changes: entry.changes.filter((change) => !change.dev || import.meta.dev) }))
        .filter((entry) => entry.changes.length));

    // releases whose commit list is open (the commit count opens / closes it)
    const openCommits = ref<string[]>([]);
    const commitsOpen = (version: string) => openCommits.value.includes(version);
    const toggleCommits = (version: string) => openCommits.value = commitsOpen(version)
        ? openCommits.value.filter((open) => open !== version)
        : [...openCommits.value, version];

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
                                    <!-- commit count: opens / closes the release's commit list -->
                                    <button v-if="entry.commits?.length" type="button"
                                        class="ml-auto flex items-center gap-0.5 px-1 -mx-1 rounded-sm text-xs tabular-nums cursor-pointer opacity-50 transition-300 outline-none
                                            hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                        :aria-expanded="commitsOpen(entry.version)" :aria-controls="`version-${entry.version}-commits`"
                                        v-tip="commitsOpen(entry.version) ? $t('versionHistory.hideCommits') : $t('versionHistory.showCommits')"
                                        @click="toggleCommits(entry.version)">
                                        <Icon name="tabler:git-commit" aria-hidden="true" class="text-sm"/>
                                        {{ $t('versionHistory.commits', { count: entry.commits.length }) }}
                                        <Icon name="tabler:chevron-down" aria-hidden="true" class="text-sm transition-300"
                                            :class="commitsOpen(entry.version) ? 'rotate-180' : ''"/>
                                    </button>
                                    <span class="text-xs opacity-50" :class="{ 'ml-auto': !entry.commits?.length }">{{ releaseDate(entry) }}</span>
                                </div>

                                <!-- COMMITS: each with its day, short hash and subject (oldest first, as in git) -->
                                <ol v-if="entry.commits?.length && commitsOpen(entry.version)" :id="`version-${entry.version}-commits`"
                                    class="flex flex-col gap-1 p-2 rounded-lg text-xs bg-UI-bg-dark/5 dark:bg-UI-bg-light/5">
                                    <li v-for="commit in entry.commits" :key="commit.hash" class="grid grid-cols-[auto_auto_1fr] items-baseline gap-x-2">
                                        <time :datetime="commit.date" class="opacity-60 tabular-nums whitespace-nowrap">{{ commitDate(commit) }}</time>
                                        <code class="font-mono opacity-60">{{ commit.hash }}</code>
                                        <!-- long subjects (squashed commits) stop at two lines; the tooltip has the whole text -->
                                        <span class="opacity-80 wrap-anywhere line-clamp-2" v-tip="commit.message.length > 90 ? commit.message : ''">{{ commit.message }}</span>
                                    </li>
                                </ol>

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
