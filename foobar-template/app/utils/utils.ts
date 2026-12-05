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

export function serializeState(state: any): string {
    const key = import.meta.env.VITE_CODE_ENCRYPTION_KEY;
    try {
        const stateString = zipson_stringify(state);
        return CryptoJS.AES.encrypt(stateString, key).toString();
    } catch (error) {
        console.error('Serialization error:', error);
        return '';
    }
}

export function deserializeState(encrypted: string): any {
    const key = import.meta.env.VITE_CODE_ENCRYPTION_KEY;
    try {
        const bytes = CryptoJS.AES.decrypt(encrypted, key);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        if (!decrypted) return null;
        try {
            return zipson_parse(decrypted);
        } catch {
            return JSON.parse(decrypted);
        }
    } catch (error) {
        console.error('Deserialization error:', error);
        return null;
    }
}