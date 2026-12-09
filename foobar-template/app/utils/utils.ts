import { toRaw } from 'vue';
import CryptoJS from 'crypto-js';
import { stringify as zipson_stringify, parse as zipson_parse } from 'zipson';

export function wait(seconds: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, seconds * 1000);
    });
}

export function isNotEmptyObject(obj: Record<string, any> | null | undefined): boolean {
    return obj != null && Object.keys(obj).length > 0;
}

export function JSONIFY(object: any): any {
    return JSON.parse(JSON.stringify(object));
}

// Unique id: crypto.randomUUID where available (it only exists on HTTPS / localhost), otherwise a random fallback
export function uid(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const random = () => Math.random().toString(36).slice(2, 10);
    return `${Date.now().toString(36)}-${random()}-${random()}`;
}

// Deep copy that keeps Dates, Maps, Sets, Files and undefined (structuredClone); reactive proxies are unwrapped first,
// and values structuredClone cannot copy (functions, DOM nodes) fall back to a JSON copy
export function cloneDeep<T>(value: T): T {
    try {
        return structuredClone(toRaw(value));
    } catch {
        return JSON.parse(JSON.stringify(value)) as T;
    }
}

export function STRINGIFY(object: any): any {
    return JSON.stringify(object);
}

//function to check whether a value is string and not empty or whitespace
export function isNonEmptyString(value: any): boolean {
    return typeof value === 'string' && value.trim().length > 0;
}

let lastExecutionTime: Record<string, number> = {};
let timeoutHandles: Record<string, ReturnType<typeof setTimeout> | null> = {};

function canExecute(key: string): boolean {
    const now = Date.now();
    if (now - (lastExecutionTime[key] || 0) >= 500) {
        lastExecutionTime[key] = now;
        return true;
    }
    lastExecutionTime[key] = now;
    return false;
}

function scheduleExecution(key: string, callback: () => void) {
    if (timeoutHandles[key]) {
        clearTimeout(timeoutHandles[key]!);
    }
    timeoutHandles[key] = setTimeout(() => {
        callback();
        timeoutHandles[key] = null;
    }, 500);
}

import type { WatchStopHandle } from 'vue';

export function debouncedWatch<T>(
    getter: () => T,
    callback: (newValue: T, oldValue: T) => Promise<void>,
    key: string
): WatchStopHandle {
    return watch(
        getter,
        async (newValue, oldValue) => {
            if (canExecute(key)) {
                try {
                    await callback(newValue, oldValue);
                } catch (error) {
                    console.error(error);
                }
            } else {
                scheduleExecution(key, async () => {
                    try {
                        await callback(newValue, oldValue);
                    } catch (error) {
                        console.error(error);
                    }
                });
            }
        },
        { deep: true }
    );
}

// Persisted-state serializer (pinia-plugin-persistedstate): zipson-compressed, AES-encrypted with VITE_CODE_ENCRYPTION_KEY.
// Without a key the state is stored as plain JSON. The key ships in the client bundle: this hides data from casual
// inspection only, it is not protection.
const STATE_KEY: string | undefined = import.meta.env.VITE_CODE_ENCRYPTION_KEY || undefined;

export function serializeState(state: any): string {
    if (!STATE_KEY) return JSON.stringify(state);
    try {
        return CryptoJS.AES.encrypt(zipson_stringify(state), STATE_KEY).toString();
    } catch (error) {
        console.error('Serialization error:', error);
        return JSON.stringify(state);
    }
}

export function deserializeState(stored: string): any {
    // plain JSON: no key, or saved before a key was set
    try { return JSON.parse(stored); } catch { /* encrypted */ }
    if (!STATE_KEY) return {};
    try {
        const decrypted = CryptoJS.AES.decrypt(stored, STATE_KEY).toString(CryptoJS.enc.Utf8);
        if (!decrypted) return {};
        try { return zipson_parse(decrypted); } catch { return JSON.parse(decrypted); }
    } catch (error) {
        console.error('Deserialization error:', error);
        return {};
    }
}
