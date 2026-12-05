// Visual image editor - theme tab: name, save / new / reset, colours.
// Part of composables/useVisualImageEditor.ts (see there).
import type { createEditorBase } from './base';
import type { useEditorSelection } from './selection';
import type { useEditorHistory } from './history';

export type UseEditorThemeDeps = Pick<ReturnType<typeof createEditorBase>, 'themeStore'> & Pick<ReturnType<typeof useEditorSelection>, 'activeVariant' | 'selected' | 'images' | 'formKey'> & Pick<ReturnType<typeof useEditorHistory>, 'initial' | 'clearHistory'>;

export function useEditorTheme(ctx: UseEditorThemeDeps) {
    const {
        themeStore,
        activeVariant,
        selected,
        images,
        formKey,
        initial,
        clearHistory,
    } = ctx;

    // left panel tab
    const leftTab = ref<'images' | 'theme'>('images');

    // name typed for saving / creating a theme
    const themeName = ref('');

    const MAX_USER_THEMES = 3;
    const defaultThemeNames = computed(() => defaultColorThemes.map((t) => t.name));
    const userThemeNames = computed(() => themeStore.uiSettings.colorThemes.map((t) => t.name));
    const isUserTheme = computed(() => userThemeNames.value.includes(themeStore.selectedTheme.name));
    const trimmedThemeName = computed(() => themeName.value.trim());
    const nameTaken = computed(() =>
        defaultThemeNames.value.includes(trimmedThemeName.value) || userThemeNames.value.includes(trimmedThemeName.value));

    // unsaved changes compared to the last saved / selected version of the theme
    const themeChanged = computed(() => STRINGIFY(themeStore.selectedTheme) !== STRINGIFY(themeStore.defaultTheme));

    // a user theme can be saved under its own name or a new, unused one
    const canSaveTheme = computed(() => isUserTheme.value && !!trimmedThemeName.value
        && (themeChanged.value || trimmedThemeName.value !== themeStore.selectedTheme.name)
        && (trimmedThemeName.value === themeStore.selectedTheme.name || !nameTaken.value));

    const canCreateTheme = computed(() => !!trimmedThemeName.value && !nameTaken.value
        && themeStore.uiSettings.colorThemes.length < MAX_USER_THEMES);

    const saveThemeTip = computed(() => {
        if (!isUserTheme.value) return translate('editor.theme.saveDefault');
        if (trimmedThemeName.value !== themeStore.selectedTheme.name && nameTaken.value) return translate('editor.theme.nameTaken');
        return translate('editor.theme.saveTip');
    });

    const createThemeTip = computed(() => {
        if (!trimmedThemeName.value) return translate('editor.theme.enterName');
        if (nameTaken.value) return translate('editor.theme.nameTaken');
        if (themeStore.uiSettings.colorThemes.length >= MAX_USER_THEMES) return translate('editor.theme.limit', { max: MAX_USER_THEMES });
        return translate('editor.theme.createTip');
    });

    // the editor's undo history only covers images, so it restarts after theme-wide changes;
    // "Odustani" now returns to this saved state instead of the one from opening the editor
    const afterThemeChange = () => {
        clearHistory();
        initial.images = JSONIFY(themeStore.selectedTheme.images);
        initial.colors = JSONIFY(themeStore.selectedTheme.colors);
        initial.name = themeStore.selectedTheme.name;
        themeName.value = themeStore.selectedTheme.name;
        selected.value = Math.min(selected.value, images.value.length - 1);
        formKey.value++;
    };

    const saveTheme = () => {
        if (!canSaveTheme.value) return;
        themeStore.updateTheme(trimmedThemeName.value);
        afterThemeChange();
    };

    const createTheme = () => {
        if (!canCreateTheme.value) return;
        themeStore.addNewTheme(trimmedThemeName.value);
        afterThemeChange();
    };

    // Restores colors, images and name of the last saved version of the theme
    const resetTheme = () => {
        themeStore.resetTheme();
        afterThemeChange();
    };

    // colors of the edited variant
    const variantColorList = computed(() => themeStore.selectedTheme.colors[activeVariant.value]);

    const isDefaultColor = (color: RootColor) =>
        themeStore.getDefaultColorValue(activeVariant.value, color.property)?.value === color.value;

    return {
        leftTab,
        themeName,
        MAX_USER_THEMES,
        defaultThemeNames,
        userThemeNames,
        isUserTheme,
        trimmedThemeName,
        nameTaken,
        themeChanged,
        canSaveTheme,
        canCreateTheme,
        saveThemeTip,
        createThemeTip,
        afterThemeChange,
        saveTheme,
        createTheme,
        resetTheme,
        variantColorList,
        isDefaultColor,
    };
}
