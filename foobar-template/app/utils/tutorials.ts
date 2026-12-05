// App tours (useTutorial). The intro tour is offered once on the first visit and can be restarted from the settings.

export const APP_TOUR_ID = 'app-intro';

const SETTINGS_SLIDE_S = 0.35; // settings panel fade-in (transition-300)

export function appTourSteps(): TutorialStep[] {
    const themeStore = useThemeStore();
    const showQuickActions = () => { themeStore.settingsOpen = false; themeStore.quickActionsCollapsed = false; };
    const openSettings = async () => {
        if (themeStore.settingsOpen) return;
        themeStore.settingsOpen = true;
        await wait(SETTINGS_SLIDE_S);
    };

    return [
        {
            title: 'Dobrodošli u FooBar UI',
            text: 'Kratki obilazak: [brze akcije], [postavke] i [dokumentacija]. Krećite se tipkama ⇐ i ⇒, a Escape prekida obilazak.',
            before: showQuickActions,
        },
        {
            target: '#quick-actions', placement: 'left', before: showQuickActions,
            title: 'Brze akcije',
            text: 'Najčešće radnje su uvijek pri ruci, u gornjem desnom kutu. Strelica pokraj njih ih sklapa.',
        },
        {
            target: '#quick-action-theme', optional: true, before: showQuickActions,
            title: 'Sljedeća tema',
            text: 'Prebacuje na [sljedeću temu] uz animaciju preko cijelog zaslona.',
        },
        {
            target: '#quick-action-dark', before: showQuickActions,
            title: 'Svijetla i tamna tema',
            text: 'Prelazak između [svijetle] i [tamne] teme širi se iz samog gumba.',
        },
        {
            target: '#quick-action-fun', before: showQuickActions,
            title: 'Slike u pozadini',
            text: 'Uključuje ili zaustavlja animirane slike u pozadini.',
        },
        {
            target: '#quick-action-search', before: showQuickActions,
            title: 'Pretraživanje',
            text: 'Pronađite [naredbe, teme i stranice] na jednom mjestu, i s tipkovnice: Ctrl+K. Upišite = za brzi račun.',
        },
        {
            target: '#quick-action-bug', before: showQuickActions,
            title: 'Prijava greške',
            text: 'Snimite [zaslon ili dio zaslona], opišite problem i pregledajte poruku prije slanja.',
        },
        {
            target: '#quick-action-version', before: showQuickActions,
            title: 'Pregled verzija',
            text: 'Broj trenutne verzije; klik otvara [povijest promjena].',
        },
        {
            target: '#TUTORIAL_settings', placement: 'left', before: openSettings,
            title: 'Postavke',
            text: 'Izgled sučelja, teme, boje i slike pozadine. Promjene se [spremaju automatski].',
        },
        {
            target: '#tutorial-theme-selector', optional: true, before: openSettings,
            title: 'Teme',
            text: 'Odaberite temu, uvezite je ili izvezite kao datoteku. Brisanje i resetiranje teme traže [potvrdu].',
        },
        {
            target: '#tutorial-visual-editor', optional: true, before: openSettings,
            title: 'Vizualni uređivač',
            text: 'Slaže [slike pozadine] teme izravno na pozornici, za svijetlu i tamnu varijantu.',
        },
        {
            target: '#tutorial-start', optional: true, before: openSettings,
            title: 'Vodič',
            text: 'Ovaj obilazak možete [ponovno pokrenuti] ovdje.',
        },
        {
            target: '#docs-navigation', optional: true, placement: 'right',
            before: () => { themeStore.settingsOpen = false; },
            title: 'Dokumentacija',
            text: 'Svaka komponenta ima stranicu s primjerima, [živim primjerom] i tablicama svojstava.',
        },
        {
            title: 'To je to!',
            text: 'Sretno s radom. Grešku možete prijaviti u bilo kojem trenutku, gumbom s [bubom].',
            before: () => { themeStore.settingsOpen = false; },
        },
    ];
}

export const startAppTour = () => startTutorial(appTourSteps(), { id: APP_TOUR_ID });

// first visit: offer the tour once (declining counts as seen)
export async function offerAppTour() {
    await wait(1.5);
    if (hasSeenTutorial(APP_TOUR_ID) || tutorial.active) return;
    const accepted = await confirmDialog({
        title: 'Dobrodošli!',
        message: 'Želite li kratki [obilazak] aplikacije? Možete ga pokrenuti i kasnije iz postavki.',
        confirmText: 'Pokreni vodič',
        cancelText: 'Ne sada',
        icon: 'tabler:route',
    });
    if (accepted) void startAppTour();
    else markTutorialSeen(APP_TOUR_ID);
}
