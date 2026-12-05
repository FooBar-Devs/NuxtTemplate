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
            danger: true,
        });
        if (ok) themeStore.resetUISettings();
    }

    function selectTheme(v: ColorTheme) {
        selectedThemeNewName.value = v.name;
        themeStore.selectTheme(v, 'random', 'fast'); // quick wipe while browsing themes
    }

    watch(() => themeStore.settingsOpen, (newVal) => {
        if (!newVal && settingsPanel.value) {
            settingsPanel.value.collapse();
        } else if (newVal && settingsPanel.value) {
            settingsPanel.value.expand();
        }
    });
</script>

<template>
    <div data-theme-editor-hide class="fixed z-5500 top-8 right-10 flex flex-col transition-300 ease-in px-6 pt-24.75 pb-6 pointer-events-none"
        :class="!themeStore.settingsOpen ? 'opacity-0 pointer-events-none blur-sm z-2000' : 'opacity-100'">
        <ContainersResizableDiv resize-bottom resize-left hide-edges
            :min-width="408" :min-height="328" :initial-height="816"
            class="overflow-hidden rounded-lg shadow-dark dark:shadow-light aspect-square z-5 wh-full
            flex-col-full text-xs dark:bg-TBD-bg-dark/50
            dark:text-TBD-text-light bg-TBD-bg-light/50 text-TBD-text-dark border border-TBD-bg-dark/10"
            :class="themeStore.settingsOpen ? 'pointer-events-auto' : 'pointer-events-none'" ref="settingsPanel"
            id="TUTORIAL_settings">

            <ContainersBGEffect/>
            
            <div class="overflow-y-auto overflow-x-hidden flex-col-full">
                <div class="w-full min-w-102 min-h-8 flex overflow-hidden text-center text-sm">
                    <div class="flex-center grow px-2 bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark">
                        {{ $t('settings.title') }}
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

                <div class="w-full min-w-102 h-fit py-2 overflow-x-hidden overflow-y-auto">

                    <!-- UI Postavke -->
                    <AppSettingsUISettings/>

                    <TextLine class="my-4"/>

                    <!-- Font Postavke -->
                    <AppSettingsFontSettings/>

                    <TextLine class="my-4"/>

                    <!-- Efekt -->
                    <AppSettingsEffectSettings/>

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
                        <AppSettingsColorEditor :selectedTheme="themeStore.selectedTheme"/>

                        <!-- Image editor -->
                        <AppSettingsImageEditor :selectedTheme="themeStore.selectedTheme"/>
                    </div>

                </div>

            </div>
        </ContainersResizableDiv>
    </div>
</template>