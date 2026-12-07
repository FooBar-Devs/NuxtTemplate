<script setup lang="ts">
    // Docs navigation: a filter on top, then the sections (utils/docs/navigation.ts) as collapsible groups with an
    // icon and a page count. The section with the current page is always open, and the current page scrolls into view.
    const route = useRoute();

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
    const resultCount = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0));

    // collapsed sections, remembered between visits
    const collapsed = useLocalStorage<string[]>('docs-nav-collapsed', []);
    const hasActive = (section: DocsNavSection) => section.items.some((item) => item.path === route.path);
    const isOpen = (section: DocsNavSection) => !section.title || !!query.value.trim() || hasActive(section) || !collapsed.value.includes(section.title);
    const toggle = (section: DocsNavSection) => {
        collapsed.value = collapsed.value.includes(section.title)
            ? collapsed.value.filter((title) => title !== section.title)
            : [...collapsed.value, section.title];
    };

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
    <DocsPanel id="docs-navigation" sticky icon="tabler:books" eyebrow="Documentation"
        title="UI Components" tone="primary" body-class="p-0"
        class="min-w-64 w-64 top-23! max-h-[calc(100dvh-108px)]">

        <TextLine slim/>

        <!-- filter -->
        <div class="px-2 pt-2">
            <label class="relative flex items-center">
                <span class="sr-only">Filter pages</span>
                <Icon name="tabler:search" aria-hidden="true" class="absolute left-2 size-4 opacity-50 pointer-events-none"/>
                <input v-model="query" type="search" placeholder="Filter pages…" autocomplete="off"
                    class="w-full h-8 pl-7.5 pr-7 rounded-md text-sm outline-none transition-300 bg-UI-bg-light/40 dark:bg-UI-bg-dark/40
                        border border-UI-bg-dark/10 dark:border-UI-bg-light/10 placeholder:opacity-60
                        focus:border-UI-primary-light dark:focus:border-UI-primary-dark [&::-webkit-search-cancel-button]:hidden"
                    @keydown.esc="query = ''">
                <button v-if="query" type="button" aria-label="Clear the filter" class="absolute right-1.5 flex-center size-5 rounded cursor-pointer opacity-60 hover:opacity-100"
                    @click="query = ''">
                    <Icon name="tabler:x" class="size-3.5"/>
                </button>
            </label>
            <p v-if="query.trim()" class="px-1 pt-1 text-2xs opacity-60" aria-live="polite">
                {{ resultCount }} {{ resultCount === 1 ? 'page' : 'pages' }}
            </p>
        </div>

        <nav ref="list" aria-label="Documentation" class="grow p-2 max-h-[calc(100dvh-208px)] overflow-y-auto scrollbar-size-1.5">
            <div v-for="section in sections" :key="section.title" class="mb-1 last:mb-0">

                <!-- section header: opens / closes the group -->
                <button v-if="section.title" type="button" :aria-expanded="isOpen(section)" v-tip="section.description"
                    class="group flex items-center gap-2 w-full px-1.5 py-1.5 rounded-md cursor-pointer text-left transition-300
                        hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5"
                    @click="toggle(section)">
                    <Icon v-if="section.icon" :name="section.icon" aria-hidden="true" class="shrink-0 size-4 opacity-60"/>
                    <span class="grow text-xs tracking-wider uppercase font-bold opacity-75">{{ section.title }}</span>
                    <span class="text-2xs tabular-nums opacity-50">{{ section.items.length }}</span>
                    <Icon name="tabler:chevron-down" aria-hidden="true" class="shrink-0 size-3.5 opacity-50 transition-300"
                        :class="isOpen(section) ? '' : '-rotate-90'"/>
                </button>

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
                                <span v-if="item.component" class="ml-auto shrink-0 text-xs font-mono font-normal tabular-nums opacity-50"
                                    :aria-label="`v${componentVersions[item.component].version}`">
                                    {{ componentVersions[item.component].version }}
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
