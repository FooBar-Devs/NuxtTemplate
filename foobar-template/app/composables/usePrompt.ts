// Confirm and prompt dialogs (AppPromptDialog in app.vue). Exports are global (auto-imported).
//
//     if (await confirmDialog({ title: 'Izbrisati temu?', message: 'Tema [Ocean] bit će trajno izbrisana.', danger: true })) ...
//     const name = await promptDialog({ title: 'Preimenuj temu', defaultValue: theme.name, validate: (v) => !!v.trim() || 'Naziv je obavezan' });
//     if (name !== null) ...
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

    export type PromptRequest = {
        id: number;
        kind: 'confirm' | 'prompt';
        options: PromptOptions;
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

    function enqueue(kind: PromptRequest['kind'], options: PromptOptions) {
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

    // AppPromptDialog: confirmed (with the input value for a prompt) or cancelled
    export function answerPrompt(confirmed: boolean, value = '') {
        const request = current.value;
        if (!request) return;
        current.value = null;
        request.resolve(request.kind === 'prompt' ? (confirmed ? value : null) : confirmed);
        if (queue.length) setTimeout(showNext, GAP_MS);
    }

// #endregion
