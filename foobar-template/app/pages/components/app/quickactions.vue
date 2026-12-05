<script setup lang="ts">
    const themeStore = useThemeStore();

    // #region API TABLES

        const documentedActions = [
            { property: 'theme', description: 'Next theme with a luma wipe (themeStore.cycleThemes). Hidden when "Prikaži gumb za sljedeću temu" is off.', type: 'tabler:paint', default: '#quick-action-theme', required: false },
            { property: 'fun', description: 'Background images on / off (themeStore.fun).', type: 'tabler:photo / photo-off', default: '#quick-action-fun', required: false },
            { property: 'effects', description: 'Animated background effect on / off (themeStore.effects).', type: 'tabler:wand / wand-off', default: '#quick-action-effects', required: false },
            { property: 'dark', description: 'Light / dark mode; the reveal grows from the button (themeStore.toggleTheme(elementOrigin(button))).', type: 'tabler:sun / moon', default: '#quick-action-dark', required: false },
            { property: 'bug', description: 'Opens / closes the bug report (useReportBug().toggle).', type: 'tabler:bug / bug-off', default: '#quick-action-bug', required: false },
            { property: 'settings', description: 'Opens / closes the settings panel (themeStore.settingsOpen).', type: 'tabler:settings / settings-off', default: '#quick-action-settings', required: false },
            { property: 'version', description: 'Pill with the current version; opens the version history (useVersionHistory().toggle).', type: 'v{APP_VERSION}', default: '#quick-action-version', required: false },
        ];

        const documentedState = [
            { property: 'themeStore.quickActionsCollapsed', description: 'The actions are slid away (collapse arrow). Not persisted.', type: 'boolean', default: false, required: false },
            { property: 'uiSettings.showQuickActionsOnHover', description: 'Actions appear only while the pointer or focus is on them (not in the settings window: set it here or with the console).', type: 'boolean', default: false, required: false },
            { property: 'uiSettings.showThemeButton', description: 'Shows the next-theme button (not in the settings window: set it here or with the console).', type: 'boolean', default: true, required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'actions', title: 'Actions' },
        { id: 'visibility', title: 'Visibility' },
        { id: 'adding', title: 'Adding an Action' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'state', title: 'State' },
    ];

    const code = {
        adding: `// components/app/QuickActions.vue, inside the actions computed
list.push({
    key: 'help',                                  // id: #quick-action-help
    label: 'Pomoć',                               // accessible name (fixed)
    tip: helpOpen.value ? 'Zatvori pomoć' : 'Otvori pomoć',   // what a click does now
    pressed: helpOpen.value,                      // on / off state; leave out for a plain action
    onIcon: 'tabler:help', offIcon: 'tabler:help-off', alt: true,
    dialog: true,                                 // opens a dialog (aria-haspopup)
    run: () => { helpOpen.value = !helpOpen.value; },
});`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Quick Actions">
            <template #header>
                <b>AppQuickActions</b> is the strip of round buttons in the top-right corner: the most used actions, always
                at hand. Every button is a <b>ButtonsToggleButton</b> built from one list, so adding an action is one object.
            </template>

            <DocsArticleSection id="actions" title="Actions">
                <template #description>
                    Two rows of toggle buttons and the version pill under them. Every element has an id, used by the app
                    tour (utils/tutorials.ts).
                </template>
                <DocsPropsTable :rows="documentedActions" title="Buttons"/>
            </DocsArticleSection>

            <DocsArticleSection id="visibility" title="Visibility">
                <template #description>
                    The arrow next to the strip slides the actions away (they stay one click away). With
                    <b>Prikaži brze akcije tek kad je miš iznad njih</b> they appear only on hover or keyboard focus, and
                    stay visible while a tour runs.
                </template>
                <div class="flex flex-wrap items-center gap-3">
                    <InputsCheckBox v-model="themeStore.quickActionsCollapsed" slim name="docsQaCollapsed" label="quickActionsCollapsed"/>
                    <InputsCheckBox v-model="themeStore.uiSettings.showQuickActionsOnHover" slim name="docsQaHover" label="showQuickActionsOnHover"/>
                    <InputsCheckBox v-model="themeStore.uiSettings.showThemeButton" slim name="docsQaTheme" label="showThemeButton"/>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="adding" title="Adding an Action">
                <template #description>
                    Push a <b>QuickAction</b> into the <b>actions</b> list. With <b>pressed</b> it is an on / off switch
                    (aria-pressed); without it a plain action. The grid has three columns: use <b>class</b> to place it.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="QuickAction" description="One object per button." language="typescript">{{ code.adding }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the strip does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The buttons are a <b>role="group"</b> named "Brze akcije"; each has a fixed name and <b>aria-pressed</b> for its state.</li>
                    <li>Buttons that open a dialog have <b>aria-haspopup="dialog"</b>; the dialog returns focus to them when it closes.</li>
                    <li>Hidden actions are <b>inert</b>: not tabbable and not read out. The collapse arrow has <b>aria-controls</b> and <b>aria-expanded</b>.</li>
                    <li>Every button has a tooltip saying what a click does now.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>Store values that control the strip.</template>
                <DocsPropsTable :rows="documentedState" title="State"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
