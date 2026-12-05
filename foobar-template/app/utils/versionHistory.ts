// Release notes of FooBar UI (this template), newest first. The first entry is the current app version (APP_VERSION).
// Built from the git history; versions are 0.x until the first stable release.
// date: 'YYYY-MM' (shown as the month in the current language); text: Croatian is required, other languages are
// optional and fall back to it (a new line can be added in Croatian only).
export const versionHistory: VersionEntry[] = [
    {
        version: '0.13.0',
        date: '2026-12',
        changes: [
            { type: 'new', text: { hr: 'Višejezičnost: sučelje na hrvatskom i engleskom; odabir se pamti, a prvi posjet prati jezik preglednika', en: 'Multiple languages: the interface in Croatian and English; the choice is remembered, and the first visit follows the browser\'s language' } },
            { type: 'new', text: { hr: 'Promjena jezika iz brzih akcija (gumb s oznakom trenutnog jezika), postavki ili pretraživanja', en: 'Change the language from the quick actions (a button showing the current language), the settings or the search' } },
            { type: 'new', text: { hr: 'Zaslon učitavanja s FooBar logom i nazivom, u boji odabrane teme i na odabranom jeziku', en: 'A loading screen with the FooBar logo and name, in the selected theme\'s colours and language' } },
            { type: 'new', text: { hr: 'Nova stranica dokumentacije: Jezici (i18n), s primjerom uživo, dodavanjem poruka i novih jezika', en: 'New documentation page: Languages (i18n), with a live example, adding messages and new languages' } },
            { type: 'new', text: { hr: 'ContainersCard: kartica s oznakom, ikonom, naslovom i tekstom na podlozi polja, stakla ili pune boje; sjena (normalna, jaka, pikselizirana), unutarnja sjena, zamućenje i zaobljenje po želji', en: 'ContainersCard: a card with an eyebrow, icon, title and text on a field, glass or solid surface; optional shadow (normal, strong, pixelated), inner shadow, blur and corner radius' } },
            { type: 'new', text: { hr: 'Postavke → Font: 14 fontova i sistemski font (bez serifa, serif, mono, čitljivi i zabavni), svaki prikazan u svom fontu, te veličina teksta (S, M, L, XL)', en: 'Settings → Font: 14 fonts and the system font (sans serif, serif, mono, legible and fun), each previewed in its own font, and the text size (S, M, L, XL)' } },
            { type: 'new', text: { hr: 'Promjena fonta iz pretraživanja (Font: …)', en: 'Change the font from the search (Font: …)' } },
            { type: 'new', text: { hr: 'Konzola: naredba font (popis, trenutni, promjena fonta i veličine teksta)', en: 'Console: the font command (list, current, change the font and the text size)' }, dev: true },
            { type: 'new', text: { hr: 'Nova stranica dokumentacije: Card', en: 'New documentation page: Card' } },
            { type: 'new', text: { hr: 'Stranica Teme: kartice tema s pregledom svijetlih i tamnih boja; klik na karticu mijenja temu', en: 'Themes page: theme cards previewing the light and dark colours; clicking a card switches the theme' } },
            { type: 'new', text: { hr: 'Konzola: naredba lang (popis, trenutni, promjena jezika)', en: 'Console: the lang command (list, current, change the language)' }, dev: true },
            { type: 'new', text: { hr: 'npm run i18n:check provjerava prijevode: nedostajuće i nekorištene ključeve te različite {parametre}', en: 'npm run i18n:check checks the translations: missing and unused keys and mismatched {placeholders}' }, dev: true },
            { type: 'improvement', text: { hr: 'Prekidač: pozadina se puni bojom zajedno s pomicanjem kružića, a neodređeno stanje ima crticu na sredini kružića', en: 'Switch: the background fills with colour as the knob moves, and the indeterminate state has a dash centred on the knob' } },
            { type: 'improvement', text: { hr: 'Tabovi: tab s vlastitom bojom prikazuje je i kad nije odabran', en: 'Tabs: a tab with its own colour shows it also when not selected' } },
            { type: 'improvement', text: { hr: 'Kontrole u primjerima dokumentacije koriste tabove umjesto padajućih izbornika; boje su prikazane kao obojene točke', en: 'The controls in the docs examples use tabs instead of dropdowns; colours are shown as coloured dots' } },
            { type: 'improvement', text: { hr: 'Kartice na početnoj stranici, u uvodu dokumentacije i u UI smjernicama koriste ContainersCard', en: 'The cards on the home page, the docs introduction and the UI guidelines use ContainersCard' } },
            { type: 'improvement', text: { hr: 'Datumi, brojevi i vrijeme prikazuju se u formatu odabranog jezika', en: 'Dates, numbers and times are shown in the format of the selected language' } },
            { type: 'improvement', text: { hr: 'Preglednik slika: gumbi alatne trake imaju naziv za čitače zaslona', en: 'Image viewer: the toolbar buttons have a name for screen readers' } },
            { type: 'improvement', text: { hr: 'Font Poppins učitava se lokalno (@nuxt/fonts), a ikone su dio paketa aplikacije', en: 'The Poppins font is served locally (@nuxt/fonts), and the icons are bundled with the app' } },
            { type: 'improvement', text: { hr: 'Očišćen nuxt.config i ovisnosti (uklonjeni nekorišteni paketi i public/node_modules)', en: 'Cleaned up nuxt.config and the dependencies (removed unused packages and public/node_modules)' }, dev: true },
            { type: 'fix', text: { hr: 'Checkbox: oznaka koja prelazi u novi red povećava visinu reda umjesto da prekrije susjedni checkbox', en: 'Checkbox: a label that wraps to a new line makes the row taller instead of covering the next checkbox' } },
            { type: 'fix', text: { hr: 'Apsolutni hint ispod polja ostaje na mjestu i kad nema poruke o grešci (kao apsolutna greška)', en: 'An absolute hint under a field stays in place when there is no error message (like an absolute error)' } },
            { type: 'fix', text: { hr: 'Postavke sučelja (brze akcije, efekti) ponovno su prevedene na engleski', en: 'The UI settings (quick actions, effects) are translated into English again' } },
            { type: 'fix', text: { hr: 'Skrivanje scrollbara (scrollbar-none) ponovno radi u Firefoxu (npr. kod tabova koji se pomiču)', en: 'Hiding the scrollbar (scrollbar-none) works in Firefox again (e.g. on scrolling tabs)' } },
            { type: 'fix', text: { hr: 'Mreža piksela u pregledniku slika poravnata je s pikselima slike pri svakom zumu i rotaciji', en: 'The pixel grid in the image viewer lines up with the image\'s pixels at every zoom and rotation' } },
        ],
    },
    {
        version: '0.12.0',
        date: '2026-12',
        changes: [
            { type: 'new', text: { hr: 'Pretraživanje (Ctrl+K ili gumb s povećalom u brzim akcijama): naredbe, teme i stranice na jednom mjestu, otporno na tipfelere i dijakritike', en: 'Search (Ctrl+K or the magnifier button in the quick actions): commands, themes and pages in one place, tolerant of typos and diacritics' } },
            { type: 'new', text: { hr: 'Brzi račun u pretraživanju: upišite npr. 2*21 ili = sqrt(2), Enter kopira rezultat', en: 'Quick calculations in search: type e.g. 2*21 or = sqrt(2), Enter copies the result' } },
            { type: 'new', text: { hr: 'Nedavno korištene naredbe prikazuju se na vrhu praznog pretraživanja', en: 'Recently used commands are shown at the top of an empty search' } },
            { type: 'new', text: { hr: 'Stranice i komponente mogu dodati vlastite naredbe u pretraživanje (registerAppCommands)', en: 'Pages and components can add their own commands to the search (registerAppCommands)' } },
            { type: 'new', text: { hr: 'Nove stranice dokumentacije: brze akcije, postavke, teme, slike u pozadini, pretraživanje, prijava greške, pregled verzija, debugger i tooltip', en: 'New documentation pages: quick actions, settings, themes, background images, search, bug report, version history, debugger and tooltip' } },
            { type: 'new', text: { hr: 'Debugger: konzola s naredbama za upravljanje aplikacijom (teme, postavke, vrijednosti storeova, popupi, navigacija, localStorage, JavaScript)', en: 'Debugger: a console with commands to control the app (themes, settings, store values, popups, navigation, localStorage, JavaScript)' }, dev: true },
            { type: 'new', text: { hr: 'Konzola: dovršavanje tipkom Tab s popisom prijedloga (strelice, Enter, Esc), povijest naredbi, ulančavanje s ; i vlastite naredbe (registerConsoleCommand)', en: 'Console: Tab completion with a list of suggestions (arrows, Enter, Esc), command history, chaining with ; and custom commands (registerConsoleCommand)' }, dev: true },
            { type: 'new', text: { hr: 'Pretraživanje pokreće naredbe konzole s prefiksom >', en: 'Search runs console commands with the > prefix' }, dev: true },
            { type: 'new', text: { hr: 'Debugger: kopiranje stanja kao JSON, resetiranje storea, brisanje localStorage-a, veličina spremljenog stanja, filtriranje i brisanje povijesti poruka', en: 'Debugger: copy state as JSON, reset a store, clear localStorage, size of the saved state, filter and clear the message history' }, dev: true },
            { type: 'improvement', text: { hr: 'Resetiranje svih postavki traži potvrdu (korisničke teme se brišu)', en: 'Resetting all settings asks for confirmation (custom themes are deleted)' } },
            { type: 'improvement', text: { hr: 'Tooltip i dalje prikazuje jednostavan HTML, ali ga čisti: nazivi uvezenih tema ne mogu ubaciti kôd', en: 'The tooltip still shows simple HTML, but cleans it: names of imported themes cannot inject code' } },
            { type: 'improvement', text: { hr: 'Vodič kroz aplikaciju predstavlja i pretraživanje', en: 'The app tour also introduces the search' } },
            { type: 'improvement', text: { hr: 'Tablica metoda u dokumentaciji može sakriti stupac Returns (showReturns)', en: 'The methods table in the docs can hide the Returns column (showReturns)' } },
            { type: 'improvement', text: { hr: 'Debugger postoji samo u razvojnoj verziji i učitava se tek kad zatreba (manji paket za korisnike)', en: 'The debugger exists only in development builds and loads on demand (smaller bundle for users)' }, dev: true },
            { type: 'improvement', text: { hr: 'Debugger: prečac Ctrl+Shift+D, Escape i klik izvan zatvaraju, otvara se iznad svih dijaloga, prati svijetlu i tamnu temu', en: 'Debugger: Ctrl+Shift+D shortcut, Escape and a click outside close it, opens above every dialog, follows the light and dark theme' }, dev: true },
            { type: 'improvement', text: { hr: 'Debugger sam pronalazi sve storeove; uređivač polja prikazuje živu vrijednost (bez dubokih watchera)', en: 'The debugger finds every store by itself; the field editor shows the live value (no deep watchers)' }, dev: true },
            { type: 'improvement', text: { hr: 'Unosi u povijesti verzija označeni s dev prikazuju se samo u razvojnoj verziji (umjesto isAdmin)', en: 'Version history entries marked dev are shown only in development builds (instead of isAdmin)' }, dev: true },
            { type: 'improvement', text: { hr: 'Dodan .env.example s ključem za spremanje stanja i EmailJS postavkama', en: 'Added .env.example with the state key and the EmailJS settings' }, dev: true },
            { type: 'fix', text: { hr: 'globalStore se ponovno sprema: bez ključa za šifriranje stanje se sprema kao običan JSON (prije se tiho nije spremalo)', en: 'globalStore is saved again: without an encryption key the state is saved as plain JSON (before, it silently was not saved)' }, dev: true },
            { type: 'fix', text: { hr: 'Debugger se više ne prikazuje korisnicima u produkciji i ne sprema privremeno stanje (otvoren panel, reference elemenata)', en: 'The debugger is no longer shown to users in production and does not save temporary state (open panel, element references)' }, dev: true },
            { type: 'fix', text: { hr: 'Brojčana polja u debuggeru više ne spremaju 0 kad se polje isprazni, a null vrijednost ne mijenja tip pri prvom znaku', en: 'Number fields in the debugger no longer save 0 when emptied, and a null value no longer changes type on the first character' }, dev: true },
        ],
    },
    {
        version: '0.11.0',
        date: '2026-12',
        changes: [
            { type: 'new', text: { hr: 'Pregled verzija: dijalog s povijesti promjena, otvara se gumbom s brojem verzije u brzim akcijama', en: 'Version history: a dialog with the change log, opened with the version number button in the quick actions' } },
            { type: 'new', text: { hr: 'Prijava greške: snimka cijelog zaslona, odabranog područja ili učitana slika, pregled poruke prije slanja putem EmailJS-a', en: 'Bug report: a screenshot of the whole screen, a selected area or an uploaded image, with a preview of the message before sending through EmailJS' } },
            { type: 'new', text: { hr: 'Snimka zaslona sažima se MozJPEG-om u web workeru (oštrija slika uz istu veličinu), uz usporedbu originala i poslane slike', en: 'Screenshots are compressed with MozJPEG in a web worker (sharper image at the same size), with a comparison of the original and the sent image' } },
            { type: 'new', text: { hr: 'Interaktivni vodič: istaknuti element s rotirajućim obrubom, dijalog uz element, tipkovnica, interaktivni i opcionalni koraci', en: 'Interactive tour: highlighted element with a rotating border, a dialog next to the element, keyboard, interactive and optional steps' } },
            { type: 'new', text: { hr: 'Obilazak aplikacije nudi se pri prvom posjetu i može se ponovno pokrenuti iz postavki (Pokreni vodič)', en: 'The app tour is offered on the first visit and can be restarted from the settings (Start the tour)' } },
            { type: 'new', text: { hr: 'Debugger s pregledom i uređivanjem stanja storeova (vue-json-pretty)', en: 'Debugger for viewing and editing store state (vue-json-pretty)' } },
            { type: 'new', text: { hr: 'Dijalozi za potvrdu i unos (confirmDialog, promptDialog) s redom čekanja, validacijom i opasnom varijantom', en: 'Confirm and prompt dialogs (confirmDialog, promptDialog) with a queue, validation and a danger variant' } },
            { type: 'new', text: { hr: 'Popupi: tip info, gumb za zatvaranje, traka preostalog vremena, pauza pri prelasku mišem, Zatvori sve i povijest poruka', en: 'Popups: info type, close button, remaining-time bar, pause on hover, Close all and a message history' } },
            { type: 'new', text: { hr: 'Svojstva hintAbsolute i messagesAbsolute na svim poljima', en: 'hintAbsolute and messagesAbsolute props on every field' } },
            { type: 'new', text: { hr: 'Odjeljak Feedback u dokumentaciji: stranice za popupe, dijaloge i vodič', en: 'Feedback section in the docs: pages for popups, dialogs and the tour' } },
            { type: 'new', text: { hr: 'globalStore sa šifriranim i sažetim spremanjem stanja (crypto-js + zipson)', en: 'globalStore with encrypted and compressed state saving (crypto-js + zipson)' } },
            { type: 'improvement', text: { hr: 'Tabler ikone u cijeloj aplikaciji', en: 'Tabler icons throughout the app' } },
            { type: 'improvement', text: { hr: 'ImagePreview: zumiranje radi i dok je usporedba uključena', en: 'ImagePreview: zoom works while the comparison is on' } },
            { type: 'improvement', text: { hr: 'Brisanje i resetiranje teme traže potvrdu', en: 'Deleting and resetting a theme asks for confirmation' } },
            { type: 'improvement', text: { hr: 'Gumbi u brzim akcijama koriste ToggleButton (novo svojstvo stateless)', en: 'Quick action buttons use ToggleButton (new stateless prop)' } },
            { type: 'improvement', text: { hr: 'Dijalozi imaju blur-fade animaciju, fokus ostaje unutar dijaloga, Escape i klik izvan zatvaraju (zajednički useDialog)', en: 'Dialogs have a blur-fade animation, focus stays inside the dialog, Escape and a click outside close them (shared useDialog)' } },
            { type: 'improvement', text: { hr: 'Jasan redoslijed slojeva (z-index): dijalozi se uvijek otvaraju iznad postavki', en: 'A clear layer order (z-index): dialogs always open above the settings' } },
            { type: 'improvement', text: { hr: 'Broj verzije definiran je na jednom mjestu (najnoviji unos ove povijesti)', en: 'The version number is defined in one place (the newest entry of this history)' } },
            { type: 'fix', text: { hr: 'Ispravljena nepostojeća svojstva gumba (colorOutline, colorBackground) u postavkama', en: 'Fixed non-existent button props (colorOutline, colorBackground) in the settings' } },
            { type: 'fix', text: { hr: 'Tamna tema ponovno koristi boju Pozadina za pozadinu stranice (a ne primarnu boju)', en: 'The dark theme again uses the Background colour for the page background (not the primary colour)' } },
        ],
    },
    {
        version: '0.10.0',
        date: '2026-12',
        changes: [
            { type: 'new', text: { hr: 'Animacija promjene svijetle / tamne teme: krug koji izraste iz prekidača (opruga, stiskanje pa širenje preko ekrana)', en: 'Light / dark theme change animation: a circle growing from the switch (spring, squeeze, then spreading across the screen)' } },
            { type: 'new', text: { hr: 'Luma wipe animacija pri promjeni teme, u bilo kojem od 8 smjerova (zadano nasumično)', en: 'Luma wipe animation on theme change, in any of 8 directions (random by default)' } },
            { type: 'new', text: { hr: 'Brže verzije animacija pri odabiru teme u postavkama i promjeni moda u vizualnom uređivaču', en: 'Faster animations when selecting a theme in the settings and changing the mode in the visual editor' } },
            { type: 'new', text: { hr: 'Animacija iz taba vizualnog uređivača prati oblik taba (zaobljeni pravokutnik umjesto kruga)', en: 'The animation from the visual editor\'s tab follows the tab\'s shape (rounded rectangle instead of a circle)' } },
            { type: 'new', text: { hr: 'Uvoz i izvoz tema kao JSON datoteka (provjera formata i naziva)', en: 'Theme import and export as JSON files (format and name checks)' } },
            { type: 'improvement', text: { hr: 'Promjena teme više ne zapinje: tranzicije su isključene dok se tema primjenjuje, tema se primjenjuje jednom umjesto više puta', en: 'Theme changes no longer stutter: transitions are off while a theme is applied, and it is applied once instead of several times' } },
            { type: 'improvement', text: { hr: 'Boje teme rade preko CSS varijabli i color-mix(); uklonjene -rgb varijable', en: 'Theme colours work through CSS variables and color-mix(); the -rgb variables are gone' } },
            { type: 'improvement', text: { hr: 'Tamni mod postavlja klasu na <html> i color-scheme, pa i nativne kontrole prate temu', en: 'Dark mode sets the class on <html> and color-scheme, so native controls follow the theme too' } },
            { type: 'improvement', text: { hr: 'Pohranjuju se samo korisnički odabiri (tema, postavke, mod), a ne privremeno stanje', en: 'Only user choices are saved (theme, settings, mode), not temporary state' } },
            { type: 'improvement', text: { hr: 'Logika tema premještena iz storea u utils/themes/theme.ts; store podijeljen u regije', en: 'Theme logic moved from the store to utils/themes/theme.ts; the store is split into regions' } },
            { type: 'improvement', text: { hr: 'Zaglavlje i podnožje dokumentacije koriste Block komponentu', en: 'The docs header and footer use the Block component' } },
            { type: 'improvement', text: { hr: '"Uredi vizualno" zatvara postavke i sklapa brze akcije', en: '"Edit visually" closes the settings and folds the quick actions' } },
            { type: 'improvement', text: { hr: 'Tanki scrollbar u Firefoxu, autofill ne blokira ostale tranzicije, prijelazi stranica poštuju smanjeno kretanje', en: 'Thin scrollbar in Firefox, autofill no longer blocks other transitions, page transitions respect reduced motion' } },
            { type: 'improvement', text: { hr: 'Poboljšane komponente Mark, Line, BGEffect i ResizableDiv (pristupačnost, tipkovnica, jednostavniji API)', en: 'Improved Mark, Line, BGEffect and ResizableDiv components (accessibility, keyboard, simpler API)' } },
            { type: 'fix', text: { hr: 'Kod prelaska na svijetlu temu animacija više ne bljesne na kraju', en: 'Switching to the light theme no longer flashes at the end of the animation' } },
            { type: 'fix', text: { hr: 'Dropdown tema više ne mijenja temu prije animacije', en: 'The theme dropdown no longer changes the theme before the animation' } },
            { type: 'fix', text: { hr: 'Slike vizualnog uređivača mijenjaju se zajedno s animacijom moda, a ne prije nje', en: 'The visual editor\'s images change together with the mode animation, not before it' } },
        ],
    },
    {
        version: '0.9.0',
        date: '2026-12',
        changes: [
            { type: 'new', text: { hr: 'Vizualni uređivač slika teme: pozornica, popis slika, svojstva, boje teme, zumiranje, poništi / ponovi', en: 'Visual editor for theme images: stage, image list, properties, theme colours, zoom, undo / redo' } },
            { type: 'new', text: { hr: 'Tabs komponenta: varijante, boja po tabu, slotovi prije / poslije, povlačenje tabova i premještanje između grupa', en: 'Tabs component: variants, colour per tab, before / after slots, dragging tabs and moving them between groups' } },
            { type: 'new', text: { hr: 'Pomoćne komponente Hint i Messages za poruke ispod polja', en: 'Hint and Messages helper components for messages below fields' } },
            { type: 'new', text: { hr: 'ImageLightbox i zumiranje slika (useImageZoom)', en: 'ImageLightbox and image zoom (useImageZoom)' } },
            { type: 'new', text: { hr: 'Pregled boja teme (ThemeColorPreview) u postavkama', en: 'Theme colour preview (ThemeColorPreview) in the settings' } },
            { type: 'new', text: { hr: 'Stranice smjernica: UI smjernice i smjernice za kôd', en: 'Guideline pages: UI guidelines and code guidelines' } },
            { type: 'new', text: { hr: 'Pomoćne funkcije za čitanje i uređivanje CSS stilova (utils/styles/cssStyle.ts)', en: 'Helpers for reading and editing CSS styles (utils/styles/cssStyle.ts)' } },
            { type: 'new', text: { hr: 'Nova početna stranica s pregledom kategorija komponenti', en: 'A new home page with an overview of the component categories' } },
            { type: 'improvement', text: { hr: 'Gumbi izdvojeni u zasebnu mapu: Button, CollapseButton, ToggleButton', en: 'Buttons moved to their own folder: Button, CollapseButton, ToggleButton' } },
            { type: 'improvement', text: { hr: 'TextArea: brojač znakova i poruke se više ne preklapaju', en: 'TextArea: the character counter and messages no longer overlap' } },
            { type: 'improvement', text: { hr: 'Dokumentacija: sadržaj stranice (On this page), sekcije članka i tablice metoda', en: 'Docs: page contents (On this page), article sections and method tables' } },
        ],
    },
    {
        version: '0.8.0',
        date: '2026-11',
        changes: [
            { type: 'new', text: { hr: 'Validacija polja s VeeValidate i Yup', en: 'Field validation with VeeValidate and Yup' } },
            { type: 'new', text: { hr: 'Svojstva za poruke o greškama na svim poljima (položaj, apsolutni prikaz, stil)', en: 'Error message props on every field (position, absolute display, style)' } },
            { type: 'new', text: { hr: 'Block kontejner (sklopivi blok sa staklenom pozadinom)', en: 'Block container (a collapsible block with a glass background)' } },
            { type: 'new', text: { hr: 'Skripta za generiranje dokumentacije (scripts/docs_generator.py)', en: 'Script for generating documentation (scripts/docs_generator.py)' } },
            { type: 'improvement', text: { hr: 'Svojstvo required na poljima je opcionalno', en: 'The required prop on fields is optional' } },
            { type: 'improvement', text: { hr: 'Komponente reorganizirane u mape containers i inputs/helpers', en: 'Components reorganised into the containers and inputs/helpers folders' } },
            { type: 'improvement', text: { hr: 'Dotjerana dokumentacija svih komponenti i ispravljene sitne greške', en: 'Polished documentation of every component and fixed small bugs' } },
        ],
    },
    {
        version: '0.7.0',
        date: '2026-10',
        changes: [
            { type: 'new', text: { hr: 'Tekstualne komponente Mark i Line s dokumentacijom', en: 'Mark and Line text components with documentation' } },
            { type: 'new', text: { hr: 'Dokumentacija za BGEffect i ResizableDiv', en: 'Documentation for BGEffect and ResizableDiv' } },
            { type: 'improvement', text: { hr: 'Dokumentacija podijeljena na shell (zaglavlje, bočna traka, podnožje) i komponente (paneli, tablice)', en: 'Docs split into the shell (header, sidebar, footer) and components (panels, tables)' } },
            { type: 'improvement', text: { hr: 'Poboljšan Dropdown', en: 'Improved Dropdown' } },
        ],
    },
    {
        version: '0.6.0',
        date: '2026-08',
        changes: [
            { type: 'new', text: { hr: 'Stranica dokumentacije komponenti: zaglavlje, bočna navigacija, primjeri kôda, tablice svojstava i metoda', en: 'Component documentation page: header, side navigation, code examples, props and methods tables' } },
            { type: 'new', text: { hr: 'Logo komponenta i logotipi za svijetlu i tamnu temu', en: 'Logo component and logos for the light and dark theme' } },
            { type: 'new', text: { hr: 'Isticanje kôda u primjerima (Atom One svijetla i tamna tema)', en: 'Code highlighting in examples (Atom One light and dark theme)' } },
            { type: 'new', text: { hr: 'Dokumentacija za Toggle, Collapse i pregled slika', en: 'Documentation for Toggle, Collapse and the image preview' } },
            { type: 'improvement', text: { hr: 'Number polje: validacija, praćenje vrijednosti i dokumentirana svojstva', en: 'Number field: validation, value tracking and documented props' } },
            { type: 'improvement', text: { hr: 'Ažuriran color picker i poboljšan Dropdown', en: 'Updated colour picker and improved Dropdown' } },
            { type: 'improvement', text: { hr: 'Ugrađene teme premještene u utils/themes', en: 'Built-in themes moved to utils/themes' } },
            { type: 'improvement', text: { hr: 'Uređivači boja i slika pojednostavljeni (bez hover stanja)', en: 'Colour and image editors simplified (no hover state)' } },
        ],
    },
    {
        version: '0.5.0',
        date: '2026-06',
        changes: [
            { type: 'new', text: { hr: 'Number polje i InputWrapper (zajednički okvir polja s oznakom i greškom)', en: 'Number field and InputWrapper (a shared field frame with label and error)' } },
            { type: 'new', text: { hr: 'ResizableDiv kontejner', en: 'ResizableDiv container' } },
            { type: 'new', text: { hr: 'Animirana pozadina (Fun) koja se može uključiti u brzim akcijama', en: 'Animated background (Fun) that can be turned on in the quick actions' } },
            { type: 'new', text: { hr: 'Stranica za greške (error.vue)', en: 'Error page (error.vue)' } },
            { type: 'improvement', text: { hr: 'Text polje prerađeno, dodana testna stranica', en: 'Text field reworked, test page added' } },
        ],
    },
    {
        version: '0.4.0',
        date: '2026-01',
        changes: [
            { type: 'new', text: { hr: 'Popup obavijesti i tooltipovi (usePopups, useTooltip)', en: 'Popup notifications and tooltips (usePopups, useTooltip)' } },
            { type: 'new', text: { hr: 'Nova polja: CheckBox i TextArea', en: 'New fields: CheckBox and TextArea' } },
            { type: 'new', text: { hr: 'BGEffect (staklena pozadina) i Line komponenta', en: 'BGEffect (glass background) and the Line component' } },
            { type: 'new', text: { hr: 'Pregled slika (ImagePreview)', en: 'Image preview (ImagePreview)' } },
            { type: 'improvement', text: { hr: 'Postavke podijeljene na odabir teme, akcije, uređivač boja, uređivač slika i UI postavke', en: 'Settings split into theme selection, actions, colour editor, image editor and UI settings' } },
            { type: 'improvement', text: { hr: 'Poboljšani Dropdown i Button', en: 'Improved Dropdown and Button' } },
            { type: 'improvement', text: { hr: 'Jasniji nazivi boja teme', en: 'Clearer theme colour names' } },
        ],
    },
    {
        version: '0.3.0',
        date: '2025-12',
        changes: [
            { type: 'new', text: { hr: 'Theme Maker: Python alat za izdvajanje i uređivanje boja iz SCSS datoteka', en: 'Theme Maker: a Python tool for extracting and editing colours from SCSS files' } },
            { type: 'improvement', text: { hr: 'Ažurirane brze akcije i postavke teme', en: 'Updated quick actions and theme settings' } },
        ],
    },
    {
        version: '0.2.0',
        date: '2025-11',
        changes: [
            { type: 'new', text: { hr: 'Store za teme sa svijetlom i tamnom varijantom', en: 'Theme store with light and dark variants' } },
            { type: 'new', text: { hr: 'Color picker dodatak', en: 'Colour picker plugin' } },
            { type: 'new', text: { hr: 'Prve komponente: Button, CollapseButton, Color, Dropdown, ErrorMessage, Label, Text, Toggle', en: 'First components: Button, CollapseButton, Color, Dropdown, ErrorMessage, Label, Text, Toggle' } },
            { type: 'new', text: { hr: 'Brze akcije (gornji desni kut) i postavke teme', en: 'Quick actions (top right corner) and theme settings' } },
        ],
    },
    {
        version: '0.1.0',
        date: '2025-11',
        changes: [
            { type: 'new', text: { hr: 'Početni projekt: Nuxt 4 s TypeScriptom', en: 'Initial project: Nuxt 4 with TypeScript' } },
            { type: 'new', text: { hr: 'Tailwind CSS', en: 'Tailwind CSS' } },
            { type: 'new', text: { hr: 'Pinia s trajnim spremanjem stanja', en: 'Pinia with persisted state' } },
            { type: 'new', text: { hr: 'Struktura mapa: components, composables, layouts, middleware, stores, types, utils', en: 'Folder structure: components, composables, layouts, middleware, stores, types, utils' } },
        ],
    },
];

// the current app version: always the newest release above (the only place it is defined)
export const APP_VERSION = versionHistory[0]!.version;

// a change line in the current language (Croatian when there is no translation)
export const changeText = (change: VersionChange) =>
    typeof change.text === 'string' ? change.text : change.text[appLocale()] ?? change.text.hr;

// a release month in the current language: '2026-12' ⇒ "Prosinac 2026" / "December 2026"
export function releaseDate(entry: VersionEntry) {
    const [year, month] = entry.date.split('-').map(Number);
    if (!year || !month) return entry.date;
    const text = new Intl.DateTimeFormat(intlLocale(), { month: 'long', year: 'numeric' }).format(new Date(year, month - 1));
    return text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, '');
}
