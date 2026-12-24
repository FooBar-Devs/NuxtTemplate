<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Settings ⇒ Themes: import / new name / create / export, then every theme as a card with a small preview of it
    // in the current mode (background, text, primary, accents) and its animated effect. Custom themes come first.
    interface Props {
        themes: ColorTheme[];
        selectedTheme: ColorTheme;
        selectedThemeNewName: string;
        newTheme: ColorTheme;
    }

    const props = defineProps<Props>();
    const emit = defineEmits<{
        'update:selectedThemeNewName': [value: string]
        'select': [theme: ColorTheme]
    }>();

    const themeStore = useThemeStore();
    const { t } = useI18n();

    const selectedThemeNewNameModel = computed({
        get: () => props.selectedThemeNewName,
        set: (value) => emit('update:selectedThemeNewName', value)
    });

    const MAX_CUSTOM_THEMES = 3;

    // tooltip of the create button: why it is disabled, or what it does
    const createTip = () => {
        if (themeStore.uiSettings.colorThemes.length >= MAX_CUSTOM_THEMES) return t('settings.theme.limit', { max: MAX_CUSTOM_THEMES });
        const taken = themeStore.uiSettings.colorThemes.concat(JSONIFY(defaultColorThemes)).map((theme) => theme.name).includes(props.selectedThemeNewName);
        return taken ? t('settings.theme.createNameTaken') : t('settings.theme.createTip');
    };

    // cards in the current mode; the custom themes are the first ones in the list
    const groups = computed(() => {
        const mode: ThemeVariant = themeStore.isDarkMode ? 'dark' : 'light';
        const customCount = themeStore.uiSettings.colorThemes.length;
        const cards = props.themes.map((theme, index) => {
            const effectId = THEME_EFFECTS[theme.name];
            return {
                theme,
                custom: index < customCount,
                selected: theme.name === themeStore.selectedTheme.name,
                swatch: themeSwatch(theme, mode),
                effect: effectId ? { icon: EFFECTS[effectId].icon, name: t(`settings.effect.names.${effectId}`) } : null,
            };
        });
        return [
            { key: 'custom', label: t('settings.theme.custom'), cards: cards.filter((card) => card.custom) },
            { key: 'builtIn', label: t('settings.theme.builtIn'), cards: cards.filter((card) => !card.custom) },
        ].filter((group) => group.cards.length);
    });

    // theme images in the preview: a "mini viewport" the size of the window, scaled down to fit the card width. Its
    // transform makes it the containing block of the fixed images, so they sit where they do on the page.
    // The preview has the window's aspect ratio, so the whole page fits exactly, but it is never taller than
    // MIN_PREVIEW_ASPECT allows (a narrow, upright window): then it shows the top of the page.
    const MIN_PREVIEW_ASPECT = 4 / 3;
    const previewEls = ref<HTMLElement[]>([]);
    const { width: previewWidth } = useElementSize(() => previewEls.value[0], undefined, { box: 'border-box' });
    const { width: windowWidth, height: windowHeight } = useWindowSize();
    const previewAspect = computed(() => {
        const width = Math.max(1, windowWidth.value);
        const height = Math.max(1, windowHeight.value);
        return width / height < MIN_PREVIEW_ASPECT ? `${MIN_PREVIEW_ASPECT}` : `${width} / ${height}`;
    });
    const miniViewport = computed(() => ({
        width: `${windowWidth.value}px`,
        height: `${windowHeight.value}px`,
        transform: `scale(${previewWidth.value / Math.max(1, windowWidth.value)})`,
    }));

    // At most MAX_ROWS rows of cards in view, the rest scrolls. A card's height follows the window's aspect ratio, so it
    // is measured; the calc adds the gaps between the rows and the grid's padding (room for the rings and the hover lift).
    const MAX_ROWS = 2;
    const cardEls = ref<HTMLElement[]>([]);
    const { height: cardHeight } = useElementSize(() => cardEls.value[0], undefined, { box: 'border-box' });
    const gridMaxHeight = computed(() => cardHeight.value
        ? `calc(${MAX_ROWS * cardHeight.value}px + ${MAX_ROWS - 1} * 0.5rem + 0.5rem)`
        : undefined);

    // like AppBackground: 'transparent' = an invisible pixel (the style draws a background), empty = a placeholder
    const TRANSPARENT_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const imageSrc = (image: ThemeImage) => image.url === 'transparent' ? TRANSPARENT_PIXEL : image.url || 'https://picsum.photos/200';
</script>

