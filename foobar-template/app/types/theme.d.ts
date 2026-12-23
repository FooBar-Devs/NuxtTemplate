declare global {
	type ThemeVariant = 'light' | 'dark';
	type ThemeWipeDirection = 'up' | 'down' | 'left' | 'right' | 'up-left' | 'up-right' | 'down-left' | 'down-right'; // where a theme wipe travels
	type ThemeAnimationSpeed = 'normal' | 'fast'; // theme change animations: fast = quick switches inside settings / the image editor
	// where the light / dark reveal starts (viewport px): a point, or an element's box (width, height, corner radius);
	// a box with square-ish corners is revealed as a growing rounded rectangle, a point or a round box as a circle
	type ThemeRevealOrigin = { x: number; y: number; width?: number; height?: number; radius?: number };
	type ColorTheme = {
		name: string;
		colors: RootColors;
		images: ThemeImages;
	};
	type RootColors = {
		light: RootColor[];
		dark: RootColor[];
	};
	type RootColor = {
		name: string;
		property: string;
		value: string;
	};
	type ThemeImages = {
		light: ThemeImage[];
		dark: ThemeImage[];
	};
	type ThemeImage = {
		url: string;
		style: string;
		hidden?: boolean; // not shown on the page (toggled in the visual image editor)
		locked?: boolean; // cannot be selected or moved on the editor canvas
	};

	// how shown Markdown reads (InputsMarkdown's settings): text size, spacing and font
	type ReadingPreferences = {
		fontSize: number;
		lineHeight: number;
		letterSpacing: number;
		fontFamily: string;   // 'app' (the interface font) or a name from APP_FONTS (utils/themes/fonts.ts)
	};

	type UISettings = {
		readingPreferences?: ReadingPreferences; // InputsMarkdown (missing in older saved settings: the defaults)

		// TEME
		selectedTheme: string;
		colorThemes: ColorTheme[];

		// AKCIJE
		showQuickActionsOnHover: boolean;
		showThemeButton: boolean;

		// EFEKTI
		glassEffect: boolean;
		blurStrength: number;
		cardOpacity: number;
		radiusSize: number;

		// FONT
		fontFamily: string;   // a name from APP_FONTS (utils/themes/fonts.ts)
		fontScale: number;    // text size multiplier (FONT_SCALES)

		// EFEKT
		effect: string;       // 'auto' (the theme's own effect) or an id from EFFECTS (utils/effects/index.ts)
	};
}
export {
	ColorTheme,
	RootColors,
	RootColor,
	ThemeImages,
	ThemeImage
};
