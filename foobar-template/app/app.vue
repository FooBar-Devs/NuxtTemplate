<script setup lang="ts">    
    const globalStore = useThemeStore();
    const route = useRoute();

    // the debugger (store editor, message history) exists only in development; lazy: its code loads on demand
    const isDev = import.meta.dev;

    // the visual image editor's preview frame must never write the shared localStorage,
    // or its (older) store state would overwrite the editor's newer changes.
    // Patching this window's Storage prototype does not affect the main app.
    if (import.meta.client && route.query['theme-preview'] && window.parent !== window) {
        Storage.prototype.setItem = () => {};
    }

    // apply the stored theme (colours, radius, dark class) once on start
    onBeforeMount(() => globalStore.applyTheme());

    // loaded as the visual image editor's preview frame: follow the editor's light/dark mode and colors
    const onThemePreviewMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) return;
        if (event.data?.type !== 'theme-preview') return;

        const { dark, vars } = event.data as { dark: boolean; vars: Record<string, string> };

        // switch through the store, so every element (incl. teleported lists, tooltips…) follows
        if (globalStore.isDarkMode !== dark) globalStore.toggleTheme();

        // then apply the editor's (possibly unsaved) colors over the stored ones
        Object.entries(vars ?? {}).forEach(([property, value]) =>
            document.documentElement.style.setProperty(property, value));
    };

    // first visit: offer the app tour (not inside the visual editor's preview frame)
    onMounted(() => {
        if (!route.query['theme-preview']) void offerAppTour();
    });

    onMounted(() => {
        if (!route.query['theme-preview'] || window.parent === window) return;
        window.addEventListener('message', onThemePreviewMessage);
        window.parent.postMessage({ type: 'theme-preview-ready' }, window.location.origin);
    });

    onBeforeUnmount(() => window.removeEventListener('message', onThemePreviewMessage));
</script>

<template>
    <!-- APP ROOT: only dark gets a class; .light is for a part of the page kept light inside dark mode (the dark: variant) -->
    <div id="app-root" data-app-root class="fixed flex-center-full transition-1000 overflow-auto scroll-smooth" 
        :class="[globalStore.isDarkMode ? 'dark bg-dark-radial' : 'bg-light-radial']">    

        <LazyAppDebugger v-if="isDev"/>
        <AppQuickActions/>
        <AppSettings/>

        <AppTooltip/>
        <AppRunner/>
        <AppPromptDialog/>
        <AppContextMenu/>
        <AppPopups/>

        <AppTutorial/>

        <NuxtLayout class="transition-500 wh-full">
            <NuxtPage/>
        </NuxtLayout>

        <AppBackground/>
        <AppReportBugDialog/>
        <AppVersionHistoryDialog/>
        
    </div>
</template>