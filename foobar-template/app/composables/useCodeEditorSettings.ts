// The code editor (Monaco) settings the user changed, shared by every editor and kept in localStorage. Each editor has its
// own defaults (e.g. the Markdown editor wraps words); only what the user changed overrides them, and a reset brings the
// defaults back.
import type * as monaco from 'monaco-editor';

export type CodeEditorWhitespace = 'none' | 'boundary' | 'all';

export type CodeEditorSettings = {
    fontSize: number;               // px
    lineHeight: number;             // a multiple of the font size
    tabSize: number;
    insertSpaces: boolean;
    wordWrap: boolean;
    lineNumbers: boolean;
    minimap: boolean;
    renderWhitespace: CodeEditorWhitespace;
    indentGuides: boolean;
    folding: boolean;
    autoClose: boolean;             // closes brackets, quotes and HTML tags
    suggestions: boolean;           // suggestions while typing
    formatOnType: boolean;
    formatOnPaste: boolean;
};

export const CODE_EDITOR_DEFAULTS: CodeEditorSettings = {
    fontSize: 16, lineHeight: 1.5,
    tabSize: 2, insertSpaces: true,
    wordWrap: false, lineNumbers: true, minimap: false, renderWhitespace: 'none',
    indentGuides: true, folding: true,
    autoClose: true, suggestions: true, formatOnType: true, formatOnPaste: true,
};

export const CODE_EDITOR_LIMITS = {
    fontSize: { min: 10, max: 40 },
    lineHeight: { min: 1, max: 3 },
    tabSize: { min: 1, max: 8 },
} as const;

// the user's changes, the same for every editor
const changed = useLocalStorage<Partial<CodeEditorSettings>>('codeEditorSettings', {});

// Settings of one editor: its defaults with the user's changes on top, a setter and a reset
export function useCodeEditorSettings(defaults: () => Partial<CodeEditorSettings> = () => ({})) {
    const settings = computed<CodeEditorSettings>(() => ({ ...CODE_EDITOR_DEFAULTS, ...defaults(), ...changed.value }));
    const isChanged = computed(() => Object.keys(changed.value).length > 0);

    // Changes one setting for every editor
    function setSetting<K extends keyof CodeEditorSettings>(key: K, value: CodeEditorSettings[K]): void {
        changed.value = { ...changed.value, [key]: value };
    }

    // Forgets the user's changes (every editor goes back to its defaults)
    function resetSettings(): void {
        changed.value = {};
    }

    return { settings, isChanged, setSetting, resetSettings };
}

// The settings as Monaco options
export function codeEditorOptions(settings: CodeEditorSettings): monaco.editor.IEditorOptions & monaco.editor.IGlobalEditorOptions {
    return {
        fontSize: settings.fontSize,
        lineHeight: settings.lineHeight,
        tabSize: settings.tabSize,
        insertSpaces: settings.insertSpaces,
        wordWrap: settings.wordWrap ? 'on' : 'off',
        lineNumbers: settings.lineNumbers ? 'on' : 'off',
        minimap: { enabled: settings.minimap },
        renderWhitespace: settings.renderWhitespace,
        guides: { indentation: settings.indentGuides },
        stickyScroll: { enabled: false },   // fixed: Monaco turns it on by default
        bracketPairColorization: { enabled: true },
        folding: settings.folding,
        autoClosingBrackets: settings.autoClose ? 'languageDefined' : 'never',
        autoClosingQuotes: settings.autoClose ? 'languageDefined' : 'never',
        quickSuggestions: settings.suggestions,
        formatOnType: settings.formatOnType,
        formatOnPaste: settings.formatOnPaste,
    };
}
