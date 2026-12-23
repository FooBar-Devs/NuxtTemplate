// Markdown formatting of a textarea selection (InputsMarkdownEditor toolbar). Pure: takes the text and the selection,
// returns the new text and the selection to restore, so it can be tested without the DOM.

export type MarkdownFormat =
    | 'bold' | 'italic' | 'strikethrough' | 'code' | 'link'
    | 'heading1' | 'heading2' | 'heading3' | 'quote'
    | 'bulletList' | 'numberedList'
    | 'divider' | 'codeBlock' | 'table';

export interface MarkdownEdit {
    text: string;            // the whole new text
    selectionStart: number;  // selection to restore after the edit
    selectionEnd: number;
}

export interface MarkdownFormatTexts {
    placeholder: string;     // inserted (and selected) when wrapping an empty selection, e.g. "tekst"
    linkUrl: string;         // inserted (and selected) as the link target, e.g. "https://"
    column?: string;         // header of a new table's columns ("Stupac" -> "Stupac 1", "Stupac 2")
}

const WRAP_MARKERS: Partial<Record<MarkdownFormat, string>> = { bold: '**', italic: '_', strikethrough: '~~', code: '`' };
const LINE_PREFIXES: Partial<Record<MarkdownFormat, string>> = { heading1: '# ', heading2: '## ', heading3: '### ', quote: '> ' };
const HEADING = /^#{1,6}\s/;
const QUOTE = /^>\s?/;

// Wraps the selection in a marker; an already wrapped selection is unwrapped (toggle)
function wrapSelection(text: string, start: number, end: number, marker: string, placeholder: string): MarkdownEdit {
    const before = text.slice(0, start);
    const after = text.slice(end);
    const selected = text.slice(start, end);

    // markers right outside the selection: remove them
    if (before.endsWith(marker) && after.startsWith(marker)) {
        const newText = before.slice(0, -marker.length) + selected + after.slice(marker.length);
        return { text: newText, selectionStart: start - marker.length, selectionEnd: end - marker.length };
    }

    const inner = selected || placeholder;
    return {
        text: before + marker + inner + marker + after,
        selectionStart: start + marker.length,
        selectionEnd: start + marker.length + inner.length,
    };
}

// Wraps a multi-line selection in a fenced code block
function fenceSelection(text: string, start: number, end: number, placeholder = ''): MarkdownEdit {
    const before = text.slice(0, start);
    const after = text.slice(end);
    const selected = text.slice(start, end) || placeholder;
    const fence = selected.includes('```') ? '````' : '```';

    // the fences sit on their own lines
    const open = `${before && !before.endsWith('\n') ? '\n' : ''}${fence}\n`;
    const close = `\n${fence}${after && !after.startsWith('\n') ? '\n' : ''}`;
    return {
        text: before + open + selected + close + after,
        selectionStart: start + open.length,
        selectionEnd: start + open.length + selected.length,
    };
}

// Gives every selected line a heading or quote prefix; lines that all have it lose it (toggle), another heading level is replaced
function prefixBlockLines(text: string, start: number, end: number, prefix: string): MarkdownEdit {
    const { lineStart, lineEnd, lines } = selectedLines(text, start, end);
    const pattern = prefix.startsWith('#') ? HEADING : QUOTE;
    const remove = lines.every((line) => line.startsWith(prefix));
    const changed = lines.map((line) => {
        const bare = line.replace(pattern, '');
        return remove ? bare : `${prefix}${bare}`;
    }).join('\n');
    return { text: text.slice(0, lineStart) + changed + text.slice(lineEnd), selectionStart: lineStart, selectionEnd: lineStart + changed.length };
}

// The whole lines the selection touches
function selectedLines(text: string, start: number, end: number) {
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const nextBreak = text.indexOf('\n', end);
    const lineEnd = nextBreak === -1 ? text.length : nextBreak;
    return { lineStart, lineEnd, lines: text.slice(lineStart, lineEnd).split('\n') };
}

// Puts a block (divider, table) in place of the selection, with blank lines around it; selects [selectFrom, selectTo) of the block
function insertBlock(text: string, start: number, end: number, block: string, selectFrom = block.length, selectTo = selectFrom): MarkdownEdit {
    const before = text.slice(0, start).replace(/\s*$/, '');
    const after = text.slice(end).replace(/^\s*/, '');
    const head = before ? `${before}\n\n` : '';
    return {
        text: `${head}${block}${after ? `\n\n${after}` : '\n'}`,
        selectionStart: head.length + selectFrom,
        selectionEnd: head.length + selectTo,
    };
}

// A new table with two columns, the first header selected
function tableBlock(text: string, start: number, end: number, column: string): MarkdownEdit {
    const first = `${column} 1`;
    const block = `| ${first} | ${column} 2 |\n| --- | --- |\n|  |  |`;
    return insertBlock(text, start, end, block, 2, 2 + first.length);
}

// Prefixes every selected line with a list marker; lines that all have it already lose it (toggle)
function prefixLines(text: string, start: number, end: number, numbered: boolean): MarkdownEdit {
    const { lineStart, lineEnd, lines } = selectedLines(text, start, end);

    const pattern = numbered ? /^\d+\.\s/ : /^[-*+]\s/;
    const remove = lines.every((line) => pattern.test(line));
    const changed = lines.map((line, index) => remove
        ? line.replace(pattern, '')
        : `${numbered ? `${index + 1}. ` : '- '}${line}`).join('\n');

    return {
        text: text.slice(0, lineStart) + changed + text.slice(lineEnd),
        selectionStart: lineStart,
        selectionEnd: lineStart + changed.length,
    };
}

// Turns the selection into a link and selects the URL, so it can be typed over
function linkSelection(text: string, start: number, end: number, texts: MarkdownFormatTexts): MarkdownEdit {
    const label = text.slice(start, end) || texts.placeholder;
    const head = `[${label}](`;
    return {
        text: `${text.slice(0, start)}${head}${texts.linkUrl})${text.slice(end)}`,
        selectionStart: start + head.length,
        selectionEnd: start + head.length + texts.linkUrl.length,
    };
}

// Applies a toolbar format to the selection [start, end) of the text
export function applyMarkdownFormat(text: string, start: number, end: number, format: MarkdownFormat, texts: MarkdownFormatTexts): MarkdownEdit {
    const from = Math.max(0, Math.min(start, end, text.length));
    const to = Math.min(text.length, Math.max(start, end));

    const prefix = LINE_PREFIXES[format];
    if (prefix) return prefixBlockLines(text, from, to, prefix);
    if (format === 'bulletList' || format === 'numberedList') return prefixLines(text, from, to, format === 'numberedList');
    if (format === 'link') return linkSelection(text, from, to, texts);
    if (format === 'divider') return insertBlock(text, from, to, '---');
    if (format === 'table') return tableBlock(text, from, to, texts.column ?? 'Column');
    if (format === 'codeBlock' || (format === 'code' && text.slice(from, to).includes('\n'))) return fenceSelection(text, from, to, texts.placeholder);
    return wrapSelection(text, from, to, WRAP_MARKERS[format] ?? '', texts.placeholder);
}
