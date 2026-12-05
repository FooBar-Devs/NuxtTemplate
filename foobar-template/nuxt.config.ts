// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
    compatibilityDate: '2026-08-19',
    ssr: false,

    devtools: { enabled: false },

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

    // Poppins, downloaded at build time and served from the app itself (no request to Google, no render-blocking CSS);
    // only the weights the UI uses
    fonts: {
        families: [
            { name: 'Poppins', provider: 'google', weights: [400, 500, 600, 700, 800], styles: ['normal', 'italic'] },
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

    // schemas use yup directly (no toTypedSchema), so the @vee-validate/yup adapter is not needed
    veeValidate: {
        typedSchemaPackage: 'none',
    },

    modules: ['@nuxt/icon', '@nuxt/fonts', '@pinia/nuxt', 'pinia-plugin-persistedstate', '@vee-validate/nuxt', '@vueuse/nuxt'],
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