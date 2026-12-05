// Command-line engine behind the debugger console (and the runner's "> command" mode).
//
// Syntax:   command [subcommand…] [args…] [--flag] [--key value | --key=value]
//           "quoted args" / 'single quotes', \ escapes, several statements separated by ;
//
// Commands are registered with registerConsoleCommand (the built-ins in utils/console/commands.ts on first use).
type Router = ReturnType<typeof useRouter>;

// #region TYPES
    export type ConsoleLineKind = 'input' | 'output' | 'info' | 'success' | 'warning' | 'error';

    export interface ConsoleContext {
        print: (value: unknown, kind?: ConsoleLineKind) => void;
        clear: () => void;
        router: Router;
    }

    export interface ConsoleArgs {
        positional: string[];                   // arguments without the flags
        flags: Record<string, string | true>;   // --flag (true), --key value, --key=value
        raw: string;                            // the statement as typed (after the command words)
    }

    export interface ConsoleCommand {
        name: string;
        description: string;
        usage?: string;                         // e.g. 'set <name>'
        aliases?: string[];
        sub?: ConsoleCommand[];                 // subcommands (theme set, theme list…)
        flags?: Record<string, 'string' | 'boolean'>; // string flags take the next word as their value
        complete?: (positional: string[], partial: string) => string[]; // candidates for the argument being typed (positional = the ones before it)
        run?: (args: ConsoleArgs, ctx: ConsoleContext) => unknown; // a returned value (not undefined) is printed
    }

// #endregion


// #region REGISTRY
    const registry = new Map<string, ConsoleCommand>();
    let builtInsLoaded = false;

    export function registerConsoleCommand(command: ConsoleCommand) {
        registry.set(command.name, command);
        return () => { registry.delete(command.name); };
    }

    export function consoleCommandList(): ConsoleCommand[] {
        if (!builtInsLoaded) {
            builtInsLoaded = true;
            builtInConsoleCommands().forEach((command) => { if (!registry.has(command.name)) registry.set(command.name, command); });
        }
        return [...registry.values()].sort((a, b) => a.name.localeCompare(b.name));
    }

    const findIn = (commands: ConsoleCommand[], word: string) =>
        commands.find((command) => command.name === word || command.aliases?.includes(word));
// #endregion


// #region PARSING
    type Token = { value: string; start: number };

    // splits a statement into words; quotes group, \ escapes. openQuote: the line ends inside quotes
    export function tokenizeCommand(line: string): { tokens: Token[]; trailingSpace: boolean; openQuote: boolean } {
        const tokens: Token[] = [];
        let current = '';
        let start = -1;
        let quote: '"' | "'" | null = null;

        for (let i = 0; i < line.length; i++) {
            const char = line[i]!;
            if (char === '\\' && quote !== "'" && i + 1 < line.length) {
                if (start === -1) start = i;
                current += line[++i];
                continue;
            }
            if (quote) {
                if (char === quote) quote = null;
                else current += char;
                continue;
            }
            if (char === '"' || char === "'") {
                if (start === -1) start = i;
                quote = char;
                continue;
            }
            if (/\s/.test(char)) {
                if (start !== -1) tokens.push({ value: current, start });
                current = '';
                start = -1;
                continue;
            }
            if (start === -1) start = i;
            current += char;
        }
        if (start !== -1) tokens.push({ value: current, start });
        return { tokens, trailingSpace: /\s$/.test(line) && !quote, openQuote: !!quote };
    }

    // splits a line into statements at ; outside quotes
    export function splitStatements(line: string): string[] {
        const statements: string[] = [];
        let quote: string | null = null;
        let from = 0;
        for (let i = 0; i < line.length; i++) {
            const char = line[i]!;
            if (char === '\\') { i++; continue; }
            if (quote) { if (char === quote) quote = null; continue; }
            if (char === '"' || char === "'") { quote = char; continue; }
            if (char === ';') { statements.push(line.slice(from, i)); from = i + 1; }
        }
        statements.push(line.slice(from));
        return statements.map((statement) => statement.trim()).filter(Boolean);
    }

    // walks command ⇒ subcommand as long as the words match
    function resolve(words: string[]): { command?: ConsoleCommand; path: string[]; rest: string[] } {
        let command = findIn(consoleCommandList(), words[0] ?? '');
        if (!command) return { path: [], rest: words };
        const path = [command.name];
        let i = 1;
        while (command.sub && i < words.length) {
            const sub = findIn(command.sub, words[i]!);
            if (!sub) break;
            command = sub;
            path.push(sub.name);
            i++;
        }
        return { command, path, rest: words.slice(i) };
    }

    function parseArgs(words: string[], command: ConsoleCommand): Omit<ConsoleArgs, 'raw'> {
        const positional: string[] = [];
        const flags: Record<string, string | true> = {};
        let onlyPositional = false;
        for (let i = 0; i < words.length; i++) {
            const word = words[i]!;
            if (onlyPositional || !word.startsWith('--') || word === '--') {
                if (word === '--' && !onlyPositional) { onlyPositional = true; continue; }
                positional.push(word);
                continue;
            }
            const [key, inline] = word.slice(2).split(/=(.*)/s);
            if (inline !== undefined) flags[key!] = inline;
            else if (command.flags?.[key!] === 'string' && i + 1 < words.length) flags[key!] = words[++i]!;
            else flags[key!] = true;
        }
        return { positional, flags };
    }

    // "true" ⇒ true, "42" ⇒ 42, '{"a":1}' ⇒ object, anything else stays a string
    export function parseConsoleValue(text: string): unknown {
        const trimmed = text.trim();
        if (trimmed === 'undefined') return undefined;
        try { return JSON.parse(trimmed); } catch { return text; }
    }
