// Confirm, prompt and choice dialogs (AppPromptDialog in app.vue). Exports are global (auto-imported).
//
//     if (await confirmDialog({ title: 'Izbrisati temu?', message: 'Tema [Ocean] bit će trajno izbrisana.', color: 'error' })) ...
//     const name = await promptDialog({ title: 'Preimenuj temu', defaultValue: theme.name, validate: (v) => !!v.trim() || 'Naziv je obavezan' });
//     if (name !== null) ...
//     const format = await choiceDialog({ title: 'Izvoz teme', choices: [{ value: 'json', label: 'JSON', description: 'Za ponovni uvoz' }, { value: 'css', label: 'CSS' }] });
//     if (format) ...   (select one, then Potvrdi; null when cancelled: Escape, Odustani or a click outside)
//     await confirmDialog({ title: 'Objaviti temu?', color: 'confirm', closeOnBackdrop: false,
//         checks: [{ label: 'Pročitao sam pravila', required: true }, { label: 'Obavijesti pratitelje', model: notify }],
//         remember: 'publish-theme' });   // "Ne pitaj ponovno": the confirmed answer is saved under this id
//
// [text] in a message is highlighted; messages are rendered as text, never as HTML.
// Requests are queued: a second dialog waits until the first one is answered.

// #region TYPES

    // the button colours (ButtonsButton): icon, [highlights] and the confirm button use it
    export type DialogColor = 'primary' | 'secondary' | 'confirm' | 'warning' | 'error' | 'neutral';

    // an extra checkbox above the buttons
    export type DialogCheck = {
        label: string;
        description?: string;       // a short line under the label
        value?: boolean;            // initially checked (default false)
        required?: boolean;         // must be checked before confirming (e.g. "I understand this can not be undone")
        model?: Ref<boolean>;       // receives the final state when the dialog is confirmed (unchanged when cancelled)
    };

    export type ConfirmOptions = {
        title: string;
        message?: string;           // supports [highlights]
        confirmText?: string;       // default 'Potvrdi'
        cancelText?: string;        // default 'Odustani'
        color?: DialogColor;        // default 'primary'; 'error' is destructive: warning icon, alertdialog, focus starts on cancel
        icon?: string;              // Tabler icon in the header (default per kind and colour)
        closeOnBackdrop?: boolean;  // a click outside cancels (default true); false: the dialog only nudges
        checks?: DialogCheck[];     // extra checkboxes, in this order
        remember?: string;          // id: adds "Ne pitaj ponovno"; when it is checked and the dialog confirmed, the answer
                                    // is saved under this id and later calls resolve it at once without showing (forgetDialog)
        rememberText?: string;      // label of that checkbox (default 'Ne pitaj ponovno' / "Don't ask again")
    };

    export type PromptOptions = ConfirmOptions & {
        label?: string;             // input label
        defaultValue?: string;      // prefilled (e.g. the current name)
        placeholder?: string;
        maxlength?: number;         // default 64
        type?: 'text' | 'email' | 'url' | 'password' | 'search';
        validate?: (value: string) => string | true; // error message, or true when valid (confirm is disabled while invalid)
    };

    export type DialogChoice<T extends string = string> = {
        value: T;
        label: string;
        description?: string;       // a short line under the label: what this answer does
        icon?: string;              // Tabler icon in front of the label
    };

    export type ChoiceOptions<T extends string = string> = ConfirmOptions & {
        choices: DialogChoice<T>[];  // one radio option each, in this order; select one, then confirm
        defaultValue?: T;            // optional: preselected (Potvrdi works right away); none by default
    };

    // extra state of an answered dialog (AppPromptDialog ⇒ answerPrompt)
    export type PromptAnswerExtras = {
        checks?: boolean[];         // final state of options.checks, same order
        remember?: boolean;         // "Ne pitaj ponovno" was checked
    };

    export type PromptRequest = {
        id: number;
        kind: 'confirm' | 'prompt' | 'choice';
        options: PromptOptions & { choices?: DialogChoice[] };
        resolve: (value: boolean | string | null) => void;
    };

// #endregion

// #region STATE

    // waiting requests; the first one is shown
    const queue: PromptRequest[] = [];
    const current = shallowRef<PromptRequest | null>(null);
    let nextId = 1;

    // gap between queued dialogs: the first fades out before the next one opens (blur-fade, 250 ms)
    const GAP_MS = 300;

    function showNext() {
        if (current.value || !queue.length) return;
        current.value = queue.shift()!;
    }

    // answers saved with "Ne pitaj ponovno", by remember id (created on first use; persisted in localStorage)
    let rememberedAnswers: Ref<Record<string, boolean | string>> | null = null;
    const remembered = () => rememberedAnswers ??= useLocalStorage<Record<string, boolean | string>>('dialog-remembered', {});

    // the saved answer for a request, when it is still a valid answer (a removed choice is asked again)
    function rememberedAnswer(kind: PromptRequest['kind'], options: PromptRequest['options']) {
        if (!options.remember || !(options.remember in remembered().value)) return undefined;
        const answer = remembered().value[options.remember]!;
        if (kind === 'confirm') return answer === true ? true : undefined;
        if (typeof answer !== 'string') return undefined;
        if (kind === 'choice' && !options.choices?.some((choice) => choice.value === answer)) return undefined;
        return answer;
    }

    function enqueue(kind: PromptRequest['kind'], options: PromptRequest['options']) {
        return new Promise<boolean | string | null>((resolve) => {
            const saved = rememberedAnswer(kind, options);
            if (saved !== undefined) return resolve(saved);
            queue.push({ id: nextId++, kind, options, resolve });
            showNext();
        });
    }

// #endregion

// #region API

    // the dialog shown now (read-only; answer it with answerPrompt)
    export const activePrompt = readonly(current);

    // yes / no question: true when confirmed
    export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
        return enqueue('confirm', options) as Promise<boolean>;
    }

    // asks for a text: the value when confirmed, null when cancelled
    export function promptDialog(options: PromptOptions): Promise<string | null> {
        return enqueue('prompt', options) as Promise<string | null>;
    }

    // one of several answers (select, then confirm): the selected value, null when cancelled
    export function choiceDialog<T extends string>(options: ChoiceOptions<T>): Promise<T | null> {
        return enqueue('choice', options) as Promise<T | null>;
    }

    // forgets the answers saved with "Ne pitaj ponovno": one id, or all of them
    export function forgetDialog(id?: string) {
        if (id === undefined) return void (remembered().value = {});
        const { [id]: _forgotten, ...rest } = remembered().value;
        remembered().value = rest;
    }

    // ids that have a saved answer (e.g. to list them in the settings)
    export function rememberedDialogs(): string[] {
        return Object.keys(remembered().value);
    }

    // AppPromptDialog: confirmed (with the input value for a prompt, the chosen value for a choice) or cancelled;
    // extras carry the checkboxes: the models are written and the answer is remembered only when confirmed
    export function answerPrompt(confirmed: boolean, value = '', extras: PromptAnswerExtras = {}) {
        const request = current.value;
        if (!request) return;
        current.value = null;
        if (confirmed) {
            request.options.checks?.forEach((check, index) => {
                if (check.model) check.model.value = extras.checks?.[index] ?? !!check.value;
            });
            if (request.options.remember && extras.remember) {
                remembered().value = { ...remembered().value, [request.options.remember]: request.kind === 'confirm' ? true : value };
            }
        }
        request.resolve(request.kind === 'confirm' ? confirmed : (confirmed ? value : null));
        if (queue.length) setTimeout(showNext, GAP_MS);
    }

// #endregion
