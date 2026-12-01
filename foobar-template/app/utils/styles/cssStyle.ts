// Helpers for reading and editing inline CSS style strings (e.g. theme image styles)
// while keeping every declaration the editor does not know about.

// Ordered list of [property, value] pairs
export type CssDeclarations = Array<[string, string]>;

// Parses "width: 50%; filter: blur(4px);" into ordered declarations
export const parseCssStyle = (style: string): CssDeclarations => {
    const declarations: CssDeclarations = [];
    const source = (style ?? '').replace(/\/\*[\s\S]*?\*\//g, '');

    let depth = 0;
    let quote = '';
    let start = 0;

    const push = (segment: string) => {
        const colon = segment.indexOf(':');
        if (colon === -1) return;
        const property = segment.slice(0, colon).trim().toLowerCase();
        const value = segment.slice(colon + 1).trim();
        if (property && value) declarations.push([property, value]);
    };

    for (let i = 0; i < source.length; i++) {
        const char = source[i];
        if (quote) {
            if (char === quote) quote = '';
            continue;
        }
        if (char === '"' || char === "'") quote = char;
        else if (char === '(') depth++;
        else if (char === ')') depth = Math.max(0, depth - 1);
        else if (char === ';' && depth === 0) {
            push(source.slice(start, i));
            start = i + 1;
        }
    }
    push(source.slice(start));

    return declarations;
};

// Serializes declarations back into the multi-line format used by themes
export const serializeCssStyle = (declarations: CssDeclarations): string =>
    declarations.map(([property, value]) => `${property}: ${value};`).join('\n') + (declarations.length ? '\n' : '');

// Returns the last value set for a property, or an empty string
export const getCssValue = (declarations: CssDeclarations, property: string): string => {
    for (let i = declarations.length - 1; i >= 0; i--) {
        const declaration = declarations[i];
        if (declaration && declaration[0] === property) return declaration[1];
    }
    return '';
};

// Sets a property in place (keeping its position), appends it, or removes it when value is empty
export const setCssValue = (declarations: CssDeclarations, property: string, value: string | null) => {
    const index = declarations.findIndex(([p]) => p === property);

    // drop duplicates, keep the first position
    for (let i = declarations.length - 1; i > index; i--) {
        if (declarations[i]?.[0] === property) declarations.splice(i, 1);
    }

    if (value == null || value === '') {
        if (index !== -1) declarations.splice(index, 1);
    } else if (index !== -1) {
        declarations[index] = [property, value];
    } else {
        declarations.push([property, value]);
    }
};

// Splits a function list such as "translate(-50%, -50%) rotate(4deg)" into its functions
export const splitCssFunctions = (value: string): string[] =>
    value.match(/[\w-]+\((?:[^()]|\([^()]*\))*\)/g) ?? [];
