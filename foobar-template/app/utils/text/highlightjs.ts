import hljs from 'highlight.js/lib/core';

// Import languages you want to use
import javascript from 'highlight.js/lib/languages/javascript';
import c from 'highlight.js/lib/languages/c';
import xml from 'highlight.js/lib/languages/xml';
import json from 'highlight.js/lib/languages/json';
import css from 'highlight.js/lib/languages/css';
import markdown from 'highlight.js/lib/languages/markdown';

// Register languages
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('c', c);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('markdown', markdown);

// a highlighted part of a piece of code: [from, to) in its text, with the hljs classes around it
export interface HighlightRange {
    from: number;
    to: number;
    className: string;
}

// code block language names -> registered hljs languages
const LANGUAGE_ALIASES: Record<string, string> = {
    js: 'javascript', javascript: 'javascript', html: 'html', xml: 'xml', css: 'css', json: 'json', c: 'c', md: 'markdown', markdown: 'markdown',
};

// Highlights code (in the given language, or a detected one) and returns the coloured ranges of its text, for editors
// that colour text in place (ProseMirror decorations) instead of replacing it with hljs' HTML
export function highlightRanges(code: string, language?: string | null): HighlightRange[] {
    if (!code) return [];
    const known = language ? LANGUAGE_ALIASES[language.toLowerCase()] : undefined;
    if (language && !known) return []; // a language we do not have: leave it plain
    const html = known ? hljs.highlight(code, { language: known, ignoreIllegals: true }).value : hljs.highlightAuto(code).value;

    const template = document.createElement('template');
    template.innerHTML = html;
    const ranges: HighlightRange[] = [];
    let offset = 0;

    // walks the spans, the classes of every enclosing span apply to a text
    const walk = (node: Node, classes: string[]) => {
        for (const child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
                const length = child.textContent?.length ?? 0;
                if (classes.length && length) ranges.push({ from: offset, to: offset + length, className: classes.join(' ') });
                offset += length;
            } else if (child instanceof HTMLElement) {
                walk(child, child.className ? [...classes, child.className] : classes);
            }
        }
    };
    walk(template.content, []);
    return ranges;
}

export function highlight(markdown: HTMLElement): void {
    markdown.querySelectorAll('pre code').forEach((el) => {
        const codeElement = el as HTMLElement;
        hljs.highlightElement(codeElement);
    });
}

export async function applyCopyCode(): Promise<void> {
    await wait(0.1);
    // Get all code elements
    const codeBlocks = document.querySelectorAll<HTMLPreElement>('pre > code');
    
    // Function to copy code
    function copyCode(event: MouseEvent): void {
        const target = event.target as HTMLElement;

        if (target && target.nextElementSibling) {
            const code = (target.nextElementSibling as HTMLElement).textContent?.trim() || '';
            navigator.clipboard.writeText(code);

            // Change icon color and text to indicate successful copy
            target.textContent = '✅Kôd kopiran!'; // Change icon to checkmark
            target.style.color = 'green'; // Change color to green

            // Reset icon after a short delay
            setTimeout(() => {
                target.textContent = '📋Kopiraj kôd'; // Reset icon to clipboard
                target.style.color = '#999'; // Reset color
            }, 1000);
        }
    }

    // Loop through each code block and add copy icon
    codeBlocks.forEach((codeBlock) => {
        // every Markdown on the page calls this: a block that already has its icon keeps the one
        if (codeBlock.parentNode?.nodeName === 'PRE' && !codeBlock.previousElementSibling?.hasAttribute('data-copy-code')) {
            // Create copy icon element
            const copyIcon = document.createElement('div');
            copyIcon.innerHTML = `📋Kopiraj kôd`;
            copyIcon.setAttribute('data-copy-code', '');

            // Style the icon
            copyIcon.style.cursor = 'pointer';
            copyIcon.style.position = 'absolute';
            copyIcon.style.top = '5px';
            copyIcon.style.right = '5px';
            copyIcon.style.color = '#999';

            // Attach click event to copy icon
            copyIcon.addEventListener('click', copyCode);

            // Ensure the parent is relatively positioned
            const parent = codeBlock.parentNode as HTMLElement;
            parent.style.position = 'relative';

            // Append the icon to the parent of the code block
            parent.insertBefore(copyIcon, codeBlock);
        }
    });
}