<template>
    <div id="tutorial-theme-selector" class="@container flex flex-col gap-3 mt-2 pb-3">
        <div class="flex items-end gap-2">
            <ButtonsButton slim outline icon :aria-label="$t('settings.theme.import')"
                @mouseenter="setTooltip($t('settings.theme.import'))" @mouseleave="setTooltip()" @click="themeStore.importTheme()">
                <Icon class="text-lg" name="tabler:upload"/>
            </ButtonsButton>

            <InputsText v-model="selectedThemeNewNameModel" slim :label="$t('settings.theme.newName')"
                name="themeName" :placeholder="$t('settings.theme.newNamePlaceholder')" class="grow"/>

            <ButtonsButton slim outline icon :aria-label="$t('settings.theme.create')"
                @mouseenter="setTooltip(createTip())" @mouseleave="setTooltip()" @click="themeStore.addNewTheme(selectedThemeNewName)"
                :disabled="(!newTheme || selectedThemeNewName == '' || themeStore.uiSettings.colorThemes.concat(JSONIFY(defaultColorThemes)).map(t=>t.name).includes(selectedThemeNewName)) || themeStore.uiSettings.colorThemes.length >= MAX_CUSTOM_THEMES">
                <Icon class="text-lg" name="tabler:paint"/>
            </ButtonsButton>

            <ButtonsButton slim outline icon :aria-label="$t('settings.theme.export')"
                @mouseenter="setTooltip($t('settings.theme.export'))" @mouseleave="setTooltip()" @click="themeStore.exportTheme()">
                <Icon class="text-lg" name="tabler:download"/>
            </ButtonsButton>
        </div>

        <div v-for="group in groups" :key="group.key" class="flex flex-col gap-1.5">
            <InputsHelpersLabel :label="group.label" class="ml-1"/>

            <!-- columns by the panel's width (not the window's); at most two rows, the others scroll (row by row); p-1 / -m-1 keeps the rings and the hover lift visible -->
            <div role="group" :aria-label="group.label" class="grid grid-cols-2 @md:grid-cols-3 @2xl:grid-cols-4 auto-rows-max gap-2 -m-1 p-1 overflow-y-auto snap-y scroll-p-1"
                :style="{ maxHeight: gridMaxHeight }">
                <button v-for="card in group.cards" :key="card.theme.name" ref="cardEls" type="button"
                    :aria-pressed="card.selected" :aria-label="card.theme.name"
                    class="group relative isolate flex flex-col min-w-0 snap-start rounded-lg overflow-hidden text-left cursor-pointer transition-300 outline-none
                        hover:-translate-y-0.5
                        focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                    :class="card.selected
                        ? 'ring-2 ring-UI-primary-light dark:ring-UI-primary-dark'
                        : 'ring-1 ring-UI-text-dark/30 dark:ring-UI-text-light/25 hover:ring-UI-text-dark/60 dark:hover:ring-UI-text-light/60'"
                    @click="emit('select', card.theme)">

                    <!-- preview: the theme's page in the current mode -->
                    <div ref="previewEls" class="relative isolate flex flex-col justify-between p-2 overflow-hidden" aria-hidden="true"
                        :style="{ aspectRatio: previewAspect }">
                        <!-- the page in miniature: the theme gradient and its images in one isolated layer (like #app-root),
                            so the images' opacity / mix-blend-mode / filters blend with the gradient as on the page -->
                        <div class="absolute top-0 left-0 isolate origin-top-left pointer-events-none"
                            :style="{ ...miniViewport, background: card.swatch.background }">
                            <!-- hidden like on the page while the background images are off (quick actions) -->
                            <img v-for="(image, index) in card.theme.images[themeStore.isDarkMode ? 'dark' : 'light']" :key="index" v-show="themeStore.fun && !image.hidden"
                                class="fixed pointer-events-none" :style="image.style" :src="imageSrc(image)" alt="" loading="lazy">
                        </div>
                        <div class="relative flex items-center justify-between gap-1">
                            <span class="text-sm font-bold leading-none" :style="{ color: card.swatch.text }">Aa</span>
                            <span class="px-1.5 rounded-sm text-2xs font-bold leading-4" :style="{ background: card.swatch.primary, color: card.swatch.onPrimary }">Aa</span>
                        </div>
                        <div class="relative flex gap-1">
                            <span v-for="accent in card.swatch.accents" :key="accent.name" class="size-2.5 rounded-full ring-1 ring-black/10"
                                :style="{ background: accent.value }"/>
                        </div>
                    </div>

                    <!-- name, the theme's effect, selected mark -->
                    <div class="relative flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-b-lg 
                        border-t border-UI-text-dark/30 dark:border-UI-text-light/25">
                        <ContainersBGEffect/>
                        <span class="truncate">{{ card.theme.name }}</span>
                        <span class="ml-auto flex items-center gap-1 shrink-0">
                            <Icon v-if="card.effect" :name="card.effect.icon" aria-hidden="true" class="opacity-50"
                                @mouseenter="setTooltip(card.effect.name)" @mouseleave="setTooltip()"/>
                            <Icon v-if="card.selected" name="tabler:check" aria-hidden="true" class="text-UI-primary-light dark:text-UI-primary-dark"/>
                        </span>
                    </div>
                </button>
            </div>
        </div>
    </div>
</template>
