// State of the debugger console (module-level: the log survives closing the debugger) and its input history.
//
//     await consoleRun('theme set Matrix; theme dark', router);
//     consoleLines   // the log
type Router = ReturnType<typeof useRouter>;

export type ConsoleLine = { id: number; kind: ConsoleLineKind; text: string; time: number };

const MAX_LINES = 500;
const MAX_HISTORY = 100;
const MAX_VALUE_CHARS = 6000;

let nextId = 1;
export const consoleLines = shallowReactive<ConsoleLine[]>([]);

// typed lines, oldest first (⇑ / ⇓ in the console)
export const consoleHistory = useLocalStorage<string[]>('debug-console-history', []);

// strings as they are; other values as JSON (functions and undefined shown, long output cut)
export function formatConsoleValue(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value === undefined) return 'undefined';
    if (typeof value === 'function') return `ƒ ${value.name || 'anonymous'}()`;
    let text: string;
    try {
        text = JSON.stringify(value, (_, v) => typeof v === 'function' ? `ƒ ${v.name || 'anonymous'}()` : v === undefined ? '[undefined]' : v, 2) ?? String(value);
    } catch {
        text = String(value);
    }
    return text.length > MAX_VALUE_CHARS ? `${text.slice(0, MAX_VALUE_CHARS)}\n… (${text.length - MAX_VALUE_CHARS} more characters)` : text;
}

export function consolePrint(value: unknown, kind: ConsoleLineKind = 'output') {
    consoleLines.push({ id: nextId++, kind, text: formatConsoleValue(value), time: Date.now() });
    if (consoleLines.length > MAX_LINES) consoleLines.splice(0, consoleLines.length - MAX_LINES);
}

export function consoleClear() {
    consoleLines.splice(0);
}

// runs a line: echoes it, remembers it in the history, prints into the log (or into collect, e.g. for the runner)
export async function consoleRun(line: string, router: Router, collect?: (text: string, kind: ConsoleLineKind) => void): Promise<boolean> {
    const trimmed = line.trim();
    if (!trimmed) return true;
    consolePrint(trimmed, 'input');
    if (consoleHistory.value.at(-1) !== trimmed) consoleHistory.value = [...consoleHistory.value, trimmed].slice(-MAX_HISTORY);

    return runConsoleLine(trimmed, {
        router,
        clear: consoleClear,
        print: (value, kind = 'output') => {
            consolePrint(value, kind);
            collect?.(formatConsoleValue(value), kind);
        },
    });
}
