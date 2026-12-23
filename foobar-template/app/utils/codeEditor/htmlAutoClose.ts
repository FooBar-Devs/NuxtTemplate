// Closing tags for the code editor: typing the > of an opening tag adds its closing tag after the cursor

// elements that have no closing tag
const VOID_ELEMENTS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
// the opening tag that ends the text: <name, then attributes (quoted values may hold > and /), then >
const OPENING_TAG = /<([A-Za-z][\w:.-]*)(?:\s(?:[^<>"']|"[^"]*"|'[^']*')*)?>$/;
// how far back a tag can start (attributes over several lines)
const LOOK_BACK = 2000;

// Finds the closing tag for the opening tag the text before the cursor ends with, or null (no tag, a void element, a
// self-closing tag, or the closing tag already follows right after the cursor)
export function closingTagFor(before: string, after = ''): string | null {
    const match = OPENING_TAG.exec(before.slice(-LOOK_BACK));
    if (!match) return null;
    const name = match[1]!;
    if (match[0].endsWith('/>') || VOID_ELEMENTS.has(name.toLowerCase())) return null;
    const closing = `</${name}>`;
    if (after.startsWith(closing)) return null;
    return closing;
}
