// Coloured text in Markdown (InputsMarkdownEditor): an HTML span with a theme colour class, written
// <span class="md-color-primary">text</span>. The classes (main.css) follow the theme and dark mode, and stay
// through sanitizeRichHtml. In the visual editor the opening and closing tags become one textColor node (mdast).

export const MARKDOWN_TEXT_COLORS = ['primary', 'secondary', 'confirm', 'warning', 'error'] as const;
export type MarkdownTextColor = typeof MARKDOWN_TEXT_COLORS[number];

const OPEN_TAG = /^<span class="md-color-([a-z]+)">$/;
const CLOSE_TAG = '</span>';

// The opening tag of a colour
export const colorOpenTag = (color: MarkdownTextColor) => `<span class="md-color-${color}">`;

// Whether a value is one of the colours
export const isMarkdownTextColor = (value: unknown): value is MarkdownTextColor =>
    typeof value === 'string' && (MARKDOWN_TEXT_COLORS as readonly string[]).includes(value);

// Colours [start, end) of the text; a selection already wrapped in a colour gets the new one, or loses it (null or the same colour)
export function applyMarkdownColor(text: string, start: number, end: number, color: MarkdownTextColor | null, placeholder: string) {
    const before = text.slice(0, start);
    const after = text.slice(end);
    const selected = text.slice(start, end);

    // already coloured: the tags right around the selection
    const open = before.match(/<span class="md-color-([a-z]+)">$/);
    if (open && after.startsWith(CLOSE_TAG)) {
        const outer = before.slice(0, -open[0].length);
        const rest = after.slice(CLOSE_TAG.length);
        if (!color || open[1] === color) return { text: outer + selected + rest, selectionStart: outer.length, selectionEnd: outer.length + selected.length };
        const tag = colorOpenTag(color);
        return { text: outer + tag + selected + CLOSE_TAG + rest, selectionStart: outer.length + tag.length, selectionEnd: outer.length + tag.length + selected.length };
    }
    if (!color) return { text, selectionStart: start, selectionEnd: end };

    const inner = selected || placeholder;
    const tag = colorOpenTag(color);
    return { text: before + tag + inner + CLOSE_TAG + after, selectionStart: start + tag.length, selectionEnd: start + tag.length + inner.length };
}

// mdast-like node (the parts this needs)
export interface ColorTreeNode {
    type: string;
    value?: string;
    color?: string;
    children?: ColorTreeNode[];
}

// Joins <span class="md-color-…">, the nodes after it and its </span> into one textColor node (nested spans too);
// a tag without its pair stays as it is. Walks the whole tree.
export function pairColorSpans(node: ColorTreeNode): ColorTreeNode {
    if (!node.children) return node;
    const children = node.children.map(pairColorSpans);
    const result: ColorTreeNode[] = [];

    for (let index = 0; index < children.length; index++) {
        const child = children[index]!;
        const open = child.type === 'html' ? child.value?.match(OPEN_TAG) : null;
        const color = open?.[1];
        if (!open || !isMarkdownTextColor(color)) { result.push(child); continue; }

        // the matching </span>: count other opening spans on the way
        let depth = 0;
        let close = -1;
        for (let next = index + 1; next < children.length; next++) {
            const value = children[next]!.type === 'html' ? children[next]!.value ?? '' : '';
            if (value.startsWith('<span')) depth++;
            if (value === CLOSE_TAG) {
                if (depth === 0) { close = next; break; }
                depth--;
            }
        }
        if (close === -1) { result.push(child); continue; }

        const inner = pairColorSpans({ type: 'root', children: children.slice(index + 1, close) }).children ?? [];
        result.push({ type: 'textColor', color, children: inner });
        index = close;
    }
    return { ...node, children: result };
}
