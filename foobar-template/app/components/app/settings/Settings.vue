<!-- @version 1.8.5 (AppSettings, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const themeStore = useThemeStore();
    const { t } = useI18n();

    debouncedWatch(
        () => themeStore.selectedTheme,
        async (theme) => {
            themeStore.updateStyle(theme, 'colors');
            themeStore.updateStyle(theme, 'images');
        }, 'theme'
    );

    defineProps({ settingsOpen: Boolean });

    const newTheme = ref<ColorTheme>(JSONIFY(defaultColorTheme));

    const colorThemesCombined = computed(() => {
        return themeStore.uiSettings.colorThemes.concat(defaultColorThemes);
    });

    const settingsPanel = ref();
    const selectedThemeNewName = ref('');
    
    onMounted(() => {
        selectedThemeNewName.value = themeStore.selectedTheme.name;
    });
    
    // keep the name field in sync when the theme is renamed elsewhere (e.g. in the visual image editor)
    watch(() => themeStore.selectedTheme.name, (name) => { selectedThemeNewName.value = name; });

    // resets the theme and every setting (custom themes are deleted too): asks first
    async function confirmReset() {
        const ok = await confirmDialog({
            title: t('settings.resetConfirm.title'),
            message: t('settings.resetConfirm.message'),
            confirmText: t('common.reset'),
            color: 'error',
        });
        if (ok) themeStore.resetUISettings();
    }

    function selectTheme(v: ColorTheme) {
        selectedThemeNewName.value = v.name;
        themeStore.selectTheme(v, 'random', 'fast'); // quick wipe while browsing themes
    }

    // the panel follows the settings button in the quick actions (its place changes with the theme button, font size,
    // window size…): the wrapper sits 100 px above the button's top and 20 px right of its left edge, so with the padding
    // the panel's top right corner is next to the button. Layout offsets (not getBoundingClientRect) ignore the
    // quick actions' slide-out translate, so the panel stays put while they are hidden.
    const anchor = ref({ top: 32, right: 40 });   // top-8 right-10 until the button is found
    const { width: windowWidth, height: windowHeight } = useWindowSize();
    const updateAnchor = () => {
        let el = document.getElementById('quick-action-settings') as HTMLElement | null;
        if (!el) return;
        let left = 0, top = 0;
        for (; el; el = el.offsetParent as HTMLElement | null) { left += el.offsetLeft; top += el.offsetTop; }
        anchor.value = { top: top - 100, right: windowWidth.value - left - 20 };
    };
    const anchorStyle = computed(() => ({ top: `${anchor.value.top}px`, right: `${anchor.value.right}px` }));

    // The panel fits in the window: from its right edge (the wrapper's padding left of the anchor) to PANEL_GAP from the
    // left edge, and from its top (the wrapper's pt-24.75) to the wrapper's bottom padding. A narrow window makes it
    // narrower than its square (the CSS max-width wins over aspect-square); resizing stays inside these limits too.
    const PANEL_MIN_WIDTH = 320;
    const PANEL_MIN_HEIGHT = 328;
    const PANEL_GAP = 16;
    const WRAPPER_PADDING = 24;     // px-6, pb-6
    const WRAPPER_TOP = 99;         // pt-24.75
    const panelMaxWidth = computed(() => Math.max(PANEL_MIN_WIDTH, windowWidth.value - anchor.value.right - WRAPPER_PADDING - PANEL_GAP));
    const panelMaxHeight = computed(() => Math.max(PANEL_MIN_HEIGHT, windowHeight.value - anchor.value.top - WRAPPER_TOP - WRAPPER_PADDING));
    onMounted(() => nextTick(updateAnchor));
    watch([windowWidth, () => themeStore.settingsOpen, () => STRINGIFY(themeStore.uiSettings)], () => nextTick(updateAnchor));
    useResizeObserver(() => document.getElementById('quick-actions'), updateAnchor);

    watch(() => themeStore.settingsOpen, (newVal) => {
        if (!newVal && settingsPanel.value) {
            settingsPanel.value.collapse();
        } else if (newVal && settingsPanel.value) {
            settingsPanel.value.expand();
        }
    });
</script>

<template>
    <div data-theme-editor-hide class="fixed z-5500 flex flex-col transition-300 ease-in px-6 pt-24.75 pb-6 pointer-events-none" :style="anchorStyle"
        :class="!themeStore.settingsOpen ? 'opacity-0 pointer-events-none blur-sm z-2000' : 'opacity-100'">
        <ContainersResizableDiv resize-bottom resize-left hide-edges
            :min-width="PANEL_MIN_WIDTH" :min-height="PANEL_MIN_HEIGHT" :initial-height="816"
            :max-width="panelMaxWidth" :max-height="panelMaxHeight" :style="{ maxWidth: `${panelMaxWidth}px` }"
            class="overflow-hidden rounded-lg shadow-dark dark:shadow-light aspect-square z-5 wh-full
            flex-col-full text-xs dark:bg-UI-bg-dark/50
            dark:text-UI-text-light bg-UI-bg-light/50 text-UI-text-dark border border-UI-bg-dark/10"
            :class="themeStore.settingsOpen ? 'pointer-events-auto' : 'pointer-events-none'" ref="settingsPanel"
            id="TUTORIAL_settings">

            <ContainersBGEffect/>
            
            <div class="overflow-y-auto overflow-x-hidden flex-col-full">
                <div class="w-full min-w-80 min-h-8 flex overflow-hidden text-center text-sm">
                    <div class="relative flex-center grow px-8 bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark">
                        {{ $t('settings.title') }}
                        <!-- close -->
                        <button type="button" :aria-label="$t('actions.settings.close')" v-tip="$t('actions.settings.close')"
                            class="absolute right-1.5 flex-center size-6 rounded cursor-pointer transition-150 hover:bg-black/15 active:scale-90
                                outline-none focus-visible:ring-2 focus-visible:ring-current"
                            @click="themeStore.settingsOpen = false">
                            <Icon name="tabler:x" aria-hidden="true" class="text-base"/>
                        </button>
                    </div>
                </div>

                <div class="w-full px-4 py-2 flex gap-2">
                    <ButtonsButton class="grow" type="button" outline slim
                        :disabled="STRINGIFY(themeStore.uiSettings) == STRINGIFY(defaultUISettings) && themeStore.selectedTheme.name == themeStore.uiSettings.selectedTheme && STRINGIFY(themeStore.selectedTheme) == STRINGIFY(themeStore.defaultTheme)"
                        color="error" @click="confirmReset">
                        {{ $t('settings.resetAll') }}
                    </ButtonsButton>
                    <ButtonsButton id="tutorial-start" type="button" outline slim @click="startAppTour()">
                        <span class="flex-center gap-1"><Icon name="tabler:route" aria-hidden="true" class="text-base"/> {{ $t('settings.startTour') }}</span>
                    </ButtonsButton>
                </div>

                <TextLine class="my-2"/>

                <div class="w-full min-w-80 h-fit py-2 overflow-x-hidden overflow-y-auto">

                    <!-- UI Postavke -->
                    <AppSettingsUI/>

                    <TextLine class="my-4"/>

                    <!-- Font Postavke -->
                    <AppSettingsFont/>

                    <TextLine class="my-4"/>

                    <!-- Efekt -->
                    <AppSettingsEffects/>

                    <TextLine class="my-4"/>

                    <div class="px-4 pb-4">
                        <p class="font-bold text-lg uppercase">{{ $t('settings.sections.themes') }}:</p>
                        
                        <!-- Theme Selector -->
                        <AppSettingsThemeSelector
                            :themes="colorThemesCombined"
                            :selectedTheme="themeStore.selectedTheme"
                            v-model:selectedThemeNewName="selectedThemeNewName"
                            :newTheme="newTheme"
                            @select="selectTheme" />

                        <!-- Theme Actions -->
                        <AppSettingsThemeActions :selectedTheme="themeStore.selectedTheme"
                            v-model:selectedThemeNewName="selectedThemeNewName" />
                        
                        <!-- Color editor -->
                        <AppSettingsThemeColorEditor :selectedTheme="themeStore.selectedTheme"/>

                        <!-- Image editor -->
                        <AppSettingsThemeImageEditor :selectedTheme="themeStore.selectedTheme"/>
                    </div>

                </div>

            </div>
        </ContainersResizableDiv>
    </div>
</template>