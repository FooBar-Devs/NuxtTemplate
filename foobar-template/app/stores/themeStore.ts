import { ref } from 'vue';
import { defineStore } from 'pinia';

// Theme state and actions. The DOM work, the light / dark reveal, lookups and import / export live in
// utils/themes/theme.ts; this store only holds the state and wires it to those helpers.
export const useThemeStore = defineStore('themeStore', () => {

    // #region STATE
        // mode & app flags
        const isDarkMode   = ref(false);
        const fun          = ref(true);           // background images
        const effects      = ref(true);           // animated theme effect (utils/effects)
        const settingsOpen = ref(false);
        const quickActionsCollapsed = ref(false); // the quick action buttons (top right) slid away
        const updating     = ref(false);          // popup lock (pushPopup)
        const layoutWidth  = ref('max-w-5xl');

        // themes: the selected one (with unsaved edits) and its saved state (for resets)
        const selectedTheme = ref(cloneTheme(defaultColorTheme));
        const defaultTheme  = ref(cloneTheme(defaultColorTheme));

        // UI settings (custom themes, glass, radius, quick actions…)
        const uiSettings = ref(cloneTheme(defaultUISettings));
        // how shown Markdown reads (InputsMarkdown's settings), kept with the other UI settings
        const readingPreferences = computed<ReadingPreferences>({
            get: () => normalizeReadingPreferences(uiSettings.value.readingPreferences),
            set: (value) => { uiSettings.value.readingPreferences = normalizeReadingPreferences(value); },
        });
    // #endregion


    // #region MODE (LIGHT / DARK)
        const variant = computed<ThemeVariant>(() => isDarkMode.value ? 'dark' : 'light');

        // writes the theme's colours, the radius scale and the mode to the document. Both variants: the other one first,
        // so its own tokens (bg-dark, primary-dark… in light mode) are this theme's too, not left over from an earlier
        // theme (classes like bg-UI-bg-dark in light mode use them); the active one last, as it shares the text-* and
        // scrollbar names
        const applyTheme = () => {
            const other: ThemeVariant = variant.value === 'dark' ? 'light' : 'dark';
            const colors = [...selectedTheme.value.colors[other], ...selectedTheme.value.colors[variant.value]];
            applyThemeToRoot(colors, isDarkMode.value, uiSettings.value.radiusSize);
        };

        // light / dark switch; with an origin (viewport px, e.g. the toggle's centre) it is revealed by a circle from there.
        // nextTick: Vue's re-render is part of the new snapshot.
        const setDarkMode = (dark: boolean, origin?: ThemeRevealOrigin, speed?: ThemeAnimationSpeed) =>
            revealThemeChange(dark, origin, () => {
                isDarkMode.value = dark;
                applyTheme();
                return nextTick();
            }, speed);

        const toggleTheme = (origin?: ThemeRevealOrigin, speed?: ThemeAnimationSpeed) => setDarkMode(!isDarkMode.value, origin, speed);
    // #endregion


    // #region AUTO-APPLY
        // any change of the theme's colours (selecting, cycling, importing, deleting, resetting, editing) or of the radius
        // scale is applied automatically. Not the mode: setDarkMode applies it itself, inside the reveal transition.
        watch(
            () => [selectedTheme.value.colors, uiSettings.value.radiusSize],
            () => withoutTransitions(applyTheme),
            { deep: true },
        );

        // font and text size (--app-font, --font-scale). Settings saved before fonts existed get the defaults.
        watch(
            () => [uiSettings.value.fontFamily, uiSettings.value.fontScale],
            () => {
                if (!findAppFont(uiSettings.value.fontFamily)) uiSettings.value.fontFamily = DEFAULT_FONT;
                if (!FONT_SCALES.includes(uiSettings.value.fontScale as typeof FONT_SCALES[number])) uiSettings.value.fontScale = DEFAULT_FONT_SCALE;
                applyFontVars(uiSettings.value);
            },
            { immediate: true },
        );

        // the chosen effect; settings saved before effects existed (or with an unknown id) get 'auto'
        watch(
            () => uiSettings.value.effect,
            (effect) => { if (effect !== AUTO_EFFECT && !isEffectId(effect)) uiSettings.value.effect = AUTO_EFFECT; },
            { immediate: true },
        );

        // glass surfaces read --card-opacity / --card-blur
        watch(
            () => [uiSettings.value.cardOpacity, uiSettings.value.glassEffect, uiSettings.value.blurStrength],
            () => applyGlassVars(uiSettings.value),
            { immediate: true },
        );
    // #endregion


    // #region THEME SELECTION
    // makes theme the selected one (and its saved state, for resets)
        const setTheme = (theme: ColorTheme) => {
            selectedTheme.value = cloneTheme(theme);
            defaultTheme.value  = cloneTheme(theme);
        };

        // switches to theme with a luma wipe (direction: one of the 8, or 'random'); nextTick: the re-render is in the snapshot
        const wipeToTheme = (theme: ColorTheme, direction?: ThemeWipeDirection | 'random', speed?: ThemeAnimationSpeed) =>
            wipeThemeChange(() => {
                setTheme(theme);
                applyTheme();
                return nextTick();
            }, direction, speed);

        const selectTheme = (theme: ColorTheme, direction?: ThemeWipeDirection | 'random', speed?: ThemeAnimationSpeed) =>
            wipeToTheme(theme, direction, speed);

        const cycleThemes = (direction?: ThemeWipeDirection | 'random', speed?: ThemeAnimationSpeed) => {
            const next = getNextTheme(allColorThemes(uiSettings.value.colorThemes), selectedTheme.value.name);
            if (next) wipeToTheme(next, direction, speed);
        };

        // drops unsaved edits: back to the saved state
        const resetTheme = () => {
            selectedTheme.value.colors = cloneTheme(defaultTheme.value.colors);
            selectedTheme.value.images = cloneTheme(defaultTheme.value.images);
            selectedTheme.value.name   = defaultTheme.value.name;
        };
    // #endregion


    // #region CUSTOM THEMES (SAVED IN UI SETTINGS)
        // saves the selected theme as a new custom theme
        const addNewTheme = (name: string): void => {
            const newTheme: ColorTheme = {
                name,
                colors: cloneTheme(selectedTheme.value.colors),
                images: cloneTheme(selectedTheme.value.images),
            };
            uiSettings.value.colorThemes.push(newTheme);
            setTheme(newTheme);
        };

        // saves the selected theme over its saved custom version, under a (new) name
        const updateTheme = (newThemeName: string) => {
            const index = uiSettings.value.colorThemes.findIndex((ct) => ct.name === defaultTheme.value.name);
            if (index === -1) return;

            selectedTheme.value.name = newThemeName;
            uiSettings.value.colorThemes[index] = cloneTheme(selectedTheme.value);
            defaultTheme.value = cloneTheme(selectedTheme.value);
        };

        // writes the selected theme's colours or images back to the saved custom theme of the same name
        const updateStyle = (theme: ColorTheme, key: 'colors' | 'images') => {
            const saved = uiSettings.value.colorThemes.find((ct) => ct.name === selectedTheme.value.name);
            if (saved) Object.assign(saved, { [key]: cloneTheme(theme[key]) });
        };

        // deletes the selected custom theme and falls back to the default theme
        const deleteTheme = () => {
            uiSettings.value.colorThemes = uiSettings.value.colorThemes.filter((t) => t.name !== selectedTheme.value.name);
            setTheme(defaultColorTheme);
        };
    // #endregion


    // #region COLOURS
        // the colour as saved in the theme (before unsaved edits)
        const getDefaultColorValue = (variant: ThemeVariant, property: string): RootColor | undefined =>
            findThemeColor(defaultTheme.value.colors[variant], property);

        const resetColor = (variant: ThemeVariant, property: string) => {
            const defaultColor = getDefaultColorValue(variant, property);
            const selected = findThemeColor(selectedTheme.value.colors[variant], property);
            if (defaultColor && selected) selected.value = defaultColor.value;
        };
    // #endregion


    // #region IMAGES
        const addImage        = (variant: ThemeVariant) => selectedTheme.value.images[variant].push(createThemeImage());
        const deleteImage     = (variant: ThemeVariant, index: number) => selectedTheme.value.images[variant].splice(index, 1);
        const getImagePreview = (image: ThemeImage): string => getThemeImagePreview(image);
    // #endregion


    // #region IMPORT / EXPORT
        const exportTheme = () => downloadThemeFile(selectedTheme.value);

        // asks for a theme JSON file, validates it and adds it as a custom theme (warns on a bad format or a taken name)
        const importTheme = async () => {
            const popup = (msg: Parameters<typeof getMessage>[0], message: string) =>
                pushPopup(getMessage(msg), { unlock: updating, unlockDelay: 1000, log: { location: 'themeStore - importTheme()', message } });

            try {
                const file = await pickJsonFile();
                if (!file) return; // cancelled

                const imported: unknown = JSON.parse(await file.text());
                if (!isColorTheme(imported))
                    return popup(THEME_MSGS.INVALID_THEME_FORMAT__WARNING, 'Invalid theme format');
                if (allColorThemes(uiSettings.value.colorThemes).some((ct) => ct.name === imported.name))
                    return popup(THEME_MSGS.THEME_NAME_ALREADY_EXISTS__WARNING, 'Theme with the same name already exists');

                uiSettings.value.colorThemes.push(imported);
                setTheme(imported);
            } catch (error) {
                popup(THEME_MSGS.THEME__ERROR, error instanceof Error ? error.message : 'Unknown error');
            }
        };
        // #endregion


    // #region RESETS
        // default theme and settings, closes the settings panel
        function resetUISettings() {
            setTheme(defaultColorTheme);
            uiSettings.value = cloneTheme(defaultUISettings);
            settingsOpen.value = false;
        }

        // everything, incl. the mode (from the system preference)
        function $reset() {
            isDarkMode.value  = window.matchMedia('(prefers-color-scheme: dark)').matches;
            fun.value         = true;
            effects.value     = true;
            layoutWidth.value = 'max-w-5xl';
            resetUISettings();
            applyTheme(); // the mode may have changed too
        }
    // #endregion


    return {
        // state
        isDarkMode, fun, effects, settingsOpen, quickActionsCollapsed, updating, layoutWidth,
        selectedTheme, defaultTheme, uiSettings, readingPreferences,

        // mode
        applyTheme, setDarkMode, toggleTheme,

        // theme selection
        selectTheme, cycleThemes, resetTheme,

        // custom themes
        addNewTheme, updateTheme, updateStyle, deleteTheme,

        // colours & images
        getDefaultColorValue, resetColor,
        addImage, deleteImage, getImagePreview,

        // import / export
        exportTheme, importTheme,

        // resets
        resetUISettings, $reset,
    };
}, {
    persist: {
        storage: localStorage,
        // only user choices; runtime state (updating: the popup lock, settingsOpen, quickActionsCollapsed) starts fresh on every load
        pick: ['isDarkMode', 'fun', 'effects', 'selectedTheme', 'defaultTheme', 'uiSettings', 'layoutWidth'],
    },
});
