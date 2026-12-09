<script setup lang="ts">
    // opens the navigation drawer on screens where the sidebar is hidden (below lg)
    const navOpen = useState<boolean>('docs-nav-open', () => false);
</script>

<template>
    <header class="sticky top-2 sm:top-4 z-50 w-full shrink-0">
        <ContainersBlock no-padding class="w-full px-2.5 sm:px-3.5 py-1.5">
            <!-- the Block lays its content out in a scrolling column, so the row lives here; it clips its own overflow
                 (the tight title line spills a few px, depending on the font and text size) so the header never scrolls,
                 and its padding keeps the glyphs and focus rings inside the clip -->
            <div class="flex items-center justify-between gap-4 p-0.5 overflow-hidden">

                <div class="flex items-center gap-2 sm:gap-3">
                    <!-- MENU (below lg) -->
                    <button type="button" aria-label="Open the navigation" v-tip="'Open the navigation'"
                        :aria-expanded="navOpen" aria-controls="docs-navigation-drawer"
                        class="lg:hidden flex-center size-9 rounded-full cursor-pointer transition-300 outline-none
                            hover:bg-UI-bg-dark/5 dark:hover:bg-UI-bg-light/5
                            focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                        @click="navOpen = true">
                        <Icon name="tabler:menu-2" class="text-2xl"/>
                    </button>

                    <NuxtLink to="/" class="flex items-center gap-3 transition-300 hover:opacity-85">
                        <Logo class="size-9 sm:size-11"/>
                        <div>
                            <p class="opacity-60">Docs</p>
                            <p class="text-xl font-bold leading-4">FooBar</p>
                        </div>
                    </NuxtLink>
                </div>

                <div class="flex items-center gap-2">
                    <p class="max-sm:hidden opacity-75 text-xs!">FooBar UI Components</p>
                    <DocsShellPageMenu/>
                </div>
            </div>
        </ContainersBlock>
    </header>
</template>
