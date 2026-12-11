<script setup lang="ts">
    defineProps<{
        eyebrow?: string;
        title: string;
        summary?: string;
    }>();

    // navigation drawer for screens below lg (the sidebar is hidden there); opened by the header's menu button
    const route = useRoute();
    const navOpen = useState<boolean>('docs-nav-open', () => false);
    const isLarge = useMediaQuery('(min-width: 64rem)');

    // closes the drawer
    const closeNav = () => navOpen.value = false;

    // closes on navigation and when the screen grows to the sidebar layout
    watch(() => route.path, closeNav);
    watch(isLarge, (large) => large && closeNav());

    // Escape closes the drawer
    useEventListener(document, 'keydown', (event: KeyboardEvent) => {
        if (event.key === 'Escape' && navOpen.value) closeNav();
    });
</script>

<template>
    <div class="flex flex-col w-full max-w-400 min-h-dvh self-start mx-auto p-2 sm:p-4 xl:pr-7 gap-2 sm:gap-4 text-UI-text-dark dark:text-UI-text-light">
        <!-- (inside the root: a comment before it would make the template a fragment, and the page lose its single root)
             the page is fluid up to 100rem, then centred; padding shrinks on phones; the extra right padding on xl
             keeps the On This Page panel clear of the quick actions' collapse tab -->

        <DocsShellHeader/>

        <div class="w-full flex items-start gap-4 grow min-w-0">

            <DocsShellAside/>

            <DocsShellMain :eyebrow="eyebrow" :title="title" :summary="summary">
                <slot/>
            </DocsShellMain>

        </div>

        <DocsShellFooter/>

        <!-- NAVIGATION DRAWER (below lg) -->
        <Transition name="docs-drawer">
            <div v-if="navOpen" role="dialog" aria-modal="true" aria-label="Documentation navigation"
                class="lg:hidden fixed inset-0 z-1000 flex p-2">
                <div class="docs-drawer-backdrop absolute inset-0 bg-black/50 backdrop-blur-xs" @click="closeNav"/>
                <DocsShellAside drawer class="docs-drawer-panel"/>
            </div>
        </Transition>

    </div>
</template>

<style scoped>
    .docs-drawer-enter-active, .docs-drawer-leave-active { transition: opacity 0.3s ease-out; }
    .docs-drawer-enter-active .docs-drawer-panel, .docs-drawer-leave-active .docs-drawer-panel { transition: transform 0.3s ease-out; }
    .docs-drawer-enter-from, .docs-drawer-leave-to { opacity: 0; }
    .docs-drawer-enter-from .docs-drawer-panel, .docs-drawer-leave-to .docs-drawer-panel { transform: translateX(-1.5rem); }
</style>
