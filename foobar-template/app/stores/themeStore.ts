import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useThemeStore = defineStore('themeStore', () => {
    const updating = ref(false);

    const isDarkMode = ref(false);
    const fun = ref(true);
    const settingsOpen = ref(false);

    const selectedTheme = ref(JSONIFY(defaultColorTheme) as ColorTheme);
    const defaultTheme = ref(JSONIFY(defaultColorTheme) as ColorTheme);
    const uiSettings = ref(JSONIFY(defaultUISettings) as UISettings);

    const layoutWidth = ref('max-w-5xl');

    const resetTheme = () => {
        selectedTheme.value.colors = JSONIFY(defaultTheme.value.colors);
        selectedTheme.value.images = JSONIFY(defaultTheme.value.images);
        selectedTheme.value.name = defaultTheme.value.name;
    };

    // the colour as saved in the theme (before unsaved edits)
    const getDefaultColorValue = (variant: ThemeVariant, property: string): RootColor | undefined =>
        defaultTheme.value.colors[variant].find((color) => color.property === property);

    const resetColor = (variant: ThemeVariant, property: string) => {
        const defaultColor = getDefaultColorValue(variant, property);
        const selected = selectedTheme.value.colors[variant].find((color) => color.property === property);
        if (defaultColor && selected) selected.value = defaultColor.value;
    };

    // writes the active variant's colours (incl. scrollbar thumb), the radius scale and the mode, in one pass.
    // The dark class sits on <html> (so `dark:` works on every element, incl. html / body), and color-scheme makes
    // native controls (date pickers, selects, autofill, default scrollbars) follow the mode too.
    const applyTheme = () => {
        if (typeof document === 'undefined') return;
        const root = document.documentElement;
        const variant: ThemeVariant = isDarkMode.value ? 'dark' : 'light';
        for (const { property, value } of selectedTheme.value.colors[variant]) root.style.setProperty(property, value);
        if (uiSettings.value.radiusSize) root.style.setProperty('--color-TBD-radius-TBD-scale', String(uiSettings.value.radiusSize));
        root.classList.toggle('dark', isDarkMode.value);
        root.style.colorScheme = variant;
    };

    // a theme change restyles (almost) every element; with transitions on, hundreds of them would animate their colours
    // at once (most use transition-all). .theme-switching turns transitions off until the change has been painted.
    const withoutTransitions = (change: () => unknown) => {
        const root = document.documentElement;
        root.classList.add('theme-switching');
        change();
        requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    };

    let switchId = 0; // the latest light / dark switch (a newer one cancels the running reveal)

    // light / dark switch. With an origin (viewport px, e.g. the toggle's centre) and View Transitions support, the new
    // mode is revealed by a circle growing from the origin (to dark) or the old mode shrinks into it (to light); the page
    // itself switches instantly underneath, the circle only animates a snapshot (compositor, no restyle per frame).
    const setDarkMode = (dark: boolean, origin?: { x: number; y: number }) => {
        if (typeof document === 'undefined') { isDarkMode.value = dark; return; }
        const flip = () => { isDarkMode.value = dark; applyTheme(); return nextTick(); }; // nextTick: Vue's re-render is in the snapshot

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!origin || reduceMotion || typeof document.startViewTransition !== 'function') return withoutTransitions(flip);

        const id = ++switchId;
        const root = document.documentElement;
        root.classList.add('theme-switching');
        root.classList.toggle('theme-to-light', !dark); // the old (dark) snapshot is the one that animates, so it goes on top
        root.style.setProperty('--theme-reveal-x', `${origin.x}px`); // the circle's centre, also used by the CSS end state
        root.style.setProperty('--theme-reveal-y', `${origin.y}px`);

        const transition = document.startViewTransition(flip);
        transition.ready.then(() => {
            root.classList.remove('theme-switching'); // both snapshots are taken
            const { x, y } = origin;
            const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); // to the farthest corner
            const circle = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];
            root.animate({ clipPath: dark ? circle : circle.reverse() }, {
                duration: 700,
                easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
                pseudoElement: dark ? '::view-transition-new(root)' : '::view-transition-old(root)',
            });
        }).catch(() => root.classList.remove('theme-switching'));
        transition.finished.finally(() => { if (id === switchId) root.classList.remove('theme-to-light'); });
    };

    const toggleTheme = (origin?: { x: number; y: number }) => setDarkMode(!isDarkMode.value, origin);

    // any change of the theme's colours (selecting, cycling, importing, deleting, resetting, editing) or of the radius
    // scale is applied automatically. Not the mode: setDarkMode applies it itself, inside the reveal transition.
    watch(() => [selectedTheme.value.colors, uiSettings.value.radiusSize], () => withoutTransitions(applyTheme), { deep: true });

    const cycleThemes = () => {
        const colorThemes = uiSettings.value.colorThemes.concat(defaultColorThemes);
        const currentIndex = colorThemes.findIndex((ct) => ct.name == selectedTheme.value.name);
        const nextIndex = (currentIndex + 1) % colorThemes.length;
        const nextTheme = colorThemes[nextIndex];
        if (nextTheme) {
            selectedTheme.value = JSONIFY(nextTheme) as ColorTheme;
            defaultTheme.value = JSONIFY(nextTheme) as ColorTheme;
        }
    };

    const updateStyle = (theme: ColorTheme, key: 'colors' | 'images') => {
        const cti = uiSettings.value.colorThemes.findIndex((ct) => ct.name == selectedTheme.value.name);
        if (cti != -1) {
            const selected = uiSettings.value.colorThemes[cti];
            if (selected) selected[key] = JSONIFY(theme[key]);
        }
    };

    const selectTheme = (theme: ColorTheme) => {
        defaultTheme.value = JSONIFY(theme) as ColorTheme;
        selectedTheme.value = JSONIFY(theme) as ColorTheme;
    };

    const deleteTheme = () => {
        uiSettings.value.colorThemes = uiSettings.value.colorThemes.filter((t) => t.name != selectedTheme.value.name);
        selectedTheme.value = JSONIFY(defaultColorTheme) as ColorTheme;
        defaultTheme.value = JSONIFY(defaultColorTheme) as ColorTheme;
    };

    const updateTheme = (newThemeName: string) => {
        const cti = uiSettings.value.colorThemes.findIndex((ct) => ct.name == defaultTheme.value.name);
        if (cti != -1) {
            selectedTheme.value.name = newThemeName;
            uiSettings.value.colorThemes[cti] = JSONIFY(selectedTheme.value) as ColorTheme;
            defaultTheme.value = JSONIFY(selectedTheme.value) as ColorTheme;
        }
    };

    const addNewTheme = (name: string): void => {
        const newTheme = {
            name: name,
            colors: JSONIFY(selectedTheme.value.colors),
            images: JSONIFY(selectedTheme.value.images),
        } as ColorTheme;
        uiSettings.value.colorThemes.push(newTheme);
        selectedTheme.value = JSONIFY(newTheme) as ColorTheme;
        defaultTheme.value = JSONIFY(newTheme) as ColorTheme;
    };

    const addImage = (variant: ThemeVariant) => {
        selectedTheme.value.images[variant].push({
            url: '',
            style: 'width: auto;\nheight: auto;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);\n',
        } as ThemeImage);
    };

    // downloads the current theme as theme-<name>.json (a Blob URL: no huge data: URL for themes with embedded images)
    const exportTheme = () => {
        const blob = new Blob([JSON.stringify(selectedTheme.value, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `theme-${selectedTheme.value.name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'untitled'}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url));
    };

    // a parsed JSON file is a theme if it has a name and light / dark lists of colours ({ property, value }) and images
    const isColorTheme = (data: unknown): data is ColorTheme => {
        const theme = data as Partial<ColorTheme> | null;
        const isList = (list: unknown, check: (item: any) => boolean) => Array.isArray(list) && list.every(check);
        const isColor = (c: any) => typeof c?.property === 'string' && typeof c?.value === 'string';
        const isImage = (i: any) => typeof i?.url === 'string' && typeof i?.style === 'string';
        return !!theme && typeof theme.name === 'string' && theme.name.trim() !== ''
            && isList(theme.colors?.light, isColor) && isList(theme.colors?.dark, isColor)
            && isList(theme.images?.light, isImage) && isList(theme.images?.dark, isImage);
    };

    // opens the file dialog; resolves with the chosen file, or null when the dialog is cancelled (no time limit)
    const pickJsonFile = () => new Promise<File | null>((resolve) => {
        const { open, onChange, onCancel } = useFileDialog({ accept: '.json,application/json', multiple: false });
        onChange((files) => resolve(files?.[0] ?? null));
        onCancel(() => resolve(null));
        open();
    });

    const importTheme = async () => {
        try {
            const file = await pickJsonFile();
            if (!file) return; // cancelled

            const importedTheme: unknown = JSON.parse(await file.text());

            // Validate theme structure
            if (!isColorTheme(importedTheme)) {
                pushPopup(getMessage(THEME_MSGS.INVALID_THEME_FORMAT__WARNING), updating, 1, { location: "themeStore - importTheme()", message: "Invalid theme format" });
                return;
            }

            // Check for duplicate theme name
            const colorThemes = uiSettings.value.colorThemes.concat(defaultColorThemes);
            if (colorThemes.some(ct => ct.name === importedTheme.name)) {
                pushPopup(getMessage(THEME_MSGS.THEME_NAME_ALREADY_EXISTS__WARNING), updating, 1, { location: "themeStore - importTheme()", message: "Theme with the same name already exists" });
                return;
            }

            // Import the theme
            uiSettings.value.colorThemes.push(importedTheme);
            selectedTheme.value = JSONIFY(importedTheme) as ColorTheme;
            defaultTheme.value = JSONIFY(importedTheme) as ColorTheme;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            pushPopup(getMessage(THEME_MSGS.THEME__ERROR), updating, 1, { location: "themeStore - importTheme()", message });
        }
    }

    const deleteImage = (variant: ThemeVariant, index: number) => {
        selectedTheme.value.images[variant].splice(index, 1);
    }

    const getImagePreview = (image: ThemeImage): string => {
        const url = image.url;
        const style = image.style;
        if (url == 'transparent') {
            const regex = /url\(['"]?(.*?)['"]?\)/;
            const match = style.match(regex);
            if (match && match[1]) {
                return match[1];
            }
        }
        return image.url != '' ? image.url : 'https://picsum.photos/200';
    }

    // glass surfaces (ContainersBGEffect, ThemeColorPreview) read these CSS variables, set once on :root:
    // --card-opacity (a percentage, for the /(--card-opacity) colour modifier) and --card-blur (0px without glass)
    const applyCardVars = () => {
        if (typeof document === 'undefined') return;
        const root = document.documentElement.style;
        root.setProperty('--card-opacity', `${Math.round(uiSettings.value.cardOpacity * 100)}%`);
        root.setProperty('--card-blur', uiSettings.value.glassEffect ? `${uiSettings.value.blurStrength}px` : '0px');
    };
    watch(() => [uiSettings.value.cardOpacity, uiSettings.value.glassEffect, uiSettings.value.blurStrength], applyCardVars, { immediate: true });

    function resetUISettings() {
        selectedTheme.value = JSONIFY(defaultColorTheme) as ColorTheme;
        defaultTheme.value = JSONIFY(defaultColorTheme) as ColorTheme;
        uiSettings.value = JSONIFY(defaultUISettings) as UISettings;
        settingsOpen.value = false;
    }

    function $reset() {
        isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
        fun.value = true;
        layoutWidth.value = 'max-w-5xl';
        resetUISettings(); // theme, settings, closes the settings panel
        applyTheme();      // the mode may have changed too
    }

    return {
        updating,
        isDarkMode,
        settingsOpen,
        uiSettings,
        selectedTheme,
        defaultTheme,
        layoutWidth,
        fun,
        resetTheme,
        resetColor,
        getDefaultColorValue,
        applyTheme,
        setDarkMode,
        toggleTheme,
        cycleThemes,
        updateStyle,
        selectTheme,
        deleteTheme,
        updateTheme,
        addNewTheme,
        addImage,
        deleteImage,
        exportTheme,
        importTheme,
        getImagePreview,
        resetUISettings,
        $reset,
    };
}, {
    persist: {
        storage: localStorage,
        // only user choices; runtime state (updating: the popup lock, settingsOpen) starts fresh on every load
        pick: ['isDarkMode', 'fun', 'selectedTheme', 'defaultTheme', 'uiSettings', 'layoutWidth'],
    }
})