<script setup lang="ts">
    import { docsSections } from '~/utils/docs/navigation';

    // component categories from the docs navigation (skips the overview and the guidelines), so new pages show up here
    const categories = docsSections.filter((section) => section.title && section.title !== 'Guidelines' && section.items.length);
    const componentCount = categories.reduce((sum, section) => sum + section.items.length, 0);

    const highlights = [
        { icon: 'tabler:palette', title: 'Themeable', text: 'Colours, radius, glass and images come from the theme, editable live in the settings.' },
        { icon: 'tabler:accessible', title: 'Accessible', text: 'Keyboard support, focus rings and screen-reader roles are built into every component.' },
        { icon: 'tabler:book', title: 'Documented', text: 'Every component has a page with examples, a live playground and full API tables.' },
    ];
</script>

<template>
    <div class="w-full self-baseline px-window py-8 text-TBD-text-dark dark:text-TBD-text-light">
        <div class="mx-auto flex w-full max-w-6xl flex-col gap-6">

            <!-- HERO -->
            <section class="relative isolate overflow-hidden rounded-2xl border border-TBD-bg-dark/10 shadow-dark dark:border-TBD-bg-light/10 dark:shadow-light">
                <ContainersBGEffect/>

                <div class="flex flex-col gap-6 p-6 sm:p-10">
                    <div class="flex items-center gap-3">
                        <Logo class="size-12"/>
                        <TextMark color="primary" outline>FooBar UI</TextMark>
                    </div>

                    <div class="flex flex-col gap-3">
                        <h1 class="text-3xl font-bold leading-tight sm:text-5xl">
                            Themeable Vue components,<br class="hidden sm:block"/> documented and ready to use.
                        </h1>
                        <p class="max-w-3xl text-sm leading-6 opacity-80 sm:text-base">
                            A Nuxt + Tailwind component library with live theme customization. Browse each component's
                            reference page for usage, examples and a playground to try every option.
                        </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2.5">
                        <ButtonsButton to="/components" :underline="false">
                            <Icon name="tabler:book" class="text-lg mr-1.5"/> Open docs
                        </ButtonsButton>
                        <ButtonsButton to="/components/inputs/text" outline :underline="false">
                            <Icon name="tabler:forms" class="text-lg mr-1.5"/> Text input example
                        </ButtonsButton>
                        <ButtonsButton to="/components/guidelines/ui" outline color="neutral" :underline="false">
                            <Icon name="tabler:brush" class="text-lg mr-1.5"/> UI guidelines
                        </ButtonsButton>
                    </div>

                    <p class="flex flex-wrap items-center gap-2 text-xs opacity-60">
                        <span>{{ componentCount }} components</span>
                        <span aria-hidden="true" class="size-1 rounded-full bg-current"/>
                        <span>{{ categories.length }} categories</span>
                        <span aria-hidden="true" class="size-1 rounded-full bg-current"/>
                        <span>light &amp; dark themes</span>
                    </p>
                </div>
            </section>

            <!-- HIGHLIGHTS -->
            <section class="grid gap-4 sm:grid-cols-3" aria-label="Highlights">
                <div v-for="item in highlights" :key="item.title"
                    class="relative isolate overflow-hidden flex gap-3 p-4 rounded-xl border border-TBD-bg-dark/10 dark:border-TBD-bg-light/10">
                    <ContainersBGEffect/>
                    <span class="flex-center shrink-0 size-9 rounded-lg bg-TBD-primary-light/15 text-TBD-primary-light dark:bg-TBD-primary-dark/15 dark:text-TBD-primary-dark">
                        <Icon :name="item.icon" class="text-xl"/>
                    </span>
                    <div class="flex flex-col gap-0.5">
                        <p class="font-bold text-sm">{{ item.title }}</p>
                        <p class="text-xs leading-5 opacity-75">{{ item.text }}</p>
                    </div>
                </div>
            </section>

            <!-- CATEGORIES -->
            <section class="flex flex-col gap-3" aria-labelledby="home-components">
                <div class="flex items-end justify-between gap-3">
                    <h2 id="home-components" class="text-xl font-bold">Components</h2>
                    <NuxtLink to="/components" class="text-xs opacity-70 hover:opacity-100 hover:underline">View all docs ⇒</NuxtLink>
                </div>

                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div v-for="section in categories" :key="section.title"
                        class="relative isolate overflow-hidden flex flex-col gap-2 p-4 rounded-xl border border-TBD-bg-dark/10 shadow-dark dark:border-TBD-bg-light/10 dark:shadow-light">
                        <ContainersBGEffect/>

                        <div class="flex items-center justify-between gap-2">
                            <h3 class="font-bold">{{ section.title }}</h3>
                            <TextMark color="neutral">{{ section.items.length }}</TextMark>
                        </div>

                        <ul class="flex flex-col">
                            <li v-for="item in section.items" :key="item.title">
                                <NuxtLink :to="item.path" class="group flex items-center gap-2 -mx-2 px-2 py-1.5 rounded-md text-sm transition-300
                                    hover:bg-TBD-text-dark/5 dark:hover:bg-TBD-text-light/5 outline-none
                                    focus-visible:ring-2 focus-visible:ring-TBD-primary-light dark:focus-visible:ring-TBD-primary-dark">
                                    <Icon :name="item.icon" class="shrink-0 text-base opacity-60 group-hover:opacity-100 group-hover:text-TBD-primary-light dark:group-hover:text-TBD-primary-dark transition-300"/>
                                    <span class="truncate">{{ item.title }}</span>
                                    <Icon name="tabler:chevron-right" class="ml-auto shrink-0 opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0 transition-300"/>
                                </NuxtLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>
