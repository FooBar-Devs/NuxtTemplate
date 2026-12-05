// Connects @nuxtjs/i18n to the rest of the app:
// - hands the instance to utils/i18n (translate, appLocale… outside components)
// - yup's default messages, translated when a validation runs (so they follow a language switch)
// - <html lang> and the description follow the language
import type { Composer } from 'vue-i18n';
import { setLocale as setYupLocale } from 'yup';

export default defineNuxtPlugin((nuxtApp) => {
    const i18n = nuxtApp.$i18n as unknown as Composer;
    setI18nInstance(i18n);

    // functions, not strings: yup stores a message when the schema is built, a function is called at validation time
    // yup passes { path, label, min, … }; its per-rule types are narrower than a record, so take object and read it as one
    type Params = Record<string, unknown>;
    const plural = (key: MessageKey, name: string) => (params: object) => translate(key, params as Params, Number((params as Params)[name]));
    const message = (key: MessageKey) => (params: object) => translate(key, params as Params);
    setYupLocale({
        mixed: {
            default: message('validation.invalid'),
            required: message('validation.required'),
            notType: message('validation.invalid'),
            oneOf: (params: { values: unknown }) => translate('validation.oneOf', { values: String(params.values) }),
        },
        string: {
            min: plural('validation.string.min', 'min'),
            max: plural('validation.string.max', 'max'),
            length: plural('validation.string.length', 'length'),
            email: message('validation.email'),
            url: message('validation.url'),
            matches: message('validation.invalid'),
        },
        number: {
            min: message('validation.number.min'),
            max: message('validation.number.max'),
            moreThan: message('validation.number.moreThan'),
            lessThan: message('validation.number.lessThan'),
            integer: message('validation.number.integer'),
            positive: message('validation.number.positive'),
            negative: message('validation.number.negative'),
        },
        array: {
            min: plural('validation.array.min', 'min'),
            max: plural('validation.array.max', 'max'),
        },
    });

    useHead({
        htmlAttrs: { lang: () => appLocaleInfo(i18n.locale.value)?.language ?? 'hr-HR' },
        meta: [{ name: 'description', content: () => translate('app.description') }],
    });
});
