// Confirm, prompt and choice dialogs (AppPromptDialog in app.vue). Exports are global (auto-imported).
//
//     if (await confirmDialog({ title: 'Izbrisati temu?', message: 'Tema [Ocean] bit će trajno izbrisana.', danger: true })) ...
//     const name = await promptDialog({ title: 'Preimenuj temu', defaultValue: theme.name, validate: (v) => !!v.trim() || 'Naziv je obavezan' });
//     if (name !== null) ...
//     const format = await choiceDialog({ title: 'Izvoz teme', choices: [{ value: 'json', label: 'JSON', description: 'Za ponovni uvoz' }, { value: 'css', label: 'CSS' }] });
//     if (format) ...   (select one, then Potvrdi; null when cancelled: Escape, Odustani or a click outside)
//
// [text] in a message is highlighted; messages are rendered as text, never as HTML.
// Requests are queued: a second dialog waits until the first one is answered.

// #region TYPES

    export type ConfirmOptions = {
        title: string;
        message?: string;           // supports [highlights]
        confirmText?: string;       // default 'Potvrdi'
        cancelText?: string;        // default 'Odustani'
        danger?: boolean;           // destructive: error colours, warning icon, focus starts on cancel
        icon?: string;              // Tabler icon in the header (default per kind)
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

    function enqueue(kind: PromptRequest['kind'], options: PromptRequest['options']) {
        return new Promise<boolean | string | null>((resolve) => {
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

    // AppPromptDialog: confirmed (with the input value for a prompt, the chosen value for a choice) or cancelled
    export function answerPrompt(confirmed: boolean, value = '') {
        const request = current.value;
        if (!request) return;
        current.value = null;
        request.resolve(request.kind === 'confirm' ? confirmed : (confirmed ? value : null));
        if (queue.length) setTimeout(showNext, GAP_MS);
    }

// #endregion
