// The colour picker library (and its CSS) is only loaded the first time a picker opens,
// so it stays out of the main bundle for pages without colour inputs.
export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.component('ColorPicker', defineAsyncComponent(async () => {
        const [library] = await Promise.all([
            import('@cyhnkckali/vue3-color-picker'),
            import('@cyhnkckali/vue3-color-picker/dist/style.css'),
        ]);
        return library.Vue3ColorPicker;
    }));
})
