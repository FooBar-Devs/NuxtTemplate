<script setup lang="ts">
    // On This Page for screens below xl, where the DocsOnThisPage panel is hidden: a header button that opens the
    // page's sections as a dropdown. The sections and the active ones come from DocsOnThisPage (shared state).
    interface DocsSectionLink {
        id: string;
        title: string;
    }

    const route = useRoute();
    const sections = useState<DocsSectionLink[]>('docs-page-sections', () => []);
    const activeIds = useState<string[]>('docs-page-active', () => []);

    const open = ref(false);
    const button = useTemplateRef<HTMLButtonElement>('button');
    const panel = useTemplateRef<HTMLElement>('panel');
    // fixed position under the button, aligned to its right edge
    const position = ref({ top: 0, right: 0 });

    const panelStyle = computed(() => ({
        top: `${position.value.top}px`,
        right: `${position.value.right}px`,
        maxHeight: `calc(100dvh - ${position.value.top + 8}px)`,
    }));

    // opens under the button, or closes
    const toggle = () => {
        if (open.value) return close();
        const box = button.value?.getBoundingClientRect();
        if (!box) return;
        position.value = { top: Math.round(box.bottom + 8), right: Math.round(window.innerWidth - box.right) };
        open.value = true;
    };

    // closes; returns focus to the button when asked (Escape)
    const close = (refocus = false) => {
        open.value = false;
        if (refocus) button.value?.focus();
    };

    onClickOutside(panel, () => close(), { ignore: [button] });
    useEventListener(document, 'keydown', (event: KeyboardEvent) => {
        if (event.key === 'Escape' && open.value) close(true);
    });
    useEventListener(window, 'resize', () => close());
    watch(() => route.path, () => close());
</script>

<template>
    <div v-if="sections.length" class="xl:hidden">
        <!-- BUTTON -->
        <button ref="button" type="button" aria-label="On this page" v-tip="'On this page'"
            aria-haspopup="true" :aria-expanded="open" aria-controls="docs-page-menu"
            class="flex-center size-9 rounded-full cursor-pointer transition-300 outline-none
                hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
            :class="open ? 'bg-UI-bg-dark/5 dark:bg-UI-bg-light/5' : ''"
            @click="toggle">
            <Icon name="tabler:list-details" class="text-2xl"/>
        </button>

        <!-- DROPDOWN: teleported to the app root (not body) so it keeps the dark class; the header Block clips -->
        <Teleport to="#app-root">
            <Transition name="docs-page-menu">
                <nav v-if="open" id="docs-page-menu" ref="panel" aria-label="On this page" :style="panelStyle"
                    class="fixed z-5100 flex flex-col w-64 max-w-[calc(100vw-1rem)] overflow-hidden rounded-lg
                        border border-UI-bg-dark/10 dark:border-UI-bg-light/10 shadow-dark dark:shadow-light
                        bg-UI-bg-light dark:bg-UI-bg-dark text-UI-text-dark dark:text-UI-text-light">

                    <!-- HEADER -->
                    <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                        <div>
                            <p class="text-2xs tracking-ultrawide uppercase opacity-75">Page</p>
                            <p class="text-sm font-bold leading-5">On This Page</p>
                        </div>
                        <NuxtLink to="/components" class="flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-300 outline-none
                            opacity-70 hover:opacity-100 hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark">
                            <Icon name="tabler:arrow-left" class="text-sm"/>
                            Docs Home
                        </NuxtLink>
                    </div>

                    <!-- SECTIONS -->
                    <ul class="flex flex-col gap-0.5 p-2 overflow-y-auto scrollbar-size-1.5">
                        <li v-for="section in sections" :key="section.id">
                            <a :href="`#${section.id}`" :aria-current="activeIds.includes(section.id) ? 'location' : undefined"
                                class="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-300 outline-none
                                    focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                :class="activeIds.includes(section.id)
                                    ? 'font-semibold bg-UI-primary-light/10 dark:bg-UI-primary-dark/15 text-UI-primary-light dark:text-UI-primary-dark'
                                    : 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5'"
                                @click="close()">
                                <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current"
                                    :class="activeIds.includes(section.id) ? '' : 'opacity-50'"/>
                                {{ section.title }}
                            </a>
                        </li>
                    </ul>
                </nav>
            </Transition>
        </Teleport>
    </div>
</template>

<style scoped>
    .docs-page-menu-enter-active, .docs-page-menu-leave-active { transition: opacity 0.2s ease-out, transform 0.2s ease-out; }
    .docs-page-menu-enter-from, .docs-page-menu-leave-to { opacity: 0; transform: translateY(-0.25rem); }
</style>
