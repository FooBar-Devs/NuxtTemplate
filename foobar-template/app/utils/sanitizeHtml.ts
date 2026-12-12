// Small allow-list HTML sanitizer for short, mostly trusted snippets (tooltips): formatting tags are kept, everything
// else is reduced to its text. Not a replacement for a full sanitizer (DOMPurify) on large, untrusted documents.
//
//     sanitizeHtml('Tema <b>Ocean</b><img src=x onerror=alert(1)>')   // 'Tema <b>Ocean</b>'

// kept tags (without attributes, except class and a safe style)
const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'SMALL', 'MARK', 'CODE', 'KBD', 'SUB', 'SUP', 'BR', 'SPAN', 'DIV', 'P']);
// removed with their content (the rest is unwrapped: its text stays)
const DROPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'NOSCRIPT', 'TEXTAREA', 'SELECT']);
// style values that could load resources or run code
const UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import/i;

const cache = new Map<string, string>();
const CACHE_SIZE = 200;

// Copies the allowed children of node into target: unknown tags are unwrapped, dangerous ones dropped with their content
function clean(node: Node, target: Node) {
    for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
            target.appendChild(document.createTextNode(child.textContent ?? ''));
            continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE) continue; // comments, processing instructions

        const element = child as Element;
        const tag = element.tagName.toUpperCase();
        if (DROPPED_TAGS.has(tag)) continue;

        if (!ALLOWED_TAGS.has(tag)) {
            clean(element, target); // unwrap: keep the (cleaned) content
            continue;
        }

        const copy = document.createElement(tag.toLowerCase());
        const className = element.getAttribute('class');
        if (className) copy.setAttribute('class', className);
        const style = element.getAttribute('style');
        if (style && !UNSAFE_STYLE.test(style)) copy.setAttribute('style', style);
        clean(element, copy);
        target.appendChild(copy);
    }
}

// Allowed formatting of this HTML snippet, everything else reduced to text (cached per input)
export function sanitizeHtml(html: string): string {
    if (!html) return '';
    if (!/[<&]/.test(html)) return html; // plain text: nothing to do
    if (typeof document === 'undefined') return html.replace(/<[^>]*>/g, ''); // no DOM (SSR): text only

    const cached = cache.get(html);
    if (cached !== undefined) return cached;

    // <template> content is inert: nothing in it loads or runs while it is parsed
    const template = document.createElement('template');
    template.innerHTML = html;
    const output = document.createElement('div');
    clean(template.content, output);
    const result = output.innerHTML;

    if (cache.size >= CACHE_SIZE) cache.delete(cache.keys().next().value!);
    cache.set(html, result);
    return result;
}
