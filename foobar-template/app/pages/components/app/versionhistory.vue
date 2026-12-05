<script setup lang="ts">
    import { versionHistory, APP_VERSION } from '~/utils/versionHistory';

    const history = useVersionHistory();
    const latest = versionHistory[0]!;

    // #region API TABLES

        const documentedComposable = [
            { method: 'useVersionHistory', description: 'Shared open state of the dialog (AppVersionHistoryDialog in app.vue).', parameters: [], returns: '{ visible, open, close, toggle }' },
        ];

        const documentedEntry = [
            { property: 'version', description: 'Semantic version; 0.x until the first stable release.', type: 'string', default: '', required: true },
            { property: 'date', description: 'Month as shown, in Croatian (e.g. Prosinac 2026).', type: 'string', default: '', required: true },
            { property: 'changes', description: 'The release notes.', type: 'VersionChange[]', default: '', required: true },
        ];

        const documentedChange = [
            { property: 'type', description: "'new' (Novo), 'improvement' (Poboljšanje) or 'fix' (Ispravak): icon and colour.", type: "'new' | 'improvement' | 'fix'", default: '', required: true },
            { property: 'text', description: 'One line in Croatian, written for users.', type: 'string', default: '', required: true },
            { property: 'dev', description: 'Shown only in development builds (marked with a code icon).', type: 'boolean', default: false, required: false },
        ];

        const documentedExports = [
            { property: 'versionHistory', description: 'All releases, newest first (utils/versionHistory.ts).', type: 'VersionEntry[]', default: '', required: false },
            { property: 'APP_VERSION', description: 'The current version: the newest entry. Shown in the quick actions and sent with bug reports.', type: 'string', default: `'${APP_VERSION}'`, required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'releasing', title: 'Releasing a Version' },
        { id: 'writing', title: 'Writing Notes' },
        { id: 'latest', title: 'Latest Release' },
        { id: 'composable', title: 'useVersionHistory' },
        { id: 'types', title: 'Types' },
        { id: 'exports', title: 'Exports' },
    ];

    const code = {
        release: `// utils/versionHistory.ts: add the new release at the top
export const versionHistory: VersionEntry[] = [
    {
        version: '0.12.0',
        date: 'Siječanj 2027',
        changes: [
            { type: 'new',         text: 'Višejezičnost: hrvatski i engleski' },
            { type: 'improvement', text: 'Brže učitavanje tema' },
            { type: 'fix',         text: 'Tamna tema koristi boju Pozadina' },
            { type: 'fix',         text: 'Interni zapisnik grešaka', dev: true },   // development builds only
        ],
    },
    // ...older releases
];
// APP_VERSION is now '0.12.0' everywhere`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Version History">
            <template #header>
                The <b>version pill</b> under the quick actions shows the current version; clicking it opens
                <b>AppVersionHistoryDialog</b> with the release notes. The notes are one typed list in
                <b>utils/versionHistory.ts</b>, and its newest entry is the app version everywhere.
            </template>

            <DocsArticleSection id="releasing" title="Releasing a Version">
                <template #description>
                    Add an entry at the top of <b>versionHistory</b>. Nothing else changes: the pill, the dialog and bug
                    reports read <b>APP_VERSION</b> from it.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="New release" description="Newest first." language="typescript">{{ code.release }}</DocsCodeExample>
                <ButtonsButton slim class="w-fit" @click="history.open()">
                    <span class="flex-center gap-1"><Icon name="tabler:history" aria-hidden="true"/> Open version history</span>
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="writing" title="Writing Notes">
                <template #description>The notes are for users, not a commit log.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Say what changed for the user ("Brisanje teme traži potvrdu"), not how ("refactor ThemeActions").</li>
                    <li>One change per line, in Croatian; group a release by type: new, improvements, fixes.</li>
                    <li>Developer-only notes get <b>dev: true</b> and stay out of production builds; releases with nothing visible are dropped.</li>
                    <li>Bump the minor version for features, the patch version for fixes only.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="latest" title="Latest Release">
                <template #description>Read from the same list the dialog uses.</template>
                <DocsPanel icon="tabler:tag" :eyebrow="latest.date" :title="`v${latest.version}`" body-class="flex flex-col gap-1 p-4 text-xs">
                    <p v-for="change in latest.changes.filter((c) => !c.dev)" :key="change.text"><b>{{ change.type }}</b> · {{ change.text }}</p>
                </DocsPanel>
            </DocsArticleSection>

            <DocsArticleSection id="composable" title="useVersionHistory">
                <template #description>Auto-imported.</template>
                <DocsMethodsTable :rows="documentedComposable" title="Composable"/>
            </DocsArticleSection>

            <DocsArticleSection id="types" title="Types">
                <template #description>Global types (types/versionHistory.d.ts).</template>
                <DocsPropsTable :rows="documentedEntry" title="VersionEntry"/>
                <DocsPropsTable :rows="documentedChange" title="VersionChange"/>
            </DocsArticleSection>

            <DocsArticleSection id="exports" title="Exports">
                <template #description>From utils/versionHistory.ts.</template>
                <DocsPropsTable :rows="documentedExports" title="Exports"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
