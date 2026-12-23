// Milkdown plugins of InputsMarkdownEditor's visual view:
//   - textColor: coloured text, kept in Markdown as <span class="md-color-…">…</span> (markdownColors.ts)
//   - a view of raw HTML that shows its sanitized result (styles, video…) instead of the source text
//   - code block syntax colouring with the app's highlight.js (the same colours as the preview)
import { editorViewCtx } from '@milkdown/kit/core';
import type { Ctx } from '@milkdown/kit/ctx';
import { htmlSchema } from '@milkdown/kit/preset/commonmark';
import type { RemarkPluginRaw } from '@milkdown/kit/transformer';
import type { Node as ProseNode } from '@milkdown/kit/prose/model';
import { Plugin, PluginKey } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view';
import { $markSchema, $prose, $remark, $view } from '@milkdown/kit/utils';
import type { ColorTreeNode, MarkdownTextColor } from './markdownColors';

// the parts of remark-stringify's state the colour handler uses
interface PhrasingState {
    containerPhrasing: (node: ColorTreeNode, info: { before: string; after: string }) => string;
}
type Handler = (node: ColorTreeNode, parent: unknown, state: PhrasingState) => string;
interface ProcessorData { toMarkdownExtensions?: Array<{ handlers: Record<string, Handler> }> }

// tags whose HTML is a block (shown on its own line in the editor)
const BLOCK_HTML = /^\s*<(div|p|table|video|iframe|figure|section|blockquote|pre|ul|ol|h[1-6]|hr|details)\b/i;

// remark: colour spans <-> textColor nodes (parse joins the tags, stringify writes them back)
// (unified's plugin type does not know the handler data, hence the cast)
function textColorPlugin(this: { data: () => ProcessorData }) {
    const data = this.data();
    (data.toMarkdownExtensions ??= []).push({
        handlers: {
            textColor: (node, _parent, state) =>
                `${colorOpenTag(node.color as MarkdownTextColor)}${state.containerPhrasing(node, { before: '>', after: '<' })}</span>`,
        },
    });
    return (tree: ColorTreeNode) => {
        const paired = pairColorSpans(tree);
        tree.children = paired.children;
    };
}
export const remarkTextColor = $remark('remarkTextColor', () => textColorPlugin as unknown as RemarkPluginRaw<unknown>);

// the mark: <span class="md-color-…" data-color="…"> in the editor
export const textColorSchema = $markSchema('textColor', () => ({
    attrs: { color: { default: 'primary', validate: 'string' } },
    parseDOM: [{
        tag: 'span[data-color]',
        getAttrs: (dom) => ({ color: (dom as HTMLElement).dataset.color ?? 'primary' }),
    }],
    toDOM: (mark) => ['span', { class: `md-color-${mark.attrs.color}`, 'data-color': mark.attrs.color }, 0],
    parseMarkdown: {
        match: (node) => node.type === 'textColor',
        runner: (state, node, markType) => {
            state.openMark(markType, { color: (node as unknown as ColorTreeNode).color });
            state.next(node.children);
            state.closeMark(markType);
        },
    },
    toMarkdown: {
        match: (mark) => mark.type.name === 'textColor',
        runner: (state, mark) => {
            state.withMark(mark, 'textColor', undefined, { color: mark.attrs.color });
        },
    },
}));

// Colours the selection (null removes the colour)
export function setTextColor(ctx: Ctx, color: MarkdownTextColor | null) {
    const view = ctx.get(editorViewCtx);
    const { from, to, empty } = view.state.selection;
    if (empty) return;
    const type = textColorSchema.type(ctx);
    let tr = view.state.tr.removeMark(from, to, type);
    if (color) tr = tr.addMark(from, to, type.create({ color }));
    view.dispatch(tr);
    view.focus();
}

// raw HTML shows what it renders to; a lone tag (nothing visible) shows its source as a small chip
export const htmlView = $view(htmlSchema.node, () => (node) => {
    const value = String(node.attrs.value ?? '');
    const dom = document.createElement('span');
    dom.contentEditable = 'false';
    dom.dataset.type = 'html';

    const html = sanitizeRichHtml(value);
    const probe = document.createElement('div');
    probe.innerHTML = html;
    const visible = !!probe.textContent?.trim() || !!probe.querySelector('img, video, iframe, hr, table');

    if (visible) {
        dom.className = BLOCK_HTML.test(value) ? 'md-html md-html-block' : 'md-html';
        dom.innerHTML = html;
    } else {
        dom.className = 'md-html md-html-tag';
        dom.textContent = value;
    }
    return { dom, ignoreMutation: () => true, stopEvent: () => false };
});

// Decorations colouring every code block of the document
function codeDecorations(doc: ProseNode): DecorationSet {
    const decorations: Decoration[] = [];
    doc.descendants((node, pos) => {
        if (node.type.name !== 'code_block') return true;
        for (const range of highlightRanges(node.textContent, node.attrs.language as string | null)) {
            decorations.push(Decoration.inline(pos + 1 + range.from, pos + 1 + range.to, { class: range.className }));
        }
        return false;
    });
    return DecorationSet.create(doc, decorations);
}

// code blocks coloured by highlight.js, recomputed when the document changes
const CODE_HIGHLIGHT_KEY = new PluginKey<DecorationSet>('codeHighlight');
export const codeHighlight = $prose(() => new Plugin<DecorationSet>({
    key: CODE_HIGHLIGHT_KEY,
    state: {
        init: (_config, state) => codeDecorations(state.doc),
        apply: (tr, decorations) => tr.docChanged ? codeDecorations(tr.doc) : decorations,
    },
    props: {
        decorations: (state) => CODE_HIGHLIGHT_KEY.getState(state),
    },
}));
