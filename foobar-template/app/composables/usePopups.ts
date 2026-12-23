// App popups (toasts): short feedback after an action, shown bottom-left by AppPopups.
// Exports are global (auto-imported): pushPopup, dismissPopup, clearPopups, popups, popupHistory, ...
//
//     pushPopup({ type: 'success', message: 'Tema [Ocean] je spremljena!' });
//     pushPopup(getMessage(THEME_MSGS.THEME__ERROR), { unlock: updating, unlockDelay: 1000, log: { location, message } });
//
// [text] in a message is highlighted. Messages are rendered as text, never as HTML, so user data in them is safe.

// #region TYPES & SETTINGS

    export type PopupPart = { text: string; highlight: boolean };

    export type PopupItem = {
        id: number;
        type: T_PopupTypes;
        message: string;        // as pushed, with [highlights]
        parts: PopupPart[];     // message split into plain and highlighted text
        duration: number;       // ms on screen, 0 = until dismissed
        createdAt: number;
        action?: PopupAction;   // an extra button
    };

    // a button in the popup, e.g. undo; the popup closes when it is clicked
    export type PopupAction = { label: string; run: () => void };

    export type PushPopupOptions = {
        duration?: number;                              // ms on screen; 0 = until dismissed; default from the message length
        unlock?: Ref<boolean> | { updating: boolean };  // set to false after unlockDelay (e.g. a store's updating lock)
        unlockDelay?: number;                           // ms before unlocking (default 0)
        action?: PopupAction;                           // a button next to the message
        log?: T_ErrorDetails;                           // logged with console.error (location, message)
    };

    export const MAX_VISIBLE_POPUPS = 5;    // older popups are dismissed when more arrive
    const HISTORY_SIZE = 50;                // kept for the debugger

// #endregion

// #region STATE

    // visible popups, oldest first
    export const popups = reactive<PopupItem[]>([]);

    // the last HISTORY_SIZE popups, newest first (debugger)
    export const popupHistory = shallowReactive<PopupItem[]>([]);

    let nextId = 1;

    // auto-dismiss timers; paused while the pointer or focus is on the popups
    const timers = new Map<number, { handle: ReturnType<typeof setTimeout> | null; remaining: number; startedAt: number }>();
    let paused = false;

// #endregion

// #region HELPERS

    // 'Tema [Ocean] je spremljena' ⇒ [{ Tema }, { Ocean, highlight }, { je spremljena }]
    export function parsePopupMessage(message: string): PopupPart[] {
        return message.split(/\[(.+?)\]/g)
            .map((text, index) => ({ text, highlight: index % 2 === 1 }))
            .filter((part) => part.text);
    }

    // about 50 ms per character, between 3 and 10 s; errors stay 1.5× longer
    export function popupDuration(message: string, type: T_PopupTypes) {
        const base = Math.max(3000, Math.min(1000 + message.length * 50, 10000));
        return type === 'error' ? Math.round(base * 1.5) : base;
    }

    function startTimer(id: number, ms: number) {
        const timer = { handle: null as ReturnType<typeof setTimeout> | null, remaining: ms, startedAt: Date.now() };
        if (!paused) timer.handle = setTimeout(() => dismissPopup(id), ms);
        timers.set(id, timer);
    }

    function stopTimer(id: number) {
        const timer = timers.get(id);
        if (timer?.handle) clearTimeout(timer.handle);
        timers.delete(id);
    }

// #endregion

// #region API

    // shows a popup; returns its id (for dismissPopup)
    export function pushPopup(popup: T_Message, options: PushPopupOptions = {}): number {
        if (options.log?.location) console.error(options.log.location, options.log.message);

        const item: PopupItem = {
            id: nextId++,
            type: popup.type,
            message: popup.message,
            parts: parsePopupMessage(popup.message),
            duration: options.duration ?? popupDuration(popup.message, popup.type),
            createdAt: Date.now(),
            action: options.action,
        };

        popups.push(item);
        popupHistory.unshift(item);
        if (popupHistory.length > HISTORY_SIZE) popupHistory.length = HISTORY_SIZE;
        while (popups.length > MAX_VISIBLE_POPUPS) dismissPopup(popups[0]!.id);

        if (item.duration > 0) startTimer(item.id, item.duration);

        const { unlock } = options;
        if (unlock) setTimeout(() => {
            if ('updating' in unlock) unlock.updating = false;
            else unlock.value = false;
        }, options.unlockDelay ?? 0);

        return item.id;
    }

    export function dismissPopup(id: number) {
        stopTimer(id);
        const index = popups.findIndex((popup) => popup.id === id);
        if (index !== -1) popups.splice(index, 1);
    }

    // empties the debugger's message history
    export function clearPopupHistory() {
        popupHistory.splice(0);
    }

    export function clearPopups() {
        timers.forEach((_, id) => stopTimer(id));
        popups.splice(0);
    }

    // pause / resume every auto-dismiss timer (AppPopups: pointer or focus on the popups, time to read)
    export function pausePopups() {
        if (paused) return;
        paused = true;
        const now = Date.now();
        timers.forEach((timer) => {
            if (timer.handle) clearTimeout(timer.handle);
            timer.handle = null;
            timer.remaining = Math.max(0, timer.remaining - (now - timer.startedAt));
        });
    }

    export function resumePopups() {
        if (!paused) return;
        paused = false;
        const now = Date.now();
        timers.forEach((timer, id) => {
            timer.startedAt = now;
            timer.handle = setTimeout(() => dismissPopup(id), timer.remaining);
        });
    }

// #endregion
