<script setup lang="ts">
    interface Props {
        themes: ColorTheme[];
        selectedTheme: ColorTheme;
        selectedThemeNewName: string;
        newTheme: ColorTheme;
        settingsPanel?: HTMLElement;
    }

    const props = defineProps<Props>();
    const emit = defineEmits<{
        'update:selectedThemeNewName': [value: string]
        'select': [theme: ColorTheme]
    }>();

    const themeStore = useThemeStore();
    const colorThemesDropdown = ref();

    const selectedThemeNewNameModel = computed({
        get: () => props.selectedThemeNewName,
        set: (value) => emit('update:selectedThemeNewName', value)
    });

    onMounted(() => {
        if (props.settingsPanel) {
            const resizeObserver = new ResizeObserver(() => {
                colorThemesDropdown.value?.calculateDropdownPosition();
            });
            resizeObserver.observe(props.settingsPanel);
            
            onBeforeUnmount(() => {
                resizeObserver.disconnect();
            });
        }
    });

    const { t } = useI18n();
    const MAX_CUSTOM_THEMES = 3;

    // tooltip of the create button: why it is disabled, or what it does
    const createTip = () => {
        if (themeStore.uiSettings.colorThemes.length >= MAX_CUSTOM_THEMES) return t('settings.theme.limit', { max: MAX_CUSTOM_THEMES });
        const taken = themeStore.uiSettings.colorThemes.concat(JSONIFY(defaultColorThemes)).map((theme) => theme.name).includes(props.selectedThemeNewName);
        return taken ? t('settings.theme.createNameTaken') : t('settings.theme.createTip');
    };
</script>

<template>
    <div id="tutorial-theme-selector" class="flex items-end gap-2 mt-2">
        <ButtonsButton slim outline icon :aria-label="$t('settings.theme.import')"
            @mouseenter="setTooltip($t('settings.theme.import'))" @mouseleave="setTooltip()" @click="themeStore.importTheme()">
            <Icon class="text-lg" name="tabler:upload"/>
        </ButtonsButton>
        
        <InputsText v-model="selectedThemeNewNameModel" slim :label="$t('settings.theme.newName')" 
            name="themeName" :placeholder="$t('settings.theme.newNamePlaceholder')" class="grow"/>
        
        <ButtonsButton slim outline icon :aria-label="$t('settings.theme.create')"
            @mouseenter="setTooltip(createTip())" 
            
            @mouseleave="setTooltip()" @click="themeStore.addNewTheme(selectedThemeNewName)"
            :disabled="(!newTheme || selectedThemeNewName == '' || themeStore.uiSettings.colorThemes.concat(JSONIFY(defaultColorThemes)).map(t=>t.name).includes(selectedThemeNewName)) || themeStore.uiSettings.colorThemes.length >= MAX_CUSTOM_THEMES">
            <Icon class="text-lg" name="tabler:paint"/>
        </ButtonsButton>
        <InputsDropdown :close-on-select="false" slim :label="$t('settings.theme.current')" name="colorTheme" class="w-auto! grow" :showSelectedHighlight="false"
            :model-value="themeStore.selectedTheme" :show-items-amount="5" @item-selected="(v : any) => emit('select', v as ColorTheme)" :item-height="48" :item-height-offset="32 + (themeStore.uiSettings.colorThemes.length > 0 ? 32 : 0)" ref="colorThemesDropdown" :list="JSONIFY(themes)" labelName="name"
            itemClass="h-fit! p-0!" hideDefaultItemLabel>
            <template #item="{ item, id, selected }">
                <div class="flex flex-col w-full">

                    <div v-if="id==0 && themeStore.uiSettings.colorThemes.length > 0" class="bg-TBD-bg-dark dark:bg-TBD-bg-light text-TBD-bg-light dark:text-TBD-bg-dark text-xs font-bold p-2">
                        {{ $t('settings.theme.custom') }}
                    </div>
                    <div v-if="id==themeStore.uiSettings.colorThemes.length" class="bg-TBD-bg-dark dark:bg-TBD-bg-light text-TBD-bg-light dark:text-TBD-bg-dark text-xs font-bold p-2">
                        {{ $t('settings.theme.builtIn') }}
                    </div>

                    <div class="flex flex-col min-h-fit w-full p-2"
                        :class="selected ? 'bg-TBD-primary-light/75 dark:bg-TBD-primary-dark/95 text-TBD-text-light dark:text-TBD-text-dark font-bold' : ''">
                        
                        <div class="w-full font-bold mb-1">
                            {{ item.name }}
                        </div>

                        <div class="flex flex-wrap gap-0.75" v-if="themes[id]">
                            <div v-for="color in themes[id].colors[themeStore.isDarkMode ? 'dark' : 'light']" 
                                class="h-3 aspect-square rounded-xs outline-1 bg-TBD-bg-light dark:bg-TBD-bg-dark"
                                :class="selected ? 'outline-TBD-text-light dark:outline-TBD-text-dark' : 'outline-TBD-text-dark dark:outline-TBD-text-light'" :key="color.property">
                                <div class="wh-full" :style="{ backgroundColor: color.value }" >

                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </template>
        </InputsDropdown> 
        
        <ButtonsButton slim outline icon :aria-label="$t('settings.theme.export')"
            @mouseenter="setTooltip($t('settings.theme.export'))" @mouseleave="setTooltip()" @click="themeStore.exportTheme()">
            <Icon class="text-lg" name="tabler:download"/>
        </ButtonsButton>
    </div>
</template>