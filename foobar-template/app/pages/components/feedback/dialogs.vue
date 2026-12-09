<script setup lang="ts">
    // #region DEMOS

        const result = ref('—');
        const show = (label: string, value: unknown) => { result.value = `${label}: ${JSON.stringify(value)}`; };

        async function demoConfirm() {
            show('confirmDialog', await confirmDialog({ title: 'Spremiti promjene?', message: 'Promjene teme [Ocean] bit će spremljene.' }));
        }

        async function demoDanger() {
            show('confirmDialog (danger)', await confirmDialog({
                title: 'Izbrisati temu?', message: 'Tema [Ocean] bit će trajno izbrisana.',
                confirmText: 'Izbriši', danger: true, icon: 'tabler:trash',
            }));
        }

        const takenNames = ['Ocean', 'Forest', 'Sunset'];
        async function demoPrompt() {
            show('promptDialog', await promptDialog({
                title: 'Preimenuj temu', label: 'Naziv teme', defaultValue: 'Ocean', maxlength: 32,
                validate: (value) => {
                    const name = value.trim();
                    if (!name) return 'Naziv je obavezan';
                    if (name !== 'Ocean' && takenNames.includes(name)) return 'Tema s tim nazivom već postoji';
                    return true;
                },
            }));
        }

        async function demoChoice() {
            show('choiceDialog', await choiceDialog({
                title: 'Izvoz teme', message: 'U kojem formatu izvesti temu [Ocean]?', icon: 'tabler:download',
                choices: [
                    { value: 'json', label: 'JSON', description: 'Cijela tema, za ponovni uvoz', icon: 'tabler:braces' },
                    { value: 'css', label: 'CSS', description: 'Varijable boja za stylesheet', icon: 'tabler:file-type-css' },
                    { value: 'scss', label: 'SCSS', description: 'Varijable za Sass projekt', icon: 'tabler:file-code' },
                ],
                defaultValue: 'json', confirmText: 'Izvezi',
            }));
        }

        async function demoQueue() {
            const first = confirmDialog({ title: 'Prvi upit', message: 'Drugi čeka dok ne odgovorite na [ovaj].' });
            const second = promptDialog({ title: 'Drugi upit', label: 'Bilo što', placeholder: 'Upišite tekst' });
            show('queue', [await first, await second]);
        }

        // playground
        const playKind = ref<'confirm' | 'prompt' | 'choice'>('confirm');
        const playTitle = ref('Jeste li sigurni?');
        const playMessage = ref('Ova akcija se [ne može] poništiti.');
        const playDanger = ref(false);
        const playConfirm = ref('Potvrdi');
        const playCancel = ref('Odustani');
        async function playOpen() {
            const options = { title: playTitle.value, message: playMessage.value, danger: playDanger.value,
                confirmText: playConfirm.value || undefined, cancelText: playCancel.value || undefined };
            if (playKind.value === 'prompt') show('promptDialog', await promptDialog({ ...options, label: 'Vrijednost' }));
            else if (playKind.value === 'choice') show('choiceDialog', await choiceDialog({ ...options, choices: [{ value: 'a', label: 'Prvi' }, { value: 'b', label: 'Drugi' }] }));
            else show('confirmDialog', await confirmDialog(options));
        }

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'confirmDialog', description: 'Yes / no question. Resolves true when confirmed, false when cancelled (button, Escape or backdrop).', parameters: [
                { name: 'options', type: 'ConfirmOptions', description: 'title, message, confirmText, cancelText, danger, icon.', required: true, default: '' },
            ], returns: 'Promise<boolean>' },
            { method: 'promptDialog', description: 'Asks for a text. Resolves the value when confirmed, null when cancelled.', parameters: [
                { name: 'options', type: 'PromptOptions', description: 'ConfirmOptions plus the input options below.', required: true, default: '' },
            ], returns: 'Promise<string | null>' },
            { method: 'choiceDialog', description: 'One of several answers: select one, then confirm. Resolves the selected value, null when cancelled (Odustani, Escape or backdrop).', parameters: [
                { name: 'options', type: 'ChoiceOptions<T>', description: 'ConfirmOptions plus choices and defaultValue.', required: true, default: '' },
            ], returns: 'Promise<T | null>' },
            { method: 'answerPrompt', description: 'Answers the open dialog (used by AppPromptDialog; rarely needed elsewhere).', parameters: [
                { name: 'confirmed', type: 'boolean', description: 'Confirmed or cancelled.', required: true, default: '' },
                { name: 'value', type: 'string', description: 'Input value of a prompt, or the chosen value of a choice.', required: false, default: "''" },
            ], returns: 'void' },
        ];

        const documentedConfirmOptions = [
            { property: 'title', description: 'Dialog heading (a question).', type: 'string', default: '', required: true },
            { property: 'message', description: 'Explanation under the title; [text] is highlighted. Rendered as text, never HTML.', type: 'string', default: "''", required: false },
            { property: 'confirmText', description: 'Confirm button. Prefer the action verb (Izbriši, Spremi).', type: 'string', default: "'Potvrdi'", required: false },
            { property: 'cancelText', description: 'Cancel button.', type: 'string', default: "'Odustani'", required: false },
            { property: 'danger', description: 'Destructive action: error colours, warning icon, alertdialog role and focus on cancel.', type: 'boolean', default: false, required: false },
            { property: 'icon', description: 'Tabler icon in the header.', type: 'string', default: 'tabler:help-circle / tabler:pencil / tabler:alert-triangle', required: false },
        ];

        const documentedPromptOptions = [
            { property: 'label', description: 'Input label.', type: 'string', default: "''", required: false },
            { property: 'defaultValue', description: 'Prefilled value, e.g. the current name when renaming.', type: 'string', default: "''", required: false },
            { property: 'placeholder', description: 'Input placeholder.', type: 'string', default: "''", required: false },
            { property: 'maxlength', description: 'Maximum length.', type: 'number', default: '64', required: false },
            { property: 'type', description: 'Native input type.', type: "'text' | 'email' | 'url' | 'password' | 'search'", default: "'text'", required: false },
            { property: 'validate', description: 'Returns an error message or true. Confirm is disabled while invalid; the message shows once the value changed.', type: '(value: string) => string | true', default: 'undefined', required: false },
        ];

        const documentedChoiceOptions = [
            { property: 'choices', description: 'One radio option per answer, in this order. Each has a value, a label and optionally a description and a Tabler icon.', type: 'DialogChoice<T>[] ({ value, label, description?, icon? })', default: '', required: true },
            { property: 'defaultValue', description: 'Preselects a choice (focused, Potvrdi works right away). Without it nothing is selected and Potvrdi stays disabled until the user picks one.', type: 'T', default: 'undefined', required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'confirm', title: 'Confirm' },
        { id: 'danger', title: 'Destructive Actions' },
        { id: 'prompt', title: 'Prompt' },
        { id: 'choice', title: 'Choice' },
        { id: 'queue', title: 'Queue' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'functions', title: 'Functions' },
        { id: 'confirm-options', title: 'Confirm Options' },
        { id: 'prompt-options', title: 'Prompt Options' },
        { id: 'choice-options', title: 'Choice Options' },
    ];

    const code = {
        confirm: `if (await confirmDialog({ title: 'Spremiti promjene?', message: 'Promjene teme [Ocean] bit će spremljene.' })) {
    save();
}`,
        danger: `const confirmed = await confirmDialog({
    title: 'Izbrisati temu?',
    message: \`Tema [\${theme.name}] bit će trajno izbrisana.\`,
    confirmText: 'Izbriši',
    danger: true,
    icon: 'tabler:trash',
});
if (confirmed) themeStore.deleteTheme();`,
        prompt: `const name = await promptDialog({
    title: 'Preimenuj temu',
    label: 'Naziv teme',
    defaultValue: theme.name,
    maxlength: 32,
    validate: (value) => {
        if (!value.trim()) return 'Naziv je obavezan';
        if (themeNames.includes(value.trim())) return 'Tema s tim nazivom već postoji';
        return true;
    },
});
if (name !== null) renameTheme(name.trim());   // null = cancelled`,
        choice: `const format = await choiceDialog({
    title: 'Izvoz teme',
    message: \`U kojem formatu izvesti temu [\${theme.name}]?\`,
    icon: 'tabler:download',
    choices: [
        { value: 'json', label: 'JSON', description: 'Cijela tema, za ponovni uvoz', icon: 'tabler:braces' },
        { value: 'css', label: 'CSS', description: 'Varijable boja za stylesheet', icon: 'tabler:file-type-css' },
        { value: 'scss', label: 'SCSS', description: 'Varijable za Sass projekt', icon: 'tabler:file-code' },
    ],
    defaultValue: 'json',   // optional: preselected; leave out to make the user pick
    confirmText: 'Izvezi',
});
if (format) exportTheme(format);   // 'json' | 'css' | 'scss'; null = cancelled`,
        queue: `// called back to back: the second dialog opens after the first is answered
const [saved, note] = await Promise.all([
    confirmDialog({ title: 'Prvi upit' }),
    promptDialog({ title: 'Drugi upit' }),
]);`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Dialogs">
            <template #header>
                <b>confirmDialog</b>, <b>promptDialog</b> and <b>choiceDialog</b> (usePrompt, auto-imported) ask the user
                before an action, for a short text, or to pick one of several answers. They return a promise, so the flow reads top to bottom with <b>await</b>.
                <b>AppPromptDialog</b> in app.vue renders them; use them instead of the native <b>confirm()</b> and
                <b>prompt()</b>.
            </template>

            <DocsArticleSection id="confirm" title="Confirm">
                <template #description>
                    A question with a short explanation. Resolves <b>true</b> on confirm and <b>false</b> on cancel, Escape
                    or a click on the backdrop. Name the confirm button after the action when you can.
                </template>
                <DocsCodeExample eyebrow="Example" title="confirmDialog" description="Confirm before saving." language="typescript">{{ code.confirm }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline @click="demoConfirm">Open confirm</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="danger" title="Destructive Actions">
                <template #description>
                    <b>danger</b> marks an action that can not be undone: error colours, a warning icon and the
                    <b>alertdialog</b> role. Focus starts on <b>Odustani</b>, so pressing Enter by habit deletes nothing.
                    The settings use it for deleting and resetting a theme.
                </template>
                <DocsCodeExample eyebrow="Example" title="danger" description="The confirm used by Izbriši temu." language="typescript">{{ code.danger }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline color="error" @click="demoDanger">Delete theme</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="prompt" title="Prompt">
                <template #description>
                    Asks for a text: resolves the value, or <b>null</b> when cancelled (an empty string is a valid answer).
                    <b>validate</b> returns an error message or <b>true</b>; confirm stays disabled while the value is
                    invalid, and the message appears once the value changed. Enter confirms.
                </template>
                <DocsCodeExample eyebrow="Example" title="promptDialog" description="Rename with validation. Try an empty name or Forest." language="typescript">{{ code.prompt }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline @click="demoPrompt">Rename theme</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="choice" title="Choice">
                <template #description>
                    One of several answers, like a select: the user picks an option from a radio list (label, optional
                    description and icon; click or arrow keys), then confirms with <b>Potvrdi</b> or Enter. Resolves the
                    selected <b>value</b> (typed from the choices), or <b>null</b> when cancelled with Odustani, Escape or a
                    click on the backdrop. Potvrdi stays disabled until something is selected; <b>defaultValue</b> preselects
                    an option. Name the confirm button after the action (<b>confirmText</b>). For a plain yes / no use
                    confirmDialog.
                </template>
                <DocsCodeExample eyebrow="Example" title="choiceDialog" description="Pick an export format." language="typescript">{{ code.choice }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline @click="demoChoice">Export theme</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="queue" title="Queue">
                <template #description>
                    Only one dialog is shown at a time. Requests made while one is open wait in a queue and open one after
                    another, so no promise is lost.
                </template>
                <DocsCodeExample eyebrow="Example" title="Two dialogs at once" description="The second waits for the first." language="typescript">{{ code.queue }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline @click="demoQueue">Open two</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the dialog does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li><b>role="dialog"</b> (<b>alertdialog</b> with danger), <b>aria-modal</b>, labelled by the title and described by the message.</li>
                    <li>Focus moves in (input, the preselected choice or else the dialog itself, Odustani for danger, else Potvrdi), Tab stays inside, and focus returns to the button that opened it.</li>
                    <li>Escape cancels; Enter confirms (not while the input is invalid); choices are a native radio group (arrow keys select). Validation errors are announced (<b>role="alert"</b>).</li>
                    <li>Messages are plain text with [highlights]; the type is shown by colour and icon.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Compose a dialog and open it.</template>
                <div class="grid grid-cols-1 @2xl/article:grid-cols-3 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsHelpersInputWrapper slim label="Kind" class="col-span-2">
                                <template #input><ButtonsTabs v-model="playKind" :tabs="['confirm', 'prompt', 'choice']" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsText v-model="playTitle" slim name="dialogTitle" label="Title" class="col-span-2"/>
                            <InputsTextArea v-model="playMessage" slim name="dialogMessage" label="Message" :height="64" :maxlength="200" class="col-span-2"/>
                            <InputsText v-model="playConfirm" slim name="dialogConfirm" label="Confirm text"/>
                            <InputsText v-model="playCancel" slim name="dialogCancel" label="Cancel text"/>
                            <InputsCheckBox v-model="playDanger" slim name="dialogDanger" label="Danger"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Result" body-class="flex-center flex-col gap-3 grow" class="col-span-2">
                        <ButtonsButton slim :color="playDanger ? 'error' : 'primary'" @click="playOpen">Open dialog</ButtonsButton>
                        <span class="text-xs font-mono opacity-60">{{ result }}</span>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>Exported by usePrompt; auto-imported.</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="confirm-options" title="Confirm Options">
                <template #description>Options of confirmDialog (ConfirmOptions); promptDialog takes them too.</template>
                <DocsPropsTable :rows="documentedConfirmOptions" title="ConfirmOptions"/>
            </DocsArticleSection>

            <DocsArticleSection id="prompt-options" title="Prompt Options">
                <template #description>Extra options of promptDialog (PromptOptions).</template>
                <DocsPropsTable :rows="documentedPromptOptions" title="PromptOptions"/>
            </DocsArticleSection>

            <DocsArticleSection id="choice-options" title="Choice Options">
                <template #description>Extra options of choiceDialog (ChoiceOptions); it takes the ConfirmOptions too.</template>
                <DocsPropsTable :rows="documentedChoiceOptions" title="ChoiceOptions"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
