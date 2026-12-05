// App commands: named actions the runner (AppRunner, Ctrl+K) lists and searches, and the console runs with "run <id>".
// The built-ins are in utils/commands.ts; pages and components can add their own while they are mounted:
//
//     const unregister = registerAppCommands([
//         { id: 'editor.save', title: 'Spremi', icon: 'tabler:device-floppy', group: 'Uređivač', run: save },
//     ]);
//     onUnmounted(unregister);
type Router = ReturnType<typeof useRouter>;

export interface AppCommandContext {
    router: Router;
}

export interface AppCommand {
    id: string;                         // unique, also for "run <id>" in the console
    title: string | (() => string);     // a function for state-dependent titles ("Otvori" / "Zatvori postavke")
    subtitle?: string | (() => string);
    icon: string;                       // tabler:*
    group: string;                      // section in the runner
    keywords?: string[];                // extra search words (synonyms, English)
    shortcut?: string;                  // shown as a hint, e.g. 'Ctrl+K'
    when?: () => boolean;               // only listed when this returns true
    run: (ctx: AppCommandContext) => unknown;
}

const registry = shallowReactive(new Map<string, AppCommand>());
let builtInsLoaded = false;

export function registerAppCommands(commands: AppCommand[]): () => void {
    commands.forEach((command) => registry.set(command.id, command));
    return () => commands.forEach((command) => { if (registry.get(command.id) === command) registry.delete(command.id); });
}

// every available command (built-ins are registered on first use)
export function appCommandList(): AppCommand[] {
    if (!builtInsLoaded) {
        builtInsLoaded = true;
        builtInAppCommands().forEach((command) => { if (!registry.has(command.id)) registry.set(command.id, command); });
    }
    return [...registry.values()].filter((command) => command.when?.() ?? true);
}

export const commandTitle = (command: AppCommand) => typeof command.title === 'function' ? command.title() : command.title;
export const commandSubtitle = (command: AppCommand) => typeof command.subtitle === 'function' ? command.subtitle() : command.subtitle;

export async function runAppCommand(id: string, ctx: AppCommandContext) {
    const command = appCommandList().find((item) => item.id === id);
    if (!command) throw new Error(`Unknown app command: ${id}`);
    const title = commandTitle(command); // before running: state-dependent titles describe what is about to happen
    await command.run(ctx);
    return { command, title };
}

// #region RUNNER STATE
    const runnerOpen = ref(false);

    export function useRunner() {
        return {
            visible: readonly(runnerOpen),
            open: () => { runnerOpen.value = true; },
            close: () => { runnerOpen.value = false; },
            toggle: () => { runnerOpen.value = !runnerOpen.value; },
        };
    }
// #endregion