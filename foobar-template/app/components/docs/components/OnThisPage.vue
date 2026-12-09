<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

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

    // shared with the header's page menu (DocsShellPageMenu), which shows these links below xl, where this panel is hidden
    const pageSections = useState<DocsSectionLink[]>('docs-page-sections', () => []);
    const pageActiveIds = useState<string[]>('docs-page-active', () => []);
    watch(activeSectionIds, (ids) => pageActiveIds.value = [...ids], { immediate: true });
    onMounted(() => pageSections.value = props.sections);
    // the next page may already have registered its own sections, so clear only ours
    onUnmounted(() => {
        if (toRaw(pageSections.value) === toRaw(props.sections)) pageSections.value = [];
    });

    // The fixed quick actions (app.vue) sit at the top right, where this sticky panel also sits on most screens.
    // While they are shown and overlap it, the panel sticks below them instead of under them.
    const STICKY_TOP = 92;  // px, same as top-23
    const panel = useTemplateRef<ComponentPublicInstance>('panel');
    const stickyTop = ref(STICKY_TOP);
    const panelStyle = computed(() => ({
        top: `${stickyTop.value}px`,
        maxHeight: `calc(100dvh - ${stickyTop.value + 16}px)`,
    }));

    // measures the quick actions against the panel and moves the panel's sticky top below them when they overlap
    const clearQuickActions = () => {
        const actions = document.getElementById('quick-actions');
        const strip = actions?.parentElement?.parentElement;
        const box = (panel.value?.$el as HTMLElement | undefined)?.getBoundingClientRect();
        if (!actions || !strip || !box?.width) return void (stickyTop.value = STICKY_TOP);
        const stripBox = strip.getBoundingClientRect();
        const overlaps = !actions.hasAttribute('inert') && stripBox.left < box.right && stripBox.right > box.left;
        stickyTop.value = overlaps ? Math.round(stripBox.bottom) + 16 : STICKY_TOP;
    };

    useEventListener(window, 'resize', useThrottleFn(clearQuickActions, 100, true));

    onMounted(() => {
        // re-measure when the actions are shown / hidden or change size (text size, language)
        const actions = document.getElementById('quick-actions');
        const strip = actions?.parentElement?.parentElement;
        const mutations = new MutationObserver(clearQuickActions);
        if (actions) mutations.observe(actions, { attributes: true, attributeFilter: ['inert'] });
        const resizes = new ResizeObserver(clearQuickActions);
        if (strip) resizes.observe(strip);
        clearQuickActions();
        onUnmounted(() => {
            mutations.disconnect();
            resizes.disconnect();
        });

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
    <DocsPanel eyebrow="Page" title="On This Page" tone="primary" bodyClass="p-2" ref="panel" :style="panelStyle"
        class="max-xl:hidden! min-w-48 w-48 shrink-0 overflow-y-auto scrollbar-size-1.5 transition-[top] duration-300" sticky>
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
                                ? 'bg-UI-text-light dark:bg-UI-text-dark'
                                : 'bg-UI-text-dark/50 group-hover/button:bg-UI-text-dark/75 dark:bg-UI-text-light/50 dark:group-hover/button:bg-UI-text-light/75'"/>
                        <span class="text-left">
                            {{ section.title }}
                        </span>
                    </div>
                </ButtonsButton>
            </a>
        </div>
    </DocsPanel>
</template>