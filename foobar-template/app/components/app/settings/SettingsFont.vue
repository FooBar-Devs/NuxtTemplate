<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // UI settings ⇒ Font: the interface font (cards, each previewed in its own font) and the text size.
    const themeStore = useThemeStore();
    const { t } = useI18n();

    const category = ref<'all' | AppFontCategory>('all');
    const categoryTabs = computed(() => (['all', 'sans', 'serif', 'mono', 'other'] as const)
        .map((value) => ({ value, label: t(`settings.font.categories.${value}`) })));

    const fonts = computed(() => APP_FONTS
        .filter((font) => category.value === 'all' || font.category === category.value)
        .map((font) => ({
            ...font,
            label: font.name === SYSTEM_FONT ? t('settings.font.system') : font.name,
            css: fontFamilyCss(font.name),
            selected: font.name === themeStore.uiSettings.fontFamily,
        })));

    // S · M · L · XL; the full name is the tooltip and accessible name
    const SIZE_KEYS = ['s', 'm', 'l', 'xl'] as const;
    const sizeTabs = computed(() => FONT_SCALES.map((value, index) => ({
        value, label: SIZE_KEYS[index]!.toUpperCase(), tip: t(`settings.font.sizes.${SIZE_KEYS[index]!}`),
    })));
</script>

<template>
    <div class="pl-4 pr-5 flex flex-col gap-2">

        <p class="font-bold text-lg mt-2 uppercase">
            {{ $t('settings.font.title') }}:
        </p>

        <div class="flex flex-wrap items-end justify-between gap-2">
            <ButtonsTabs v-model="category" :tabs="categoryTabs" slim variant="underline" :label="$t('settings.font.label')"/>

            <InputsHelpersInputWrapper slim :label="$t('settings.font.size')">
                <template #input>
                    <ButtonsTabs v-model="themeStore.uiSettings.fontScale" :tabs="sizeTabs" slim :label="$t('settings.font.size')"/>
                </template>
            </InputsHelpersInputWrapper>
        </div>

        <!-- one card per font: a sample and the name, both in that font (the browser downloads a font when its card shows) -->
        <div role="group" :aria-label="$t('settings.font.label')" class="grid grid-cols-3 xl:grid-cols-5 gap-2">
            <button v-for="font in fonts" :key="font.name" type="button"
                :aria-pressed="font.selected" :aria-label="font.label"
                class="relative isolate flex flex-col items-start gap-0.5 min-w-0 p-2 rounded-lg text-left cursor-pointer outline-none transition-300
                    focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                :class="font.selected
                    ? 'ring-2 ring-UI-primary-light dark:ring-UI-primary-dark'
                    : 'ring-1 ring-UI-text-dark/20 dark:ring-UI-text-light/20 hover:ring-UI-text-dark/60 dark:hover:ring-UI-text-light/60'"
                :style="{ fontFamily: font.css }"
                @click="themeStore.uiSettings.fontFamily = font.name">
                <ContainersBGEffect/>
                <span aria-hidden="true" class="text-lg leading-tight">Aa Čćžšđ</span>
                <span class="flex items-center gap-1 w-full text-xs opacity-75">
                    <span class="truncate">{{ font.label }}</span>
                    <Icon v-if="font.selected" name="tabler:check" aria-hidden="true" class="ml-auto shrink-0 text-UI-primary-light dark:text-UI-primary-dark"/>
                </span>
            </button>
        </div>
    </div>
</template>
