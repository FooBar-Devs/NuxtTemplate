// Options for cleaning text typed, pasted or dropped into an input/textarea
export interface SanitizeOptions {
    allowedPattern?: RegExp | null;               // every character must match this (e.g. /[a-z]/i)
    sanitize?: ((value: string) => string) | null; // custom transform, runs after allowedPattern
    maxlength?: number;                            // cut to this length (-1 = no limit)
}

// Cleans a raw value according to the options
export function sanitizeText(value: string, { allowedPattern, sanitize, maxlength = -1 }: SanitizeOptions): string {
    let result = value;

    if (allowedPattern) {
        // drop the global/sticky flags so .test() has no lastIndex state between characters
        const pattern = new RegExp(allowedPattern.source, allowedPattern.flags.replace(/[gy]/g, ''));
        result = Array.from(result).filter((char) => pattern.test(char)).join('');
    }

    if (sanitize) result = sanitize(result);
    if (maxlength >= 0 && result.length > maxlength) result = result.slice(0, maxlength);

    return result;
}

// Sanitizes the element behind an input event and writes the result back, keeping the caret in place.
// Returns the clean value. Skips while an IME composition is running (call again on compositionend).
export function sanitizeInputEvent(event: Event, options: SanitizeOptions): string | null {
    const field = event.target as HTMLInputElement | HTMLTextAreaElement;
    if ((event as InputEvent).isComposing) return null;

    const raw = field.value;
    const clean = sanitizeText(raw, options);

    if (clean !== raw) {
        // move the caret back by the number of removed characters
        const caret = Math.max(0, (field.selectionStart ?? raw.length) - (raw.length - clean.length));
        field.value = clean;
        field.setSelectionRange?.(caret, caret);
    }

    return clean;
}
