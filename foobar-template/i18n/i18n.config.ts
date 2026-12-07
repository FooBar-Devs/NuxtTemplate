// vue-i18n options (the locales themselves are set in nuxt.config.ts ⇒ i18n).

// Croatian has three plural forms: 1, 21, 31… (jedan znak) · 2–4, 22–24… (dva znaka) · the rest (pet znakova).
// A message with three choices ("{n} znak | {n} znaka | {n} znakova") picks by this rule; with two it acts like English.
const croatianPlural = (choice: number, choicesLength: number) => {
    const n = Math.abs(choice);
    if (choicesLength < 3) return n === 1 ? 0 : 1;
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 0;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 1;
    return 2;
};

export default defineI18nConfig(() => ({
    fallbackLocale: 'hr',           // a key missing in another language shows the Croatian text
    missingWarn: import.meta.dev,   // missing keys / fallbacks are logged in development only
    fallbackWarn: import.meta.dev,
    warnHtmlMessage: false,         // some messages carry markup on purpose (tooltips go through sanitizeHtml)
    pluralRules: { hr: croatianPlural },
}));
