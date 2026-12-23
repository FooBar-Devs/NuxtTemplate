// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
    compatibilityDate: '2026-08-19',
    ssr: false,

    devtools: { enabled: false },

    hooks: {
        'vite:extendConfig'(config, { isClient }) {
            if (!isClient) return;
            // nuxt-monaco-editor (InputsMonacoEditorWrapper) marks Monaco for transpilation, which Nuxt also excludes
            // from pre-bundling. Keep its editor graph bundled in dev, with what the editor imports lazily (Monaco's
            // CSS adapters), so dev does not re-bundle and reload the page the first time an editor opens
            const optimizeDeps = config.optimizeDeps;
            if (!optimizeDeps) return;
            optimizeDeps.exclude = optimizeDeps.exclude?.filter((dependency) => dependency !== 'monaco-editor');
            optimizeDeps.include = [...new Set([
                ...(optimizeDeps.include ?? []), 'monaco-editor',
                'monaco-editor/esm/vs/language/css/cssMode.js',
            ])];
        },
    },

    // public config, set through .env: NUXT_PUBLIC_EMAILJS_SERVICE_ID, NUXT_PUBLIC_EMAILJS_TEMPLATE_ID, NUXT_PUBLIC_EMAILJS_PUBLIC_KEY
    // (empty = bug reports show only the e-mail preview)
    runtimeConfig: {
        public: {
            emailjsServiceId: '',
            emailjsTemplateId: '',
            emailjsPublicKey: '',
        },
    },

    css: ['~/assets/css/main.css'],
    
    // auto-import from subfolders too (composables/foo/bar.ts, utils/console/engine.ts …), at any depth
    imports: {
        dirs: [
            'composables/**/*.ts',
            'utils/**/*.ts',
        ],
    },

    components: [
        { path: '~/components/docs/components', pathPrefix: false, prefix: 'Docs' },
        '~/components',
    ],

    app: {
        pageTransition: { name: 'page', mode: 'out-in' },
        layoutTransition: { name: 'layout', mode: 'out-in' },
        head: {
            htmlAttrs: { lang: 'hr' },
            title: 'FooBar',
            meta: [
                // pinch-zoom stays allowed (WCAG 1.4.4); viewport-fit lets the app use the notch area (env(safe-area-inset-*))
                { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
                { name: 'description', content: 'FooBar: predložak Nuxt aplikacije s temama, komponentama i dokumentacijom.' },
                // default theme's background (light is the default mode); spa-loading-template.html switches it to the saved theme
                { name: 'theme-color', content: 'rgb(224,223,221)' },
            ],
        },
    },

    // interface fonts (UI settings ⇒ Font, utils/themes/fonts.ts), downloaded at build time and served from the app itself
    // (no request to Google, no render-blocking CSS). The font is picked through a CSS variable, so the module cannot see
    // which one is used: global keeps every @font-face rule; the browser still downloads a font only when it is used.
    // Only Poppins (the default) is preloaded.
    fonts: {
        defaults: { weights: [400, 500, 600, 700, 800], styles: ['normal'], subsets: ['latin', 'latin-ext'] },
        families: [
            { name: 'Poppins', provider: 'google', global: true, styles: ['normal', 'italic'] },
            ...['Inter', 'Roboto', 'Open Sans', 'Nunito', 'Montserrat', 'DM Sans', 'Work Sans', 'Merriweather', 'Lora',
                'JetBrains Mono', 'Atkinson Hyperlegible', 'Comic Neue', 'Pixelify Sans']
                .map((name) => ({ name, provider: 'google', global: true, preload: false })),
        ],
    },

    // icons are bundled into the app (SPA: there is no server bundle, so without this every icon is fetched from
    // api.iconify.design at runtime). scan finds the names used in the source; one built at runtime still falls back to the API
    icon: {
        clientBundle: {
            scan: true,
            sizeLimitKb: 512,
        },
    },

    // languages: Croatian is the default and the reference (i18n/locales/hr.json); the language is not part of the URL
    // (SPA, nothing to index per language). The choice is kept in a cookie, set before the app renders (no flash of the
    // wrong language); the first visit follows the browser's language. Messages are loaded per language, on demand.
    i18n: {
        strategy: 'no_prefix',
        defaultLocale: 'hr',
        locales: [
            { code: 'hr', language: 'hr-HR', name: 'Hrvatski', file: 'hr.json' },
            { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
        ],
        detectBrowserLanguage: {
            useCookie: true,
            cookieKey: 'foobar-locale',
            fallbackLocale: 'hr',
        },
        vueI18n: './i18n.config.ts',
        // a few messages carry markup on purpose (tooltips, the editor help's <kbd>); they are rendered through
        // sanitizeHtml, so the compiler may accept HTML in messages (strict mode would fail the build)
        compilation: { strictMessage: false },
        experimental: { typedOptionsAndMessages: 'default' }, // $t / useI18n keys typed from hr.json
    },

    // schemas use yup directly (no toTypedSchema), so the @vee-validate/yup adapter is not needed
    veeValidate: {
        typedSchemaPackage: 'none',
    },

    modules: ['@nuxt/icon', '@nuxt/fonts', '@nuxtjs/i18n', '@pinia/nuxt', 'pinia-plugin-persistedstate', '@vee-validate/nuxt', 'nuxt-monaco-editor', '@vueuse/nuxt'],
    vite: {
        plugins: [
            tailwindcss(),
        ],
        // module workers (utils/reportBug.ts ⇒ workers/screenshot.worker.ts) can import and code-split like the app
        worker: {
            format: 'es',
        },
        optimizeDeps: {
            // jSquash loads its .wasm next to its JS: pre-bundling would break those paths
            exclude: ['@jsquash/jpeg', '@jsquash/resize'],
            include: [
                '@cyhnkckali/vue3-color-picker',
                '@vueform/slider',
            ]
        }
    },
})