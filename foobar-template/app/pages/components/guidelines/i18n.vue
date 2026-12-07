<!-- @version 1.0.0 (GuideI18n, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const { t, locale, locales, setLocale } = useI18n();

    // live plural demo: the same message with different counts, in the current language
    const pluralCounts = [1, 2, 4, 5, 11, 21, 22, 25];

    // #region API TABLES

        const documentedHelpers = [
            { method: 'translate(key, params?, plural?)', description: 'Translated text for code outside components (stores, utils, commands, popups). Reads the current language, so inside a computed, a getter or a render it follows language changes.', parameters: [
                { name: 'key', type: 'MessageKey', description: 'A key of hr.json; a typo is a type error.', required: true, default: '' },
                { name: 'params', type: 'Record<string, unknown>', description: 'Values for {placeholders}.', required: false, default: '{}' },
                { name: 'plural', type: 'number', description: 'The count that picks the plural form.', required: false, default: '' },
            ], returns: 'string' },
            { method: 'appLocale()', description: 'The current language code.', parameters: [], returns: "'hr' | 'en'" },
            { method: 'appLocales()', description: 'All languages from nuxt.config.ts, each with its BCP 47 tag and its own name.', parameters: [], returns: 'AppLocaleInfo[]' },
            { method: 'appLocaleInfo(code?)', description: 'One language (default: the current one).', parameters: [{ name: 'code', type: 'string', description: 'Language code.', required: false, default: 'appLocale()' }], returns: 'AppLocaleInfo | undefined' },
            { method: 'intlLocale()', description: "The tag for Intl and toLocale*String ('hr-HR', 'en-US'). Use it for every date, number and list format.", parameters: [], returns: 'string' },
            { method: 'setAppLocale(code)', description: 'Loads the language, switches to it and remembers it in the cookie.', parameters: [{ name: 'code', type: 'string', description: 'Language code.', required: true, default: '' }], returns: 'Promise<boolean>  (false = unknown code)' },
        ];

        const documentedFiles = [
            { property: 'i18n/locales/hr.json', description: 'Croatian messages: the reference. Every key starts here; the MessageKey type is built from it.', type: 'JSON', default: '', required: true },
            { property: 'i18n/locales/en.json', description: 'English messages: the same keys and {placeholders} as hr.json.', type: 'JSON', default: '', required: true },
            { property: 'i18n/i18n.config.ts', description: 'vue-i18n options: Croatian fallback, dev-only warnings, the Croatian plural rule.', type: 'TS', default: '', required: false },
            { property: 'nuxt.config.ts ⇒ i18n', description: "The languages, the default ('hr'), the cookie (foobar-locale), lazy loading, typed keys.", type: 'TS', default: '', required: false },
            { property: 'utils/i18n/i18n.ts', description: 'translate() and the language helpers for code outside components.', type: 'TS', default: '', required: false },
            { property: 'plugins/i18n.ts', description: 'Hands the instance to translate(), translates the yup messages, keeps <html lang> and the description in sync.', type: 'TS', default: '', required: false },
            { property: 'scripts/i18n-check.mjs', description: 'npm run i18n:check: missing keys, mismatched placeholders, unknown and unused keys.', type: 'Node', default: '', required: false },
        ];

        const documentedNamespaces = [
            { property: 'common', description: 'Words used in many places: close, cancel, save, delete…', type: '', default: '', required: false },
            { property: 'ui', description: 'Reusable components: lightbox, preview, resize handles, colour input, tabs, mark…', type: '', default: '', required: false },
            { property: 'settings · actions · popups', description: 'The settings panel, the quick actions, the popup stack.', type: '', default: '', required: false },
            { property: 'editor · themes · messages', description: 'The visual image editor, colour names, theme messages.', type: '', default: '', required: false },
            { property: 'commands · runner · tour', description: 'Runner commands, the runner itself, the tutorial steps.', type: '', default: '', required: false },
            { property: 'versionHistory · reportBug · error', description: 'The dialogs and the error page.', type: '', default: '', required: false },
            { property: 'validation · language · app', description: 'yup messages, the language switch, app name and description.', type: '', default: '', required: false },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'scope', title: 'What Is Translated' },
        { id: 'live', title: 'Live Example' },
        { id: 'components', title: 'In Components' },
        { id: 'outside', title: 'Outside Components' },
        { id: 'static', title: 'Static Data' },
        { id: 'plurals', title: 'Plurals' },
        { id: 'markup', title: 'Markup in Messages' },
        { id: 'formatting', title: 'Dates and Numbers' },
        { id: 'adding-keys', title: 'Adding a Key' },
        { id: 'adding-language', title: 'Adding a Language' },
        { id: 'check', title: 'Checking' },
        { id: 'api', title: 'API' },
    ];

    const code = {
        components: `<script setup lang="ts">
    const { t } = useI18n();

    // computed: follows the language
    const tip = computed(() => t('ui.image.copyTip'));
<\/script>

<template>
    <ButtonsButton :aria-label="$t('common.close')">{{ $t('common.close') }}</ButtonsButton>
    <p>{{ $t('ui.tabs.close', { name: tab.label }) }}</p>

    <!-- a prop the parent may set: keep it first, the translation is the fallback -->
    <button :aria-label="removeLabel || $t('ui.mark.remove')"/>
</template>`,
        outside: `// stores, utils, commands: auto-imported from utils/i18n/i18n.ts
popups.push({ type: 'error', message: translate('messages.theme.nameExists') });

// WRONG: runs once, the text stays in the language of that moment
const label = translate('commands.themeExport');

// RIGHT: a function / getter / computed is read again after a language change
const label = () => translate('commands.themeExport');`,
        static: `// module-level lists: a getter, so the text is read when it is shown (composables/visual-image-editor/base.ts)
const FIT_MODES = (['cover', 'contain', 'fill'] as const).map((value) => ({
    value,
    get label() { return translate(\`editor.props.fitModes.\${value}\`); },
}));

// commands: title / subtitle / group are functions; keywords in both languages (utils/commands.ts)
{ id: 'theme.export', group: THEME, title: () => translate('commands.themeExport'),
  subtitle: () => translate('commands.themeExportHint'), keywords: ['izvoz', 'export', 'json'] }

// many keys with the same shape: build the key from a fixed list of names (a typed union keeps it checked)
:aria-label="$t('ui.resize.handle', { edge: $t(\`ui.resize.edges.\${handle.direction}\`) })"`,
        plurals: `// hr.json: three forms (1 · 2–4 · 5+), picked by the rule in i18n/i18n.config.ts
"min": "Najmanje {min} znak | Najmanje {min} znaka | Najmanje {min} znakova"

// en.json: two forms are enough (1 · other)
"min": "At least {min} character | At least {min} characters"

// the third argument is the count
$t('validation.string.min', { min: 5 }, 5)       // Najmanje 5 znakova
translate('validation.string.min', { min: 22 }, 22)   // Najmanje 22 znaka`,
        markup: `// hr.json: only tags sanitizeHtml allows (b, br, kbd, code…)
"createNameTaken": "<p class=\"text-center\">Izradi novu temu iz trenutne.<br><b>Nova tema mora imati različit naziv…</b></p>"

<!-- tooltips sanitize by themselves -->
<button v-tip="$t('settings.theme.createNameTaken')"/>

<!-- anywhere else: never v-html a message directly, placeholders may hold user input -->
<dd v-html="sanitizeHtml($t(\`editor.helpItems.\${item}.text\`))"/>`,
        formatting: `// numbers, dates and lists follow the language: always pass intlLocale()
new Intl.NumberFormat(intlLocale()).format(1234.5)                    // 1.234,5 · 1,234.5
new Date().toLocaleTimeString(intlLocale())
new Intl.DateTimeFormat(intlLocale(), { month: 'long', year: 'numeric' }).format(date)`,
        addKey: `// 1. hr.json: in the namespace of the feature
"ui": { "image": { "rotateLeft": "Rotiraj 90° ulijevo" } }

// 2. en.json: the same path and the same {placeholders}
"ui": { "image": { "rotateLeft": "Rotate 90° left" } }

// 3. use it: the key is typed, so an unknown key does not compile
:aria-label="$t('ui.image.rotateLeft')"

// 4. check
npm run i18n:check`,
        addLanguage: `// 1. nuxt.config.ts ⇒ i18n.locales
{ code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' },

// 2. i18n/locales/de.json: copy en.json and translate every value
//    (npm run i18n:check lists what is missing)

// 3. utils/i18n/i18n.ts
export type AppLocale = 'hr' | 'en' | 'de';

// 4. i18n/i18n.config.ts: a plural rule, if the language needs more than "one | other"

// 5. app/spa-loading-template.html: the loader's label
labels = { hr: ['hr-HR', 'Učitavanje'], en: ['en-US', 'Loading'], de: ['de-DE', 'Wird geladen'] }

// 6. utils/versionHistory.ts: optional; notes without "de" fall back to Croatian
{ type: 'new', text: { hr: '…', en: '…', de: '…' } }`,
        check: `$ npm run i18n:check
Languages: en, hr (reference: hr, 419 keys)
✓ translations are complete

# on a problem (exit code 1, so it can run in CI):
  ✗ en: missing ui.image.rotateLeft
  ✗ en: ui.tabs.close has {label}, hr has {name}
  ✗ ui.tabs.closee is used in app/components/buttons/Tabs.vue but missing in hr.json
  ! not used in the code (or built at runtime): settings.oldHint`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Languages (i18n)">
            <template #header>
                The interface is in <b>Croatian</b> (default) and <b>English</b>, built on <b>@nuxtjs/i18n</b>. The
                language is switched from the quick actions, the settings, the runner or the console (<b>lang set en</b>),
                kept in the <b>foobar-locale</b> cookie and is not part of the URL. The first visit follows the browser's
                language. Messages live in <b>i18n/locales/*.json</b> and are loaded per language, when needed.
            </template>

            <DocsArticleSection id="scope" title="What Is Translated">
                <template #description>Everything a user sees; nothing that only a developer reads.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li><b>Translated:</b> the app shell (settings, quick actions, popups, dialogs, tutorial, runner, error page), theme and editor texts, validation messages, reusable components and their accessible names.</li>
                    <li><b>English only:</b> these docs pages, the debugger, console output, code comments and the bug report e-mail (it goes to the developer).</li>
                    <li><b>Croatian fallback:</b> a key missing in another language shows the Croatian text (and a warning in development).</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="live" title="Live Example">
                <template #description>Switch the language: the texts below change without a reload.</template>
                <DocsPanel icon="tabler:language" eyebrow="current language" :title="`${locale} · ${intlLocale()}`" body-class="flex flex-col gap-3 p-4 text-xs">
                    <ButtonsTabs :model-value="locale" :tabs="locales.map((item) => ({ value: item.code, label: item.name ?? item.code }))"
                        @update:model-value="(code: string | number) => setLocale(code as typeof locale)"/>
                    <p><b>$t('ui.image.rotateLeft')</b> ⇒ {{ $t('ui.image.rotateLeft') }}</p>
                    <p><b>$t('ui.tabs.close', { name: 'Home' })</b> ⇒ {{ $t('ui.tabs.close', { name: 'Home' }) }}</p>
                    <p><b>Intl.NumberFormat(intlLocale())</b> ⇒ {{ new Intl.NumberFormat(intlLocale()).format(1234567.891) }}</p>
                    <div class="flex flex-col gap-0.5">
                        <b>t('validation.string.min', { min: n }, n)</b>
                        <span v-for="n in pluralCounts" :key="n" class="tabular-nums">{{ n }} ⇒ {{ t('validation.string.min', { min: n }, n) }}</span>
                    </div>
                </DocsPanel>
            </DocsArticleSection>

            <DocsArticleSection id="components" title="In Components">
                <template #description>
                    <b>$t</b> in templates, <b>t</b> from <b>useI18n()</b> in scripts. Keys are typed from hr.json, so a
                    wrong key is a type error and the editor completes them.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="Template and script" language="vue">{{ code.components }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="outside" title="Outside Components">
                <template #description>
                    Stores, utils, commands and popups use <b>translate()</b>. It returns a string, so call it when the text is
                    needed, not once when the module loads.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="translate()" language="typescript">{{ code.outside }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="static" title="Static Data">
                <template #description>
                    Lists defined at module level (options, commands, tutorial steps) are created once. Give them getters or
                    functions so each render reads the text again.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="Getters and functions" language="typescript">{{ code.static }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="plurals" title="Plurals">
                <template #description>
                    Croatian has three forms: 1, 21, 31… · 2–4, 22–24… · the rest (5–20 included). Write the forms separated
                    by <b>|</b> and pass the count as the third argument.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="Plural messages" language="typescript">{{ code.plurals }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="markup" title="Markup in Messages">
                <template #description>
                    A few messages carry markup on purpose (a tooltip's bold line, <b>&lt;kbd&gt;</b> keys in the editor help).
                    Tooltips sanitize them; anywhere else render them through <b>sanitizeHtml</b>. Prefer plain text whenever the layout allows it.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="HTML in a message" language="vue">{{ code.markup }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="formatting" title="Dates and Numbers">
                <template #description>Never hard-code 'hr-HR' or call toLocale*String without a locale.</template>
                <DocsCodeExample eyebrow="Pattern" title="Intl" language="typescript">{{ code.formatting }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="adding-keys" title="Adding a Key">
                <template #description>Croatian first, then every other language.</template>
                <DocsCodeExample eyebrow="Steps" title="New message" language="typescript">{{ code.addKey }}</DocsCodeExample>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>Put the key in the namespace of the feature; reuse <b>common.*</b> for plain words (close, save…).</li>
                    <li>Name keys by meaning (<b>copyTip</b>, <b>loadFailed</b>), not by the text.</li>
                    <li>Whole sentences with <b>{placeholders}</b>; never glue translated pieces together (word order differs).</li>
                    <li>Keyboard hints stay outside the message: <b>`${$t('ui.image.zoomIn')} (+)`</b>.</li>
                </ul>
                <DocsPropsTable :rows="documentedNamespaces" title="Namespaces"/>
            </DocsArticleSection>

            <DocsArticleSection id="adding-language" title="Adding a Language">
                <template #description>Six places; the check script finds the missing messages.</template>
                <DocsCodeExample eyebrow="Steps" title="New language" language="typescript">{{ code.addLanguage }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="check" title="Checking">
                <template #description>
                    Run it after changing messages. Unused keys are only a warning: keys built at runtime other than template
                    strings are not seen, so search before deleting one.
                </template>
                <DocsCodeExample eyebrow="Script" title="npm run i18n:check" language="bash">{{ code.check }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="api" title="API">
                <template #description>Auto-imported from utils/i18n/i18n.ts.</template>
                <DocsMethodsTable :rows="documentedHelpers" title="Helpers"/>
                <DocsPropsTable :rows="documentedFiles" title="Files"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
