<script setup lang="ts">
    // #region DEMOS

        const result = ref('—');

        // a tour of this page: its own sections and buttons
        async function demoTour() {
            const completed = await startTutorial([
                { title: 'Obilazak stranice', text: 'Ovaj obilazak prolazi kroz [ovu stranicu]. Probajte ⇐, ⇒ i Escape.' },
                { target: '#tutorial-demo-buttons', title: 'Ciljani element', text: 'Korak s [target] ističe element i postavlja dijalog uz njega.' },
                { target: '#steps', title: 'Pomicanje', text: 'Element izvan zaslona [doskrolira se] u vidno polje prije koraka.', placement: 'top' },
                { target: '#tutorial-demo-counter', title: 'Interaktivni korak', text: 'S [interactive] istaknuti element ostaje klikabilan: kliknite brojač.', interactive: true },
                { target: '#does-not-exist', optional: true, title: 'Preskočeno', text: 'Ovaj korak nema cilja pa se preskače.' },
                { title: 'Gotovo', text: 'startTutorial vraća [true] kad korisnik dođe do kraja.' },
            ]);
            result.value = `startTutorial: ${completed}`;
        }

        const clicks = ref(0);

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'startTutorial', description: 'Starts a tour (ends a running one). Resolves true when finished, false when skipped or ended.', parameters: [
                { name: 'steps', type: 'TutorialStep[]', description: 'The steps, in order.', required: true, default: '' },
                { name: 'options', type: 'TutorialOptions', description: '{ id }: remembered as seen when the tour ends.', required: false, default: '{}' },
            ], returns: 'Promise<boolean>' },
            { method: 'nextStep', description: 'Next step; ends the tour (completed) after the last one. Also ⇒.', parameters: [], returns: 'void' },
            { method: 'prevStep', description: 'Previous step. Also ⇐.', parameters: [], returns: 'void' },
            { method: 'endTutorial', description: 'Ends the tour. Also Escape, the x button and Preskoči.', parameters: [
                { name: 'completed', type: 'boolean', description: 'Value the startTutorial promise resolves with.', required: false, default: 'false' },
            ], returns: 'void' },
            { method: 'hasSeenTutorial', description: 'Whether the tour with this id was finished or skipped (localStorage).', parameters: [
                { name: 'id', type: 'string', description: 'Tour id.', required: true, default: '' },
            ], returns: 'boolean' },
            { method: 'markTutorialSeen', description: 'Marks a tour as seen without running it (e.g. the offer was declined).', parameters: [
                { name: 'id', type: 'string', description: 'Tour id.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'resetSeenTutorials', description: 'Forgets every seen tour (the intro is offered again on the next visit).', parameters: [], returns: 'void' },
            { method: 'startAppTour', description: 'The app intro tour (utils/tutorials.ts), also behind Pokreni vodič in the settings.', parameters: [], returns: 'Promise<boolean>' },
        ];

        const documentedStep = [
            { property: 'title', description: 'Dialog heading.', type: 'string', default: '', required: true },
            { property: 'text', description: 'Explanation; [text] is highlighted. Rendered as text, never HTML.', type: 'string', default: '', required: true },
            { property: 'target', description: "Element to highlight: a CSS selector ('#id', '[data-x]') or an element id. None: centred dialog, whole page dimmed.", type: 'string', default: 'undefined', required: false },
            { property: 'placement', description: "Dialog side. 'auto' takes the first side with room (bottom, top, right, left); a fixed side flips when there is no room.", type: "'top' | 'bottom' | 'left' | 'right' | 'auto'", default: "'auto'", required: false },
            { property: 'before', description: 'Runs and is awaited before the step shows: open a panel, switch a tab, load data.', type: '() => unknown', default: 'undefined', required: false },
            { property: 'interactive', description: 'The highlighted element stays clickable (everything else is blocked).', type: 'boolean', default: false, required: false },
            { property: 'padding', description: 'Space around the target, px.', type: 'number', default: '6', required: false },
            { property: 'optional', description: 'Skips the step when the target is missing (elements that exist only on some pages or settings).', type: 'boolean', default: false, required: false },
        ];

        const documentedState = [
            { property: 'tutorial.active', description: 'A tour is running.', type: 'boolean', default: false, required: false },
            { property: 'tutorial.index / total', description: 'Current step (0-based) and the number of steps.', type: 'number', default: '0', required: false },
            { property: 'tutorial.step', description: 'The current step.', type: 'TutorialStep | null', default: 'null', required: false },
            { property: 'tutorial.loading', description: "A step's before() or scrolling is running (the dialog is hidden meanwhile).", type: 'boolean', default: false, required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'steps', title: 'Steps' },
        { id: 'app-tour', title: 'App Tour' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'functions', title: 'Functions' },
        { id: 'step-options', title: 'Step Options' },
        { id: 'state', title: 'State' },
    ];

    const code = {
        basic: `const completed = await startTutorial([
    { title: 'Dobrodošli', text: 'Kratki obilazak [aplikacije].' },     // no target: centred
    { target: '#quick-actions', title: 'Brze akcije', text: '...', placement: 'left' },
    { target: '#TUTORIAL_settings', title: 'Postavke', text: '...',
      before: async () => { themeStore.settingsOpen = true; await wait(0.35); } },
], { id: 'app-intro' });`,
        steps: `{ target: '#counter', title: 'Probajte', text: 'Kliknite [brojač].', interactive: true }
{ target: '#docs-navigation', title: 'Dokumentacija', text: '...', optional: true }   // skipped when missing`,
        appTour: `// utils/tutorials.ts
startAppTour();             // the intro (Pokreni vodič in the settings)
offerAppTour();             // app.vue, first visit: asks once (confirmDialog)
hasSeenTutorial(APP_TOUR_ID);`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Tutorial">
            <template #header>
                <b>startTutorial</b> (useTutorial, auto-imported) runs a guided tour: the page is dimmed, one element per
                step is highlighted with a moving cut-out and a spinning ring, and a dialog next to it explains it.
                <b>AppTutorial</b> in app.vue renders it. The app intro tour lives in <b>utils/tutorials.ts</b>.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass the steps; the promise resolves <b>true</b> when the user reaches the end and <b>false</b> when
                    they skip. A step without <b>target</b> shows a centred dialog over the dimmed page. <b>before</b>
                    prepares the UI (it is awaited), and the target is scrolled into view when needed.
                </template>
                <DocsCodeExample eyebrow="Example" title="startTutorial" description="A tour with a centred, a targeted and a prepared step." language="typescript">{{ code.basic }}</DocsCodeExample>
                <div id="tutorial-demo-buttons" class="flex items-center gap-3 w-fit">
                    <ButtonsButton slim @click="demoTour"><span class="flex-center gap-1"><Icon name="tabler:route" aria-hidden="true"/> Start demo tour</span></ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="steps" title="Steps">
                <template #description>
                    The dialog sits on the side with room (or <b>placement</b>) and follows its target while it moves
                    (scrolling, resizing, panels sliding in). <b>interactive</b> keeps the highlighted element clickable;
                    <b>optional</b> skips a step whose target is missing.
                </template>
                <DocsCodeExample eyebrow="Example" title="interactive & optional" description="Step options for special cases." language="typescript">{{ code.steps }}</DocsCodeExample>
                <ButtonsButton id="tutorial-demo-counter" slim outline class="w-fit" @click="clicks++">Clicked {{ clicks }}×</ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="app-tour" title="App Tour">
                <template #description>
                    The intro tour goes through the quick actions, the settings and the docs navigation. It is offered once
                    on the first visit (declining counts as seen) and can be restarted with <b>Pokreni vodič</b> in the settings.
                </template>
                <DocsCodeExample eyebrow="Example" title="App tour" description="Helpers in utils/tutorials.ts." language="typescript">{{ code.appTour }}</DocsCodeExample>
                <div class="flex gap-2">
                    <ButtonsButton slim outline @click="startAppTour()">Start app tour</ButtonsButton>
                    <ButtonsButton slim outline color="neutral" @click="resetSeenTutorials()">Reset seen tours</ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the tour does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The step dialog is a <b>role="dialog"</b> with <b>aria-modal</b>, labelled by the title and described by the text.</li>
                    <li>Focus moves to <b>Sljedeće</b> on every step and stays in the dialog (Tab); it returns to where it was when the tour ends.</li>
                    <li>⇒ next, ⇐ back, Escape ends; buttons Natrag, Sljedeće / Završi, Preskoči and ×.</li>
                    <li>With reduced motion the cut-out jumps instead of gliding and the ring does not spin.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>Exported by useTutorial and utils/tutorials; all auto-imported.</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="step-options" title="Step Options">
                <template #description>One TutorialStep.</template>
                <DocsPropsTable :rows="documentedStep" title="TutorialStep"/>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>The reactive, read-only <b>tutorial</b> object.</template>
                <DocsPropsTable :rows="documentedState" title="tutorial"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
