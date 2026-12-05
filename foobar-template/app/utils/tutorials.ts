// App tours (useTutorial). The intro tour is offered once on the first visit and can be restarted from the settings.

export const APP_TOUR_ID = 'app-intro';

const SETTINGS_SLIDE_S = 0.35; // settings panel fade-in (transition-300)

type TourKey = 'welcome' | 'quickActions' | 'theme' | 'dark' | 'fun' | 'language' | 'search' | 'bug' | 'version'
    | 'settings' | 'themes' | 'editor' | 'start' | 'docs' | 'done';

export function appTourSteps(): TutorialStep[] {
    const themeStore = useThemeStore();
    const showQuickActions = () => { themeStore.settingsOpen = false; themeStore.quickActionsCollapsed = false; };
    const openSettings = async () => {
        if (themeStore.settingsOpen) return;
        themeStore.settingsOpen = true;
        await wait(SETTINGS_SLIDE_S);
    };

    // title and text are getters (tour.<key> in the locale files): read while the step renders, so a language switch
    // during the tour updates the open step too
    const step = (key: TourKey, rest: Omit<TutorialStep, 'title' | 'text'> = {}): TutorialStep => Object.defineProperties(rest as TutorialStep, {
        title: { get: () => translate(`tour.${key}.title`), enumerable: true },
        text: { get: () => translate(`tour.${key}.text`), enumerable: true },
    });

    return [
        step('welcome', { before: showQuickActions }),
        step('quickActions', { target: '#quick-actions', placement: 'left', before: showQuickActions }),
        step('theme', { target: '#quick-action-theme', optional: true, before: showQuickActions }),
        step('dark', { target: '#quick-action-dark', before: showQuickActions }),
        step('fun', { target: '#quick-action-fun', before: showQuickActions }),
        step('language', { target: '#quick-action-language', before: showQuickActions }),
        step('search', { target: '#quick-action-search', before: showQuickActions }),
        step('bug', { target: '#quick-action-bug', before: showQuickActions }),
        step('version', { target: '#quick-action-version', before: showQuickActions }),
        step('settings', { target: '#TUTORIAL_settings', placement: 'left', before: openSettings }),
        step('themes', { target: '#tutorial-theme-selector', optional: true, before: openSettings }),
        step('editor', { target: '#tutorial-visual-editor', optional: true, before: openSettings }),
        step('start', { target: '#tutorial-start', optional: true, before: openSettings }),
        step('docs', { target: '#docs-navigation', optional: true, placement: 'right', before: () => { themeStore.settingsOpen = false; } }),
        step('done', { before: () => { themeStore.settingsOpen = false; } }),
    ];
}

export const startAppTour = () => startTutorial(appTourSteps(), { id: APP_TOUR_ID });

// first visit: offer the tour once (declining counts as seen)
export async function offerAppTour() {
    await wait(1.5);
    if (hasSeenTutorial(APP_TOUR_ID) || tutorial.active) return;
    const accepted = await confirmDialog({
        title: translate('tour.offer.title'),
        message: translate('tour.offer.message'),
        confirmText: translate('settings.startTour'),
        cancelText: translate('tour.offer.later'),
        icon: 'tabler:route',
    });
    if (accepted) void startAppTour();
    else markTutorialSeen(APP_TOUR_ID);
}
