<script setup lang="ts">
    // Docs navigation: a filter and a collapse / expand all button on top, then the sections (utils/docs/navigation.ts)
    // as collapsible groups. A section title opens the section's page (all its pages as cards); the chevron opens /
    // closes the group. Navigating to a page opens its section (it can be closed again), and the page scrolls into view.
    // From lg up it is a sticky sidebar; below lg the shell shows the same list in a drawer (drawer prop).
    withDefaults(defineProps<{
        // renders the list for the small-screen drawer: full height, not sticky, with a close button
        drawer?: boolean;
    }>(), {
        drawer: false,
    });

    const route = useRoute();
    // drawer state, shared with the header's menu button and the shell
    const navOpen = useState<boolean>('docs-nav-open', () => false);

    // filter: title or description, case and diacritics ignored; while filtering every section is open
    const query = ref('');
    const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const sections = computed(() => {
        const q = normalize(query.value.trim());
        return docsSections
            .map((section) => ({
                ...section,
                items: q ? section.items.filter((item) => normalize(`${item.title} ${item.description}`).includes(q)) : section.items,
            }))
            .filter((section) => section.items.length);
    });
    // Escape clears a non-empty filter first; only an empty one lets Escape through (to close the drawer)
    const clearFilter = (event: KeyboardEvent) => {
        if (!query.value) return;
        event.stopPropagation();
        query.value = '';
    };
    const resultCount = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0));

    // collapsed sections, remembered between visits
    const collapsed = useLocalStorage<string[]>('docs-nav-collapsed', []);
    const filtering = computed(() => !!query.value.trim());
    const hasActive = (section: DocsNavSection) => section.items.some((item) => item.path === route.path);
    const isOpen = (section: DocsNavSection) => !section.title || filtering.value || !collapsed.value.includes(section.title);
    const toggle = (section: DocsNavSection) => {
        collapsed.value = collapsed.value.includes(section.title)
            ? collapsed.value.filter((title) => title !== section.title)
            : [...collapsed.value, section.title];
    };

    // the section page of the current route (its title is highlighted)
    const isSectionPage = (section: DocsNavSection) => docsSectionPath(section) === route.path;

    // collapse every section, or expand them all once every one is collapsed (the filter opens all anyway)
    const titledSections = docsSections.filter((section) => section.title);
    const allCollapsed = computed(() => titledSections.every((section) => collapsed.value.includes(section.title)));
    const toggleAll = () => collapsed.value = allCollapsed.value ? [] : titledSections.map((section) => section.title);
    const toggleAllLabel = computed(() => allCollapsed.value ? 'Expand all sections' : 'Collapse all sections');

    // navigating to a page opens its section, so the current page shows in the list (it can be closed again)
    const openActiveSection = () => {
        const active = docsSections.find(hasActive);
        if (active && collapsed.value.includes(active.title)) collapsed.value = collapsed.value.filter((title) => title !== active.title);
    };
    watch(() => route.path, openActiveSection, { immediate: true });

    // keeps the current page visible in the list: scrolls only the list (not the page), after a section that just
    // opened has finished its height transition (300 ms)
    const list = useTemplateRef<HTMLElement>('list');
    const revealActive = () => {
        const nav = list.value;
        const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
        if (!nav || !active) return;
        const navBox = nav.getBoundingClientRect(), box = active.getBoundingClientRect();
        if (box.top < navBox.top || box.bottom > navBox.bottom) nav.scrollTop += box.top - navBox.top - nav.clientHeight / 3;
    };
    watch(() => route.path, () => setTimeout(revealActive, 350));
    onMounted(() => setTimeout(revealActive, 350));
</script>

