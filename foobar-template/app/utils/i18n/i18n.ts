// Translation helpers for code outside components (stores, utils, commands, popups). Components use $t / useI18n().
// The i18n instance is handed over by plugins/i18n.ts at start-up.
import type { Composer } from 'vue-i18n';
import type hrMessages from '~~/i18n/locales/hr.json';

// every message key, from the reference language (hr.json): a typo or a removed key is a type error
type Leaves<T, Prefix extends string = ''> = {
    [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string];
export type MessageKey = Leaves<typeof hrMessages>;

export type AppLocale = 'hr' | 'en';
export interface AppLocaleInfo { code: AppLocale; language: string; name: string }

let i18n: Composer | null = null;
export const setI18nInstance = (instance: Composer) => { i18n = instance; };

// translated text; plural: the count that picks the plural form ("{n} znak | {n} znaka | {n} znakova")
export function translate(key: MessageKey, params: Record<string, unknown> = {}, plural?: number): string {
    if (!i18n) return key;
    return plural === undefined ? i18n.t(key, params) : i18n.t(key, params, plural);
}

export const appLocale = (): AppLocale => (i18n?.locale.value ?? 'hr') as AppLocale;

// the languages, each with its BCP 47 tag (Intl formatting, <html lang>) and its own name ("Hrvatski", "English")
export const appLocales = (): AppLocaleInfo[] =>
    ((i18n?.locales.value ?? []) as Array<string | AppLocaleInfo>).filter((item): item is AppLocaleInfo => typeof item === 'object');

export const appLocaleInfo = (code: string = appLocale()) => appLocales().find((item) => item.code === code);

// language tag for Intl / toLocale*String ('hr-HR', 'en-US')
export const intlLocale = () => appLocaleInfo()?.language ?? 'hr-HR';

// switches the language (loads its messages first) and remembers it; false = unknown code
export async function setAppLocale(code: string): Promise<boolean> {
    if (!i18n || !appLocaleInfo(code)) return false;
    // setLocale exists on the Nuxt i18n composer (loads the messages and writes the cookie)
    await (i18n as Composer & { setLocale: (locale: string) => Promise<void> }).setLocale(code);
    return true;
}