// #endregion


// #region RUN
    export function commandUsage(command: ConsoleCommand, path: string[]): string {
        const lines = [`${path.join(' ')}${command.usage ? ' ' + command.usage : ''}`, `  ${command.description}`];
        if (command.aliases?.length) lines.push(`  aliases: ${command.aliases.join(', ')}`);
        if (command.sub?.length) {
            const width = Math.max(...command.sub.map((sub) => (sub.name + (sub.usage ? ' ' + sub.usage : '')).length));
            lines.push('', ...command.sub.map((sub) => {
                const head = sub.name + (sub.usage ? ' ' + sub.usage : '');
                return `  ${head.padEnd(width)}   ${sub.description}`;
            }));
        }
        if (command.flags) lines.push('', `  flags: ${Object.entries(command.flags).map(([flag, type]) => `--${flag}${type === 'string' ? ' <value>' : ''}`).join(', ')}`);
        return lines.join('\n');
    }

    // runs every statement of a line in order; stops at the first error
    export async function runConsoleLine(line: string, ctx: ConsoleContext): Promise<boolean> {
        for (const statement of splitStatements(line)) {
            const { tokens, openQuote } = tokenizeCommand(statement);
            if (openQuote) { ctx.print('Unclosed quote.', 'error'); return false; }
            const words = tokens.map((token) => token.value);
            const { command, path, rest } = resolve(words);

            if (!command) {
                ctx.print(`Unknown command: ${words[0]}. Type help for the list.`, 'error');
                return false;
            }
            if (!command.run) {
                // a group: unknown or missing subcommand
                if (rest.length) ctx.print(`Unknown subcommand: ${path.join(' ')} ${rest[0]}`, 'error');
                ctx.print(commandUsage(command, path), 'info');
                if (rest.length) return false;
                continue;
            }

            try {
                const consumed = tokens[path.length]?.start;
                const raw = consumed === undefined ? '' : statement.slice(consumed);
                const result = await command.run({ ...parseArgs(rest, command), raw }, ctx);
                if (result !== undefined) ctx.print(result);
            } catch (error) {
                ctx.print(error instanceof Error ? error.message : String(error), 'error');
                return false;
            }
        }
        return true;
    }
// #endregion


// #region COMPLETION
    const quoteIfNeeded = (word: string) => /[\s"';\\]/.test(word) ? `"${word.replace(/(["\\])/g, '\\$1')}"` : word;

    function commonPrefix(words: string[]) {
        if (!words.length) return '';
        let prefix = words[0]!;
        for (const word of words) while (!word.toLowerCase().startsWith(prefix.toLowerCase())) prefix = prefix.slice(0, -1);
        return prefix;
    }

    // puts one candidate into the line in place of the word being completed (replaceFrom from completeConsoleLine)
    export function applyConsoleCompletion(line: string, replaceFrom: number, option: string): string {
        const done = quoteIfNeeded(option);
        // a path that can go deeper (store.key.) gets no space
        return line.slice(0, replaceFrom) + done + (done.endsWith('.') ? '' : ' ');
    }

    // Tab completion: the completed line and, when several candidates fit, the candidates
    // (replaceFrom: where the completed word starts, for applyConsoleCompletion)
    export function completeConsoleLine(line: string): { line: string; options: string[]; replaceFrom: number } {
        const statementStart = Math.max(line.lastIndexOf(';') + 1, 0);
        const statement = line.slice(statementStart);
        const { tokens, trailingSpace } = tokenizeCommand(statement);

        const partialToken = trailingSpace || !tokens.length ? null : tokens[tokens.length - 1]!;
        const partial = partialToken?.value ?? '';
        const before = (partialToken ? tokens.slice(0, -1) : tokens).map((token) => token.value);
        const replaceFrom = statementStart + (partialToken ? partialToken.start : statement.length);

        let candidates: string[];
        if (!before.length) {
            candidates = consoleCommandList().flatMap((command) => [command.name, ...(command.aliases ?? [])]);
        } else {
            const { command, rest } = resolve(before);
            if (!command) return { line, options: [], replaceFrom: line.length };
            const positional = rest.filter((word) => !word.startsWith('--'));
            candidates = [
                ...(rest.length === 0 ? command.sub?.map((sub) => sub.name) ?? [] : []),
                ...(command.complete?.(positional, partial) ?? []),
            ];
            if (partial.startsWith('--') && command.flags) candidates = Object.keys(command.flags).map((flag) => `--${flag}`);
        }

        const matches = [...new Set(candidates)].filter((candidate) => candidate.toLowerCase().startsWith(partial.toLowerCase()));
        if (!matches.length) return { line, options: [], replaceFrom };
        if (matches.length === 1) {
            return { line: applyConsoleCompletion(line, replaceFrom, matches[0]!), options: [], replaceFrom };
        }
        const prefix = commonPrefix(matches);
        return { line: line.slice(0, replaceFrom) + (prefix.length > partial.length ? quoteIfNeeded(prefix) : partialToken ? line.slice(replaceFrom) : ''), options: matches.sort(), replaceFrom };
    }
// #endregion