<template>
    <DocsPanel :id="drawer ? 'docs-navigation-drawer' : 'docs-navigation'" :sticky="!drawer" icon="tabler:books"
        eyebrow="Documentation" title="UI Components" tone="primary" body-class="p-0 flex flex-col min-h-0 grow"
        :class="drawer
            ? 'w-72 max-w-[calc(100vw-1rem)] max-h-full bg-UI-bg-light/75 dark:bg-UI-bg-dark/75 backdrop-blur-[2px] shadow-dark dark:shadow-light'
            : 'max-lg:hidden! min-w-64 w-64 shrink-0 top-23! max-h-[calc(100dvh-108px)]'">

        <!-- CLOSE (drawer only) -->
        <template v-if="drawer" #header-right>
            <!-- filled primary on the primary header: an outline button's text would be dark on dark -->
            <ButtonsButton slim icon color="primary" aria-label="Close the navigation" v-tip="'Close the navigation'"
                class="ring-1 ring-UI-text-light/30 dark:ring-UI-text-dark/30"
                @click="navOpen = false">
                <Icon name="tabler:x" class="text-base"/>
            </ButtonsButton>
        </template>

        <TextLine slim/>

        <!-- filter + collapse / expand all -->
        <div class="px-2 pt-2">
            <div class="flex items-center gap-1.5">
                <!-- the sidebar and the drawer can both be mounted, so each gets its own field name -->
                <InputsText v-model="query" :name="drawer ? 'docsNavFilterDrawer' : 'docsNavFilter'" type="search" slim clearable
                    icon="tabler:search" placeholder="Filter pages…" aria-label="Filter pages" autocomplete="off" class="grow min-w-0"
                    @keydown.esc="clearFilter"/>
                <ButtonsButton slim icon outline color="neutral" class="shrink-0" :disabled="filtering"
                    :aria-label="toggleAllLabel" :aria-pressed="allCollapsed"
                    v-tip="filtering ? 'Every section is open while filtering' : toggleAllLabel"
                    @click="toggleAll">
                    <Icon :name="allCollapsed ? 'tabler:fold-down' : 'tabler:fold'" class="text-base"/>
                </ButtonsButton>
            </div>
            <p v-if="query.trim()" class="px-1 pt-1 text-2xs opacity-60" aria-live="polite">
                {{ resultCount }} {{ resultCount === 1 ? 'page' : 'pages' }}
            </p>
        </div>

        <nav ref="list" aria-label="Documentation" class="grow min-h-0 p-2 overflow-y-auto scrollbar-size-1.5"
            :class="drawer ? '' : 'max-h-[calc(100dvh-208px)]'">
            <div v-for="section in sections" :key="section.title" class="mb-1 last:mb-0">

                <!-- section header: the title opens the section page, the chevron opens / closes the group -->
                <div v-if="section.title" class="flex items-center gap-0.5">
                    <NuxtLink :to="docsSectionPath(section)" :aria-current="isSectionPage(section) ? 'page' : undefined"
                        v-tip="section.description"
                        class="flex items-center gap-2 grow min-w-0 px-1.5 py-1.5 rounded-md transition-300 outline-none
                            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        :class="isSectionPage(section)
                            ? 'bg-UI-primary-light/10 dark:bg-UI-primary-dark/15 text-UI-primary-light dark:text-UI-primary-dark'
                            : 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5'">
                        <Icon v-if="section.icon" :name="section.icon" aria-hidden="true" class="shrink-0 size-4"
                            :class="isSectionPage(section) ? '' : 'opacity-60'"/>
                        <span class="grow truncate text-xs tracking-wider uppercase font-bold"
                            :class="isSectionPage(section) ? '' : 'opacity-75'">{{ section.title }}</span>
                        <span class="text-2xs tabular-nums opacity-50">{{ section.items.length }}</span>
                    </NuxtLink>
                    <button type="button" :aria-expanded="isOpen(section)" :disabled="filtering"
                        :aria-label="`${isOpen(section) ? 'Collapse' : 'Expand'} ${section.title}`"
                        v-tip="`${isOpen(section) ? 'Collapse' : 'Expand'} ${section.title}`"
                        class="flex-center shrink-0 size-7 rounded-md cursor-pointer transition-300 outline-none
                            hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5 disabled:opacity-25 disabled:cursor-not-allowed
                            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        @click="toggle(section)">
                        <Icon name="tabler:chevron-down" aria-hidden="true" class="size-3.5 opacity-60 transition-300"
                            :class="isOpen(section) ? '' : '-rotate-90'"/>
                    </button>
                </div>

                <!-- pages: grid rows animate the height open / closed -->
                <div class="grid transition-[grid-template-rows] duration-300"
                    :class="isOpen(section) ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'" :inert="!isOpen(section)">
                    <ul class="min-h-0 overflow-hidden flex flex-col gap-0.5" :class="section.title ? 'ml-3.5 pl-2 border-l border-UI-bg-dark/10 dark:border-UI-bg-light/10 my-0.5' : 'mb-1'">
                        <li v-for="item in section.items" :key="item.title">
                            <NuxtLink v-if="item.path" :to="item.path" :aria-current="item.path === route.path ? 'page' : undefined"
                                class="relative flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-300 outline-none
                                    focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                                :class="item.path === route.path
                                    ? 'font-semibold bg-UI-primary-light/10 dark:bg-UI-primary-dark/15 text-UI-primary-light dark:text-UI-primary-dark'
                                    : 'hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5'">
                                <!-- active marker on the section line -->
                                <span v-if="item.path === route.path && section.title" aria-hidden="true"
                                    class="absolute -left-2.25 top-1.5 bottom-1.5 w-0.5 rounded-full bg-UI-primary-light dark:bg-UI-primary-dark"/>
                                <Icon :name="item.icon" aria-hidden="true" class="shrink-0 size-4"
                                    :class="item.path === route.path ? '' : 'opacity-60'"/>
                                <span class="truncate">{{ item.title }}</span>
                                <span v-if="docsItemVersion(item)" class="ml-auto shrink-0 text-xs font-mono font-normal tabular-nums opacity-50"
                                    :aria-label="`v${docsItemVersion(item)!.version}`">
                                    {{ docsItemVersion(item)!.version }}
                                </span>
                            </NuxtLink>
                        </li>
                    </ul>
                </div>
            </div>

            <p v-if="!sections.length" class="px-2 py-4 text-sm text-center opacity-60">No pages match “{{ query }}”.</p>
        </nav>
    </DocsPanel>
</template>
