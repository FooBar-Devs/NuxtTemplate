<script setup lang="ts">
    interface DocsSectionLink {
        id: string;
        title: string;
    }

    const props = defineProps<{
        sections: DocsSectionLink[];
    }>();

    const activeSectionIds = ref<Set<string>>(
        new Set(props.sections[0]?.id ? [props.sections[0].id] : [])
    );

    onMounted(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visibleSections = new Set(activeSectionIds.value);

                entries.forEach((entry) => {
                    entry.isIntersecting
                        ? visibleSections.add(entry.target.id)
                        : visibleSections.delete(entry.target.id);
                });

                activeSectionIds.value = visibleSections;
            },
            { rootMargin: '-20% 0px -20% 0px' }
        );

        props.sections.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        // The app scrolls inside a fixed container (app.vue), not the window,
        // so listen in the capture phase and read the element that scrolled.
        const handleScroll = (event: Event) => {
            const target = event.target;
            const scroller = target instanceof HTMLElement ? target : document.documentElement;
            const atBottom =
                scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;

            if (atBottom) {
                const lastSection = props.sections.at(-1);

                if (lastSection) {
                    activeSectionIds.value = new Set([lastSection.id]);
                }
            }
        };

        document.addEventListener('scroll', handleScroll, { passive: true, capture: true });

        onUnmounted(() => {
            observer.disconnect();
            document.removeEventListener('scroll', handleScroll, { capture: true });
        });
    });
</script>

<template>
    <DocsPanel eyebrow="Page" title="On This Page" tone="primary" bodyClass="p-2" class="min-w-48 w-48 top-23! max-h-[calc(100dvh-108px)] overflow-y-auto scrollbar-size-1.5" sticky>
        <div class="flex flex-col gap-1">
            <NuxtLink to="/components">
                <ButtonsButton slim class="w-full" color="neutral">
                    <div class="flex-full justify-between items-center">
                        <span>Back to Docs Home</span>
                        <Icon name="tabler:arrow-left" class="text-base"/>
                    </div>
                </ButtonsButton>
            </NuxtLink>

            <TextLine slim class="my-1"/>

            <a v-for="section in sections" :key="section.id" :href="`#${section.id}`">
                <ButtonsButton slim class="w-full h-fit"
                    :outline="!activeSectionIds.has(section.id)"
                    :color="activeSectionIds.has(section.id) ? 'primary' : 'neutral'">
                    <div class="w-full flex items-center gap-2 py-1.5 justify-start">
                        <span class="size-1.5 rounded-full transition-300"
                            :class="activeSectionIds.has(section.id)
                                ? 'bg-TBD-text-light dark:bg-TBD-text-dark'
                                : 'bg-TBD-text-dark/50 group-hover/button:bg-TBD-text-dark/75 dark:bg-TBD-text-light/50 dark:group-hover/button:bg-TBD-text-light/75'"/>
                        <span class="text-left">
                            {{ section.title }}
                        </span>
                    </div>
                </ButtonsButton>
            </a>
        </div>
    </DocsPanel>
</template>