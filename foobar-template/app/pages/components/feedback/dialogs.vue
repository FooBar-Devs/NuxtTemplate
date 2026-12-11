<script setup lang="ts">
    // a component used as a value (a formDialog field), so it is imported
    import { InputsColor } from '#components';

    // #region DEMOS

        const result = ref('—');
        const show = (label: string, value: unknown) => { result.value = `${label}: ${JSON.stringify(value)}`; };

        async function demoConfirm() {
            show('confirmDialog', await confirmDialog({ title: 'Spremiti promjene?', message: 'Promjene teme [Ocean] bit će spremljene.' }));
        }

        async function demoDanger() {
            show("confirmDialog (color: 'error')", await confirmDialog({
                title: 'Izbrisati temu?', message: 'Tema [Ocean] bit će trajno izbrisana.',
                confirmText: 'Izbriši', color: 'error', icon: 'tabler:trash',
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

        async function demoForm() {
            show('formDialog', await formDialog<{ name: string; base: string; accent: string }>({
                title: 'Nova tema', message: 'Naziv, polazište i boja naglaska nove teme.', icon: 'tabler:palette',
                confirmText: 'Napravi', confirmIcon: 'tabler:plus', size: 'md',
                fields: [
                    { name: 'name', label: 'Naziv teme', placeholder: 'npr. Ocean', maxlength: 32, required: true,
                        validate: (value) => !takenNames.includes(String(value).trim()) || 'Tema s tim nazivom već postoji' },
                    { name: 'base', kind: 'choice', label: 'Polazište', required: true, defaultValue: 'light', choices: [
                        { value: 'light', label: 'Svijetla', description: 'Svijetla pozadina, tamni tekst', icon: 'tabler:sun' },
                        { value: 'dark', label: 'Tamna', description: 'Tamna pozadina, svijetli tekst', icon: 'tabler:moon' },
                    ] },
                    { name: 'accent', kind: 'component', component: InputsColor, label: 'Naglasak', defaultValue: 'rgb(59, 130, 246)',
                        props: { slim: true } },
                ],
            }));
        }

        // every colour: the icon, the [highlights] and the confirm button follow it
        const dialogColors: DialogColor[] = ['primary', 'secondary', 'confirm', 'warning', 'error', 'neutral'];
        async function demoColor(color: DialogColor) {
            show(`confirmDialog (${color})`, await confirmDialog({
                title: 'Primijeniti temu?', message: `Dijalog u boji [${color}].`, color, confirmText: 'Primijeni',
            }));
        }

        async function demoBackdrop() {
            show('confirmDialog (closeOnBackdrop: false)', await confirmDialog({
                title: 'Odbaciti izmjene?', message: 'Klik izvan dijaloga ga [ne zatvara]; odgovorite gumbom ili Escapeom.',
                color: 'warning', confirmText: 'Odbaci', closeOnBackdrop: false,
            }));
        }

        const notifyFollowers = ref(false);
        async function demoChecks() {
            const published = await confirmDialog({
                title: 'Objaviti temu?', message: 'Tema [Ocean] bit će javno vidljiva.', color: 'confirm', confirmText: 'Objavi',
                checks: [
                    { label: 'Pročitao sam pravila objave', required: true },
                    { label: 'Obavijesti pratitelje', description: 'Pošalji obavijest svima koji te prate', model: notifyFollowers },
                ],
            });
            show('confirmDialog (checks)', { published, notifyFollowers: notifyFollowers.value });
        }

        const rememberedIds = ref<string[]>([]);
        const refreshRemembered = () => rememberedIds.value = rememberedDialogs();
        onMounted(refreshRemembered);
        async function demoRemember() {
            show('confirmDialog (remember)', await confirmDialog({
                title: 'Zatvoriti uređivač?', message: 'Otvorene datoteke ostaju spremljene.', remember: 'docs-demo-close-editor',
            }));
            refreshRemembered();
        }
        function demoForget() {
            forgetDialog('docs-demo-close-editor');
            refreshRemembered();
            show('forgetDialog', 'docs-demo-close-editor');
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
        const playConfirm = ref('Potvrdi');
        const playCancel = ref('Odustani');
        const playColor = ref<DialogColor>('primary');
        const playBackdrop = ref(true);
        const playRequired = ref(false);
        const playRemember = ref(false);
        async function playOpen() {
            const options: ConfirmOptions = { title: playTitle.value, message: playMessage.value,
                confirmText: playConfirm.value || undefined, cancelText: playCancel.value || undefined,
                color: playColor.value, closeOnBackdrop: playBackdrop.value,
                checks: playRequired.value ? [{ label: 'Razumijem posljedice', required: true }] : undefined,
                remember: playRemember.value ? 'docs-demo-playground' : undefined };
            if (playKind.value === 'prompt') show('promptDialog', await promptDialog({ ...options, label: 'Vrijednost' }));
            else if (playKind.value === 'choice') show('choiceDialog', await choiceDialog({ ...options, choices: [{ value: 'a', label: 'Prvi' }, { value: 'b', label: 'Drugi' }] }));
            else show('confirmDialog', await confirmDialog(options));
            refreshRemembered();
        }

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'confirmDialog', description: 'Yes / no question. Resolves true when confirmed, false when cancelled (button, Escape or backdrop).', parameters: [
                { name: 'options', type: 'ConfirmOptions', description: 'title, message, confirmText, cancelText, color, icon, closeOnBackdrop, checks, remember.', required: true, default: '' },
            ], returns: 'Promise<boolean>' },
            { method: 'promptDialog', description: 'Asks for a text. Resolves the value when confirmed, null when cancelled.', parameters: [
                { name: 'options', type: 'PromptOptions', description: 'ConfirmOptions plus the input options below.', required: true, default: '' },
            ], returns: 'Promise<string | null>' },
            { method: 'choiceDialog', description: 'One of several answers: select one, then confirm. Resolves the selected value, null when cancelled (Odustani, Escape or backdrop).', parameters: [
                { name: 'options', type: 'ChoiceOptions<T>', description: 'ConfirmOptions plus choices and defaultValue.', required: true, default: '' },
            ], returns: 'Promise<T | null>' },
            { method: 'formDialog', description: 'Several fields at once: text inputs, choice cards or any v-model component. Resolves the values by field name when confirmed, null when cancelled. remember is ignored (a form is always asked).', parameters: [
                { name: 'options', type: 'FormOptions', description: 'ConfirmOptions plus fields (see Form Fields).', required: true, default: '' },
            ], returns: 'Promise<T | null>' },
            { method: 'forgetDialog', description: 'Forgets answers saved with "Ne pitaj ponovno", so those dialogs show again.', parameters: [
                { name: 'id', type: 'string', description: 'The remember id to forget; leave out to forget all.', required: false, default: 'undefined' },
            ], returns: 'void' },
            { method: 'rememberedDialogs', description: 'The remember ids that have a saved answer (e.g. to list them in the settings).', parameters: [], returns: 'string[]' },
            { method: 'answerPrompt', description: 'Answers the open dialog (used by AppPromptDialog; rarely needed elsewhere).', parameters: [
                { name: 'confirmed', type: 'boolean', description: 'Confirmed or cancelled.', required: true, default: '' },
                { name: 'value', type: 'string | Record<string, unknown>', description: 'Input value of a prompt, the chosen value of a choice, or the values of a form.', required: false, default: "''" },
                { name: 'extras', type: 'PromptAnswerExtras', description: '{ checks?: boolean[], remember?: boolean }: the checkbox states. Models are written and the answer is remembered only when confirmed.', required: false, default: '{}' },
            ], returns: 'void' },
        ];

        const documentedConfirmOptions = [
            { property: 'title', description: 'Dialog heading (a question).', type: 'string', default: '', required: true },
            { property: 'message', description: 'Explanation under the title; [text] is highlighted. Rendered as text, never HTML.', type: 'string', default: "''", required: false },
            { property: 'confirmText', description: 'Confirm button. Prefer the action verb (Izbriši, Spremi).', type: 'string', default: "'Potvrdi'", required: false },
            { property: 'cancelText', description: 'Cancel button.', type: 'string', default: "'Odustani'", required: false },
            { property: 'color', description: 'Colour of the icon, the [highlights] and the confirm button. error is destructive: alertdialog role and focus on cancel.', type: "'primary' | 'secondary' | 'confirm' | 'warning' | 'error' | 'neutral'", default: "'primary'", required: false },
            { property: 'icon', description: 'Tabler icon in the header.', type: 'string', default: 'tabler:help-circle / tabler:pencil (prompt) / tabler:forms (form) / tabler:alert-triangle (error, warning) / tabler:circle-check (confirm)', required: false },
            { property: 'confirmIcon', description: 'Tabler icon in front of the confirm text.', type: 'string', default: 'undefined', required: false },
            { property: 'size', description: 'Panel width: sm (max-w-sm), md (max-w-lg), lg (max-w-3xl), xl (max-w-5xl). A form with cards or a wide component wants md or lg.', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", required: false },
            { property: 'closeOnBackdrop', description: 'A click outside cancels. false: the dialog only shakes, the user answers with a button or Escape.', type: 'boolean', default: true, required: false },
            { property: 'checks', description: 'Extra checkboxes above the buttons (see Checkbox Options).', type: 'DialogCheck[]', default: 'undefined', required: false },
            { property: 'remember', description: 'An id: adds "Ne pitaj ponovno". When it is checked and the dialog confirmed, the answer is saved (localStorage) and later calls with this id resolve it at once without showing. Cancelling saves nothing.', type: 'string', default: 'undefined', required: false },
            { property: 'rememberText', description: 'Label of the "Ne pitaj ponovno" checkbox.', type: 'string', default: "'Ne pitaj ponovno' / \"Don't ask again\"", required: false },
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

        const documentedFieldOptions = [
            { property: 'name', description: 'Key of the value in the answer; also the input name.', type: 'string', default: '', required: true },
            { property: 'kind', description: 'text: InputsText; choice: InputsRadioGroup cards; component: any component with v-model (modelValue + update:modelValue).', type: "'text' | 'choice' | 'component'", default: "'text'", required: false },
            { property: 'label', description: 'Field label.', type: 'string', default: 'undefined', required: false },
            { property: 'description', description: 'A short line under the label.', type: 'string', default: 'undefined', required: false },
            { property: 'required', description: 'Text: not blank; other kinds: something chosen. Marks the field and blocks Potvrdi.', type: 'boolean', default: false, required: false },
            { property: 'requiredText', description: 'Error of an empty required field.', type: 'string', default: "'Obavezno polje'", required: false },
            { property: 'defaultValue', description: 'Initial value.', type: 'unknown', default: "'' (text) / null", required: false },
            { property: 'validate', description: 'Returns an error message or true; it also gets the other fields\' values. The message shows once the field changed; until then the first error is the tooltip of the disabled Potvrdi.', type: '(value: unknown, values: Record<string, unknown>) => string | true', default: 'undefined', required: false },
            { property: 'type / placeholder / maxlength', description: 'Text fields: native input type, placeholder and maximum length.', type: "PromptOptions['type'] / string / number", default: "'text' / undefined / 64", required: false },
            { property: 'choices', description: 'Choice fields: the options (as in choiceDialog).', type: 'DialogChoice[]', default: '[]', required: false },
            { property: 'component', description: 'Component fields: the component (import it from #components; formDialog marks it raw). It gets v-model, name, label, description and required.', type: 'Component', default: 'undefined', required: false },
            { property: 'props', description: 'Component fields: extra props.', type: 'Record<string, unknown>', default: 'undefined', required: false },
        ];

        const documentedCheckOptions = [
            { property: 'label', description: 'Checkbox label.', type: 'string', default: '', required: true },
            { property: 'description', description: 'A short line under the label.', type: 'string', default: 'undefined', required: false },
            { property: 'value', description: 'Initially checked.', type: 'boolean', default: false, required: false },
            { property: 'required', description: 'Potvrdi stays disabled until it is checked (e.g. "I understand this can not be undone").', type: 'boolean', default: false, required: false },
            { property: 'model', description: 'Receives the final state when the dialog is confirmed; unchanged when it is cancelled.', type: 'Ref<boolean>', default: 'undefined', required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'confirm', title: 'Confirm' },
        { id: 'danger', title: 'Destructive Actions' },
        { id: 'prompt', title: 'Prompt' },
        { id: 'choice', title: 'Choice' },
        { id: 'form', title: 'Form' },
        { id: 'colors', title: 'Colours' },
        { id: 'backdrop', title: 'Click Outside' },
        { id: 'checks', title: 'Checkboxes' },
        { id: 'remember', title: "Don't Ask Again" },
        { id: 'queue', title: 'Queue' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'functions', title: 'Functions' },
        { id: 'confirm-options', title: 'Confirm Options' },
        { id: 'prompt-options', title: 'Prompt Options' },
        { id: 'choice-options', title: 'Choice Options' },
        { id: 'form-fields', title: 'Form Fields' },
        { id: 'check-options', title: 'Checkbox Options' },
    ];

    const code = {
        confirm: `if (await confirmDialog({ title: 'Spremiti promjene?', message: 'Promjene teme [Ocean] bit će spremljene.' })) {
    save();
}`,
        danger: `const confirmed = await confirmDialog({
    title: 'Izbrisati temu?',
    message: \`Tema [\${theme.name}] bit će trajno izbrisana.\`,
    confirmText: 'Izbriši',
    color: 'error',   // destructive: alertdialog, focus starts on Odustani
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
        form: `import { InputsColor } from '#components';   // a component used as a value

const theme = await formDialog<{ name: string; base: string; accent: string }>({
    title: 'Nova tema',
    confirmText: 'Napravi',
    confirmIcon: 'tabler:plus',
    size: 'md',   // wider panel for the cards
    fields: [
        { name: 'name', label: 'Naziv teme', required: true,
            validate: (value) => !themeNames.includes(String(value).trim()) || 'Tema s tim nazivom već postoji' },
        { name: 'base', kind: 'choice', label: 'Polazište', defaultValue: 'light', choices: [
            { value: 'light', label: 'Svijetla', icon: 'tabler:sun' },
            { value: 'dark', label: 'Tamna', icon: 'tabler:moon' },
        ] },
        // any component with v-model; it also gets name, label, description and required
        { name: 'accent', kind: 'component', component: InputsColor, label: 'Naglasak', props: { slim: true } },
    ],
});
if (theme) createTheme(theme.name.trim(), theme.base, theme.accent);   // null = cancelled`,
        colors: `await confirmDialog({ title: 'Primijeniti temu?', color: 'confirm', confirmText: 'Primijeni' });
// 'primary' (default) | 'secondary' | 'confirm' | 'warning' | 'error' | 'neutral'`,
        backdrop: `await confirmDialog({
    title: 'Odbaciti izmjene?',
    color: 'warning',
    confirmText: 'Odbaci',
    closeOnBackdrop: false,   // a click outside only shakes the dialog; Escape still cancels
});`,
        checks: `const notify = ref(false);
const published = await confirmDialog({
    title: 'Objaviti temu?',
    color: 'confirm',
    checks: [
        { label: 'Pročitao sam pravila objave', required: true },        // Potvrdi waits for it
        { label: 'Obavijesti pratitelje', model: notify },               // written when confirmed
    ],
});
if (published) publishTheme({ notify: notify.value });`,
        remember: `// "Ne pitaj ponovno" under the id; once confirmed with it checked, later calls resolve true at once
if (await confirmDialog({ title: 'Zatvoriti uređivač?', remember: 'close-editor' })) closeEditor();

// choice and prompt remember the chosen value / text
const format = await choiceDialog({ title: 'Izvoz teme', choices, remember: 'export-format' });

forgetDialog('close-editor');   // ask again (forgetDialog() forgets all)`,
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
                <b>confirmDialog</b>, <b>promptDialog</b>, <b>choiceDialog</b> and <b>formDialog</b> (usePrompt, auto-imported) ask the user
                before an action, for a short text, to pick one of several answers, or to fill in a few fields. They return a promise, so the flow reads top to bottom with <b>await</b>.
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
                    <b>color: 'error'</b> marks an action that can not be undone: error colours, a warning icon and the
                    <b>alertdialog</b> role. Focus starts on <b>Odustani</b>, so pressing Enter by habit deletes nothing.
                    The settings use it for deleting and resetting a theme.
                </template>
                <DocsCodeExample eyebrow="Example" title="color: 'error'" description="The confirm used by Izbriši temu." language="typescript">{{ code.danger }}</DocsCodeExample>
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

            <DocsArticleSection id="form" title="Form">
                <template #description>
                    Several fields in one dialog: text inputs, choice cards, or <b>any component with v-model</b> (a colour,
                    a date, an app-specific picker). Resolves the values by field <b>name</b>, or <b>null</b> when cancelled.
                    <b>required</b> and <b>validate</b> (which also sees the other fields) block Potvrdi; a field's error
                    shows once it changed, and the first error is the tooltip of the disabled Potvrdi. <b>size</b> widens
                    the panel for cards or wide components, <b>confirmIcon</b> puts an icon on the button. Import a
                    component used as a field from <b>#components</b>.
                </template>
                <DocsCodeExample eyebrow="Example" title="formDialog" description="A new theme: a name, a base (cards) and an accent colour (InputsColor). Try Forest as the name." language="typescript">{{ code.form }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline @click="demoForm">New theme</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="colors" title="Colours">
                <template #description>
                    <b>color</b> takes any button colour; the header icon, the [highlights] and the confirm button follow it.
                    The default is <b>primary</b>. <b>error</b> is also destructive (alertdialog, focus on Odustani, see
                    Destructive Actions). Error and warning get a warning icon, confirm a check icon.
                </template>
                <DocsCodeExample eyebrow="Example" title="color" description="One dialog per colour." language="typescript">{{ code.colors }}</DocsCodeExample>
                <div class="flex flex-wrap items-center gap-2">
                    <ButtonsButton v-for="dialogColor in dialogColors" :key="dialogColor" slim outline :color="dialogColor" @click="demoColor(dialogColor)">
                        {{ dialogColor }}
                    </ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="backdrop" title="Click Outside">
                <template #description>
                    A click on the backdrop cancels by default. With <b>closeOnBackdrop: false</b> the dialog only shakes, so
                    a stray click does not throw away the user's answer; Odustani and Escape still cancel.
                </template>
                <DocsCodeExample eyebrow="Example" title="closeOnBackdrop" description="Click outside the dialog." language="typescript">{{ code.backdrop }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline color="warning" @click="demoBackdrop">Discard changes</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="checks" title="Checkboxes">
                <template #description>
                    <b>checks</b> adds checkboxes above the buttons. A <b>required</b> one keeps Potvrdi disabled until it is
                    checked (a confirmation such as "I understand"). A <b>model</b> ref receives the final state when the
                    dialog is confirmed, so the answer stays a plain boolean / value.
                </template>
                <DocsCodeExample eyebrow="Example" title="checks" description="A required confirmation and an optional setting." language="typescript">{{ code.checks }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim outline color="confirm" @click="demoChecks">Publish theme</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="remember" title="Don't Ask Again">
                <template #description>
                    <b>remember</b> takes an id and adds a <b>Ne pitaj ponovno</b> checkbox. When the user checks it and
                    confirms, the answer is saved in localStorage under that id (true for confirm, the value for choice and
                    prompt); later calls with the same id resolve it at once without showing the dialog. Cancelling saves
                    nothing. <b>forgetDialog(id)</b> asks again, <b>rememberedDialogs()</b> lists the saved ids.
                </template>
                <DocsCodeExample eyebrow="Example" title="remember" description="Confirm with the box checked, then open it again." language="typescript">{{ code.remember }}</DocsCodeExample>
                <div class="flex flex-wrap items-center gap-3">
                    <ButtonsButton slim outline @click="demoRemember">Close editor</ButtonsButton>
                    <ButtonsButton slim outline color="neutral" :disabled="!rememberedIds.includes('docs-demo-close-editor')" @click="demoForget">
                        Forget answer
                    </ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ result }}</span>
                </div>
                <p class="text-xs opacity-60">Saved ids: {{ rememberedIds.length ? rememberedIds.join(', ') : 'none' }}</p>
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
                    <li><b>role="dialog"</b> (<b>alertdialog</b> with color error), <b>aria-modal</b>, labelled by the title and described by the message.</li>
                    <li>Focus moves in (input, the preselected choice or else the dialog itself, Odustani for color error, else Potvrdi), Tab stays inside, and focus returns to the button that opened it.</li>
                    <li>Escape cancels; Enter confirms (not while the input is invalid); choices are a native radio group (arrow keys select). Validation errors are announced (<b>role="alert"</b>).</li>
                    <li>Messages are plain text with [highlights]; the type is shown by colour and icon.</li>
                    <li>Extra checkboxes are native checkboxes in the tab order; a required one is marked as required.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Compose a dialog and open it.</template>
                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsHelpersInputWrapper slim label="Kind" class="col-span-2">
                                <template #input><ButtonsTabs v-model="playKind" :tabs="['confirm', 'prompt', 'choice']" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsText v-model="playTitle" slim name="dialogTitle" label="Title" class="col-span-2"/>
                            <InputsTextArea v-model="playMessage" slim name="dialogMessage" label="Message" :height="64" :maxlength="200" class="col-span-2"/>
                            <InputsText v-model="playConfirm" slim name="dialogConfirm" label="Confirm text"/>
                            <InputsText v-model="playCancel" slim name="dialogCancel" label="Cancel text"/>
                            <InputsHelpersInputWrapper slim label="Color" class="col-span-2">
                                <template #input><ButtonsTabs v-model="playColor" :tabs="dialogColors" slim wrap/></template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox v-model="playBackdrop" slim name="dialogBackdrop" label="Close on backdrop"/>
                            <InputsCheckBox v-model="playRequired" slim name="dialogRequired" label="Required check"/>
                            <InputsCheckBox v-model="playRemember" slim name="dialogRemember" label="Don't ask again"/>
                            <ButtonsButton slim outline color="neutral" class="col-span-2"
                                :disabled="!rememberedIds.includes('docs-demo-playground')"
                                @click="forgetDialog('docs-demo-playground'); refreshRemembered()">
                                Forget playground answer
                            </ButtonsButton>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Result" body-class="flex-center flex-col gap-3 grow">
                        <ButtonsButton slim :color="playColor" @click="playOpen">Open dialog</ButtonsButton>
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

            <DocsArticleSection id="form-fields" title="Form Fields">
                <template #description>One entry of formDialog's fields (DialogField); formDialog takes the ConfirmOptions too.</template>
                <DocsPropsTable :rows="documentedFieldOptions" title="DialogField"/>
            </DocsArticleSection>

            <DocsArticleSection id="check-options" title="Checkbox Options">
                <template #description>One entry of checks (DialogCheck).</template>
                <DocsPropsTable :rows="documentedCheckOptions" title="DialogCheck"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
