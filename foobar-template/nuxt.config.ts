// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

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
    
    imports: {
        dirs: [
            'composables/*/*.ts',
            'utils/*/*.ts'
        ]
    },

    components: [
        { path: '~/components/docs/components', pathPrefix: false, prefix: 'Docs' },
        '~/components',
    ],

    app: {
        baseURL: "/",
        pageTransition: { name: "page", mode: "out-in" },
        layoutTransition: { name: 'layout', mode: 'out-in' },
        head: {
            meta: [
                { charset: "utf-8" },
                { 
                    name: "viewport", 
                    content: "width=device-width, height=device-height, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no" 
                },
            ],
            link: [
                { rel: "preconnect", href: "https://fonts.googleapis.com" },
                { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" },
                { 
                    rel: "stylesheet", 
                    href: "https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" 
                },
            ],
        }
    },

    modules: ['@nuxt/icon', '@pinia/nuxt', 'pinia-plugin-persistedstate', "@vee-validate/nuxt", "@vueuse/nuxt"],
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
                '@vue/devtools-core',
                '@vue/devtools-kit',
                '@vueform/slider',
            ]
        }
    },
})