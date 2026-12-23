// Full HTML sanitizer (DOMPurify) for rendered Markdown that may contain HTML written by teachers: formatting, tables,
// images (also base64), inline styles, <video> and <iframe> embeds from YouTube / Vimeo only. Scripts, event handlers,
// forms and other frames are removed (only the read-only checkboxes of task lists stay); style declarations that load resources or leave the content box are dropped.
// (sanitizeHtml.ts is the small one for tooltips.)
import DOMPurify from 'dompurify';

// iframe sources that may be embedded (video players)
const ALLOWED_FRAME_SOURCES = [
    /^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i,
    /^https:\/\/player\.vimeo\.com\/video\//i,
];

const FRAME_ATTRIBUTES = ['allow', 'allowfullscreen', 'frameborder', 'referrerpolicy', 'loading'];

// style values that load resources or run code, and positions that could cover the app
const UNSAFE_STYLE_VALUE = /url\s*\(|expression\s*\(|javascript:|@import|image-set\s*\(/i;
const UNSAFE_POSITION = /^\s*position\s*:\s*(fixed|sticky)/i;

// Keeps the safe declarations of an inline style
export function cleanInlineStyle(style: string): string {
    return style.split(';')
        .map((declaration) => declaration.trim())
        .filter((declaration) => declaration.includes(':') && !UNSAFE_STYLE_VALUE.test(declaration) && !UNSAFE_POSITION.test(declaration))
        .join('; ');
}

let purifier: ReturnType<typeof DOMPurify> | null = null;

// Returns the configured DOMPurify instance (created once, with the iframe source check)
function getPurifier(): ReturnType<typeof DOMPurify> {
    if (purifier) return purifier;
    purifier = DOMPurify(window);

    // iframes only from the allowed players; everything else is dropped with the element
    purifier.addHook('uponSanitizeElement', (node, data) => {
        if (data.tagName !== 'iframe') return;
        const src = (node as Element).getAttribute('src') ?? '';
        if (!ALLOWED_FRAME_SOURCES.some((pattern) => pattern.test(src))) node.parentNode?.removeChild(node);
    });

    // inputs only as the checkboxes of a Markdown task list (- [x])
    purifier.addHook('uponSanitizeElement', (node, data) => {
        if (data.tagName === 'input' && (node as Element).getAttribute('type')?.toLowerCase() !== 'checkbox') node.parentNode?.removeChild(node);
    });

    purifier.addHook('uponSanitizeAttribute', (node, data) => {
        // heading anchors: DOMPurify drops ids that are also document properties ("title", "location"), which is harmless
        // on a heading (only images, forms and embeds become document properties) and would break links to it
        if (data.attrName === 'id' && /^H[1-6]$/.test(node.tagName)) data.forceKeepAttr = true;
        // inline styles: only the safe declarations stay
        if (data.attrName !== 'style') return;
        data.attrValue = cleanInlineStyle(data.attrValue);
        if (!data.attrValue) data.keepAttr = false;
    });

    // links that open a new tab can not reach back to the app
    purifier.addHook('afterSanitizeAttributes', (node) => {
        if (node.tagName === 'A' && node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener noreferrer');
        if (node.tagName === 'INPUT') node.setAttribute('disabled', '');
    });
    return purifier;
}

// Sanitizes rendered Markdown HTML (see the header for what stays)
export function sanitizeRichHtml(html: string): string {
    return getPurifier().sanitize(html, {
        USE_PROFILES: { html: true },
        ADD_TAGS: ['iframe'],
        ADD_ATTR: [...FRAME_ATTRIBUTES, 'target'],
        FORBID_TAGS: ['style', 'form', 'button', 'textarea', 'select'],
    });
}
