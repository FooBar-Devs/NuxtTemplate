<script setup lang="ts">
    const themeStore = useThemeStore();
    const { locale, locales, setLocale } = useI18n();

    // one tab per language, each named in its own language
    const languageTabs = computed(() => locales.value.map((item) => ({ value: item.code, label: item.name ?? item.code })));

    debouncedWatch(
        () => themeStore.uiSettings.radiusSize, async () => {
            document.documentElement.style.setProperty('--color-TBD-radius-TBD-scale', themeStore.uiSettings.radiusSize.toString());
        }, 'radiusSize'
    );
</script>

<template>
    <div class="px-4 flex">

        <div class="grow flex flex-col pr-1 gap-1">

            <div class="grid grid-cols-2">
                <div class="grow flex flex-col pr-1 gap-1">
                    <p class="font-bold text-lg uppercase">
                        {{ $t('language.title') }}:
                    </p>

                    <ButtonsTabs :model-value="locale" :tabs="languageTabs" slim :label="$t('language.title')" class="w-fit mb-1"
                        @update:model-value="(code) => setLocale(code as typeof locale)"/>
                </div>

                <div class="grow flex flex-col pr-1 gap-1">
                    <p class="font-bold text-lg uppercase">
                        {{ $t('settings.sections.quickActions') }}:
                    </p>

                    <InputsCheckBox slim v-model="themeStore.uiSettings.showQuickActionsOnHover"
                        :label="$t('settings.ui.showOnHover')" name="showQuickActionsOnHover"/>

                    <InputsCheckBox slim v-model="themeStore.uiSettings.showThemeButton"
                        :label="$t('settings.ui.showThemeButton')" name="showThemeButton"/>
                </div>
            </div>

            <p class="font-bold text-lg mt-2 uppercase">
                {{ $t('settings.sections.effects') }}:
            </p>                        
            
            <InputsCheckBox slim v-model="themeStore.uiSettings.glassEffect"
                :label="$t('settings.ui.glass')" name="glassEffect"/>
            
            <div class="transition-300 -mb-1"
                :class="themeStore.uiSettings.glassEffect ? 'opacity-100 h-11': 'opacity-0 h-0 pointer-events-none'">
                <InputsHelpersLabel :label="$t('settings.ui.glassStrength')" class="-mb-1 ml-1 mt-1" />
                <div class="flex items-center gap-2">
                    <Icon name="tabler:refresh" @click="themeStore.uiSettings.blurStrength = 8"
                        class="text-lg cursor-pointer hover:rotate-15 hover:opacity-75 transition-150 active:hover:rotate-90" 
                        :class="themeStore.uiSettings.blurStrength == 8 ? 'opacity-25 pointer-events-none active:hover:rotate-0' : ''"
                        @mouseenter="setTooltip($t('common.resetToDefault'))" @mouseleave="setTooltip()"/>
                    <Slider class="my-2 min-h-2 h-2 w-full self-center tbd-slider"
                        v-model="themeStore.uiSettings.blurStrength" :min="1" :max="100"
                        showTooltip="focus" :merge="1" :lazy="false"/>
                </div>
            </div>
            
            <div class="transition-300 -mb-1">
                <InputsHelpersLabel :label="$t('settings.ui.cardOpacity')" class="-mb-1 ml-1 mt-1" />
                <div class="flex items-center gap-2">
                    <Icon name="tabler:refresh" @click="themeStore.uiSettings.cardOpacity = 0.25"
                        class="text-lg cursor-pointer hover:rotate-15 hover:opacity-75 transition-150 active:hover:rotate-90" 
                        :class="themeStore.uiSettings.cardOpacity == 0.25 ? 'opacity-25 pointer-events-none active:hover:rotate-0' : ''"
                        @mouseenter="setTooltip($t('common.resetToDefault'))" @mouseleave="setTooltip()"/>
                    <Slider class="my-2 min-h-2 h-2 w-full self-center tbd-slider"
                        v-model="themeStore.uiSettings.cardOpacity" :min="0" :max="1"
                        showTooltip="focus" :merge="0.1" :lazy="false" :step="-1"/>
                </div>
            </div>
            
            <div class="transition-300 -mb-1">
                <InputsHelpersLabel :label="$t('settings.ui.radius')" class="-mb-1 ml-1 mt-1" />
                <div class="flex items-center gap-2">
                    <Icon name="tabler:refresh" @click="themeStore.uiSettings.radiusSize = 1"
                        class="text-lg cursor-pointer hover:rotate-15 hover:opacity-75 transition-150 active:hover:rotate-90" 
                        :class="themeStore.uiSettings.radiusSize == 1 ? 'opacity-25 pointer-events-none active:hover:rotate-0' : ''"
                        @mouseenter="setTooltip($t('common.resetToDefault'))" @mouseleave="setTooltip()"/>
                    <Slider class="my-2 min-h-2 h-2 w-full self-center tbd-slider"
                        v-model="themeStore.uiSettings.radiusSize" :min="0" :max="4"
                        showTooltip="focus" :merge="1" :lazy="false" :step="-1"/>
                </div>
            </div>

            <p class="font-bold text-lg mt-2 uppercase">
                {{ $t('settings.font.title') }}:
            </p>
            <AppSettingsFontSettings/>
        </div>
    </div>
</template>