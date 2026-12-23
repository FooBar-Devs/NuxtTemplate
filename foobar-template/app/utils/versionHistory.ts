// Release notes of FooBar UI (this template), newest first. The first entry is the current app version (APP_VERSION).
// Built from the git history: one release per day with commits (the newest one also holds the uncommitted work, dated
// today), versions 0.x until the first stable release. A day with a new feature or an improvement bumps the minor, a
// day of fixes only the patch. commits: that day's commits, oldest first, each with its short hash, day and subject as
// git has them (`git show -s --format='%h %ad %s' --date=short <hash>`); every commit belongs to exactly one release.
// date: 'YYYY-MM-DD', the release day (shown in the current language); text: Croatian is required, other languages
// are optional and fall back to it (a new line can be added in Croatian only).
export const versionHistory: VersionEntry[] = [
    {
        version: '0.25.0',
        date: '2026-12-23',
        changes: [
            { type: 'improvement', text: { hr: 'AppContextMenu 1.1.0: stavka izbornika može imati klase ikone (iconClass, npr. vlastitu boju); dodavanje panela u ContainersPanels tako zadržava boje ikona', en: 'AppContextMenu 1.1.0: a menu item can have icon classes (iconClass, e.g. its own colour); adding a panel in ContainersPanels keeps the icon colours this way' } },
            { type: 'fix', text: { hr: 'AppSettings 1.8.2: lijevi panel, panel svojstava i pomoć vizualnog editora slika ispunjavaju cijelu visinu unutar ContainersBlocka 4, pa donji gumbi ostaju na dnu', en: 'AppSettings 1.8.2: the left panel, properties panel and help of the visual image editor fill their whole height inside ContainersBlock 4, so the bottom buttons stay at the bottom' } },
            { type: 'new', text: { hr: 'AppPopups 1.2.0: obavijest može imati gumb za radnju (opcija action, npr. Poništi); klik pokreće radnju i zatvara obavijest', en: 'AppPopups 1.2.0: a popup can have an action button (the action option, e.g. Undo); a click runs it and closes the popup' } },
            { type: 'fix', text: { hr: 'ButtonsButton 2.1.1: gumb s tekstom zadržava visinu, a raste oko teksta kad ga uska širina prelomi; ikone se ne smanjuju', en: 'ButtonsButton 2.1.1: a text button keeps its height and grows around its text when a narrow width wraps it; icons do not shrink' } },
            { type: 'fix', text: { hr: 'InputsMonacoEditorWrapper 1.0.1: fokusirani editor ima obrub primarne boje kao ostala polja umjesto plavog obruba Monaca', en: 'InputsMonacoEditorWrapper 1.0.1: a focused editor has the primary ring of the other inputs instead of Monaco\'s blue outline' } },
            { type: 'new', text: { hr: 'InputsMarkdownEditor 1.1.0: Markdown polje s tri panela nad istim tekstom: Visual (uređivanje na mjestu: tekst, tablice, slike), Code (Markdown i HTML s alatnom trakom) i Preview; slike se sažimaju i ugrađuju u tekst, s ograničenjem duljine', en: 'InputsMarkdownEditor 1.1.0: a Markdown field with three panels over the same text: Visual (edit in place: text, tables, images), Code (Markdown and HTML with a toolbar) and Preview; images are compressed and embedded in the text, with a length limit' } },
            { type: 'new', text: { hr: 'InputsMarkdown 1.0.0: prikaz Markdowna (GitHub inačica, istaknuti kod s gumbom za kopiranje, sigurni HTML) s postavkama čitanja (veličina, razmak, font) zajedničkim svim tekstovima', en: 'InputsMarkdown 1.0.0: shows Markdown (GitHub flavour, highlighted code with a copy button, safe HTML) with reading settings (size, spacing, font) shared by every text' } },
            { type: 'new', text: { hr: 'InputsMonacoEditorWrapper 1.0.0: editor koda (Monaco) sa zajedničkim postavkama, ograničenjem duljine, zumiranjem Ctrl + kotačić i zatvaranjem HTML oznaka', en: 'InputsMonacoEditorWrapper 1.0.0: a code editor (Monaco) with shared settings, a length limit, Ctrl + wheel zoom and closing HTML tags' } },
            { type: 'new', text: { hr: 'ContainersVideoPreview 1.0.0: video uživo (kamera, dijeljeni zaslon) ili datoteka u okviru pregleda slike, sa zumiranjem, pomicanjem i punim zaslonom', en: 'ContainersVideoPreview 1.0.0: a live video (camera, shared screen) or a file in an image preview frame, with zoom, pan and full screen' } },
            { type: 'new', text: { hr: 'ContainersSettingsPopover 1.0.0: stakleni panel s postavkama ispod gumba (naslov, vraćanje, zatvaranje i odjeljci)', en: 'ContainersSettingsPopover 1.0.0: a glass panel with settings under its button (title, reset, close and sections)' } },
            { type: 'improvement', text: { hr: 'ContainersPanels 1.2.0: zatvoreni panel može se dovući izvana (npr. iz popisa datoteka) i otvara se gdje je ispušten; sadržaj zadržava stanje pri premještanju gdje preglednik ima moveBefore (iframe se ne učitava ponovno); ikona kartice može imati svoje klase (iconClass)', en: 'ContainersPanels 1.2.0: a closed panel can be dragged in from outside (e.g. a list of files) and opens where it is dropped; the content keeps its state while moving where the browser has moveBefore (an iframe does not load again); a tab\'s icon can have its own classes (iconClass)' } },
            { type: 'improvement', text: { hr: 'ButtonsTabs 1.6.0: startTabDrag() započinje povlačenje kartice izvan trake kartica (getTabDrag() vraća i izvor), a kartica ima iconClass za klase svoje ikone', en: 'ButtonsTabs 1.6.0: startTabDrag() starts a tab drag outside the tab bars (getTabDrag() also returns its source), and a tab has iconClass for the classes of its icon' } },
            { type: 'improvement', text: { hr: 'AppTooltip 1.2.0: vidi se i dok je neki element na punom zaslonu (video, preglednik slika)', en: 'AppTooltip 1.2.0: it also shows while an element is full screen (a video, the image lightbox)' } },
            { type: 'improvement', text: { hr: 'ContainersImageLightbox 1.2.0: slika se može smanjiti ispod veličine ekrana (minZoom je sada 0.1) i tada ostaje u sredini', en: 'ContainersImageLightbox 1.2.0: the image can be zoomed out below the screen size (minZoom is now 0.1), and it stays centred then' } },
            { type: 'new', text: { hr: 'ContainersPanels 1.1.0: prop editable (svaki panel se može zatvoriti, ponovno dodati i duplicirati: gumb + i izbornik trake kartica desnim klikom) i prop defaultLayout (raspored na koji vraća Reset)', en: 'ContainersPanels 1.1.0: editable prop (every panel can be closed, added again and duplicated: the + button and the tab bar\'s right-click menu) and defaultLayout prop (the layout Reset goes back to)' } },
            { type: 'new', text: { hr: 'InputsListPicker 1.2.0: prop scroll (čipovi u jednom redu koji se pomiče vodoravno, sa zatamnjenim rubovima, strelicama, kotačićem miša i pomicanjem dok se čip vuče) i prop itemWarning (narančasti čip sa značkom upozorenja i opisom za čitače zaslona)', en: 'InputsListPicker 1.2.0: scroll prop (chips in one row that scrolls sideways, with faded edges, arrows, the mouse wheel and scrolling while a chip is dragged) and itemWarning prop (an orange chip with a warning badge and a description for screen readers)' } },
            { type: 'improvement', text: { hr: 'InputsDropdown 1.7.0: u multiselectu odabrane stavke imaju kvačicu desno, a dugi naziv se skraćuje', en: 'InputsDropdown 1.7.0: in multiselect the selected items have a check on the right, and a long label is truncated' } },
            { type: 'fix', text: { hr: 'InputsListPicker 1.2.1: značka upozorenja je puna na odabranom čipu, a prozirna na ostalima (bilo je obrnuto)', en: 'InputsListPicker 1.2.1: the warning badge is solid on the selected chip and translucent on the others (it was the other way round)' } },
            { type: 'fix', text: { hr: 'ButtonsTabs 1.5.2: kartice s fill rastu od nule (basis-0), pa se traka pomiče umjesto da preraste ono što je pored nje', en: 'ButtonsTabs 1.5.2: fill tabs grow from zero (basis-0), so the bar scrolls instead of growing over what is beside it' } },
            { type: 'fix', text: { hr: 'AppBackground 2.0.1: animirani efekti pauziraju se dok stranica nije u fokusu (ostaje zadnja sličica) i nastavljaju gdje su stali, pa vidljiva stranica u pozadini ne troši procesor', en: 'AppBackground 2.0.1: animated effects pause while the page has no focus (the last frame stays) and continue where they stopped, so a visible page in the background does not use the processor' } },
            { type: 'new', dev: true, text: { hr: 'Nove ovisnosti za Markdown i editor koda: @milkdown/crepe i @milkdown/kit, marked (+ marked-gfm-heading-id), dompurify, monaco-editor i modul nuxt-monaco-editor (zakucan na ~1.4.0: 1.5 traži Monaco 0.53+); override katex ^0.19.1 za micromark-extension-math uklanja ranjivost KaTeX-a (npm audit fix --force bi spustio Crepe na 7.5.9 i srušio editor)', en: 'New dependencies for Markdown and the code editor: @milkdown/crepe and @milkdown/kit, marked (+ marked-gfm-heading-id), dompurify, monaco-editor and the nuxt-monaco-editor module (pinned to ~1.4.0: 1.5 needs Monaco 0.53+); a katex ^0.19.1 override for micromark-extension-math removes the KaTeX vulnerability (npm audit fix --force would drop Crepe to 7.5.9 and break the editor)' } },
            { type: 'new', dev: true, text: { hr: 'themeStore.readingPreferences (tip ReadingPreferences, defaultReadingPreferences, normalizeReadingPreferences, readingFontCss): postavke čitanja Markdowna spremaju se s ostalim UI postavkama', en: 'themeStore.readingPreferences (ReadingPreferences type, defaultReadingPreferences, normalizeReadingPreferences, readingFontCss): Markdown reading settings are kept with the other UI settings' } },
            { type: 'new', dev: true, text: { hr: 'Dokumentacija: nove stranice Markdown Editor, Markdown, Code Editor, Video Preview i Settings Popover; ažurirane stranice Tabs, Panels (Editable Panels, povlačenje izvana), List Picker (Scrolling & Warnings), Dropdown, Tooltip, Image Lightbox, Popups (Action Button), Button i Context Menu', en: 'Docs: new Markdown Editor, Markdown, Code Editor, Video Preview and Settings Popover pages; updated Tabs, Panels (Editable Panels, dragging in from outside), List Picker (Scrolling & Warnings), Dropdown, Tooltip, Image Lightbox, Popups (Action Button), Button and Context Menu pages' } },
        ],
    },
    {
        version: '0.24.0',
        date: '2026-12-19',
        commits: [
            { hash: 'fb7068a', date: '2026-12-19', message: 'chore: update component versions to 1.5.1 for Tabs, 4.0.2 for Block, and 1.1.1 for ListPicker; enhance version history with recent changes' },
            { hash: '1104110', date: '2026-12-19', message: 'feat(tooltip): update AppTooltip to hide on owner disappearance and enhance functionality; bump version to 1.1.2' },
        ],
        changes: [
            { type: 'fix', text: { hr: 'Tooltip 1.1.2: više ne može zapeti na ekranu: sakrije se čim njegov element nestane ili miš više nije na njemu, na klik bilo gdje, Escape, skrolanje, promjenu stranice i izlazak iz prozora; na dodir se ne prikazuje', en: 'Tooltip 1.1.2: it can no longer get stuck on the screen: it hides as soon as its element is gone or the pointer is no longer on it, on a click anywhere, Escape, scrolling, a page change and leaving the window; it does not show on touch' } },
            { type: 'improvement', text: { hr: 'ButtonsTabs 1.5.1: segmentirane kartice imaju više zraka (razmak i rub od 4px umjesto 2px), a traka zadržava visinu polja i gumba (48px, slim 28px)', en: 'ButtonsTabs 1.5.1: segmented tabs have more room (4px gap and padding instead of 2px), and the bar keeps the height of inputs and buttons (48px, slim 28px)' } },
            { type: 'fix', text: { hr: 'InputsListPicker 1.1.1: tekst odabranog čipa je u boji teksta na primarnoj (i na čipu s greškom), pa je čitljiv u svakoj temi', en: 'InputsListPicker 1.1.1: the selected chip\'s text uses the text-on-primary colour (also on an error chip), so it is readable in every theme' } },
            { type: 'fix', text: { hr: 'ContainersBlock 4.0.2: sklopljeni blok ostaje moguće proširiti kad mu sadržaj dobije fokus ili se pomakne u vidno polje (npr. nakon odabira u susjednom bloku); prije je preglednik pomaknuo sadržaj i gumb za proširivanje izvan trake. Blok koristi overflow: clip umjesto hidden, a sadržaj sklopljenog bloka je inert (ništa skriveno ne može dobiti fokus, ni tipkom Tab)', en: 'ContainersBlock 4.0.2: a collapsed block can still be expanded when its content takes the focus or is scrolled into view (e.g. after a selection in a neighbouring block); before, the browser slid the content and the expand button out of the strip. The block uses overflow: clip instead of hidden, and a collapsed block\'s content is inert (nothing hidden can take the focus, not even with Tab)' } },
        ],
    },
    {
        version: '0.23.0',
        date: '2026-12-12',
        commits: [
            { hash: '554ca86', date: '2026-12-12', message: 'Add localization for commit visibility and navigation in English and Croatian; create new section component for documentation navigation' },
            { hash: 'a3806b7', date: '2026-12-12', message: 'feat(tabs): add grid and gridMin props for equal-width columns and improved layout' },
        ],
        changes: [
            { type: 'new', text: { hr: 'ButtonsTabs 1.5.0: prop grid (kartice u stupcima jednake širine koji se prelamaju u redove, pa kartica u novom redu nije šira od ostalih) i gridMin (najuži stupac)', en: 'ButtonsTabs 1.5.0: grid prop (the tabs sit in equal-width columns that wrap onto rows, so a tab on a new row is no wider than the others) and gridMin (the narrowest column)' } },
            { type: 'new', text: { hr: 'formDialog (AppPromptDialog 2.1.0): više polja u jednom dijalogu (tekst, kartice za odabir ili bilo koja komponenta s v-model), obavezna polja i provjera koja vidi ostala polja; vraća vrijednosti po nazivu polja ili null. Svi dijalozi dobili su size (širina panela) i confirmIcon', en: 'formDialog (AppPromptDialog 2.1.0): several fields in one dialog (text, choice cards or any component with v-model), required fields and validation that sees the other fields; returns the values by field name or null. Every dialog got size (panel width) and confirmIcon' }, dev: true },
            { type: 'improvement', text: { hr: 'Smjernice za kôd 1.1.1 i CLAUDE.md: svaka promjena komponente, i najmanja promjena stila, podiže barem zadnji broj verzije (patch); više promjena napravljenih zajedno je jedno podizanje, a kasnija promjena podiže ponovno, i unutar istog izdanja', en: 'Code Guidelines 1.1.1 and CLAUDE.md: every component change, even the smallest style tweak, raises at least the last version number (patch); changes made together are one bump, and a later change bumps again, also within the same release' }, dev: true },
            { type: 'new', text: { hr: 'InputsRadioGroup 1.4.0: prop grid (uz inline opcije u stupcima jednake širine, pa opcija u novom redu nije šira od ostalih) i gridMin (najuži stupac); inline opcije imaju jednak razmak između redova i stupaca', en: 'InputsRadioGroup 1.4.0: grid prop (with inline the options sit in equal-width columns, so an option on a new row is no wider than the others) and gridMin (the narrowest column); inline options have the same gap between rows and columns' } },
            { type: 'fix', text: { hr: 'InputsRadioGroup 1.3.1: uz hideRadio skriveni kružić više ne ostavlja razmak ispred teksta opcije', en: 'InputsRadioGroup 1.3.1: with hideRadio the hidden circle no longer leaves a gap before the option text' } },
            { type: 'improvement', text: { hr: 'Povijest verzija je složena po danima: svaki dan s commitovima je svoje izdanje sa svojim commitovima (umjesto nekoliko velikih izdanja), pa je trenutna verzija 0.23.0; i verzije "od" komponenti su preračunate', en: 'The version history is grouped by day: every day with commits is its own release with its own commits (instead of a few big releases), so the current version is 0.23.0; the components\' "since" versions are recalculated too' } },
            { type: 'improvement', text: { hr: 'Povijest verzija 1.2.0: izdanja imaju datum s danom, a broj commitova otvara popis commitova izdanja, svaki sa svojim danom, kratkim hashom i porukom', en: 'Version History 1.2.0: releases are dated to the day, and the commit count opens the release\'s commit list, each commit with its own day, short hash and message' } },
            { type: 'fix', dev: true, text: { hr: 'Stranice dokumentacije opet imaju jedan korijenski element (komentar ispred korijena DocsShell, DocsShellMain i DocsArticle radio je fragment u razvoju): nema upozorenja NUXT_E4004', en: 'Docs pages have a single root element again (a comment before the root of DocsShell, DocsShellMain and DocsArticle made a fragment in development): no NUXT_E4004 warning' } },
            { type: 'fix', text: { hr: 'Tema postavlja boje oba načina (svijetlog i tamnog), pa boje drugog načina (npr. tamna pozadina gumba u brzim akcijama u svijetlom načinu) prate promjenu teme umjesto da ostanu od prethodne (opisano u UI smjernicama 1.1.2)', en: 'A theme sets the colours of both modes (light and dark), so the other mode\'s colours (e.g. the dark background of the quick action buttons in light mode) follow a theme change instead of staying from the previous one (described in UI Guidelines 1.1.2)' } },
            { type: 'fix', text: { hr: 'Povijest verzija 1.1.2: ikone novosti i popravaka mijenjaju boju s temom (koristile su boju drugog načina, koju tema ne postavlja)', en: 'Version History 1.1.2: the new and fix icons change colour with the theme (they used the other mode\'s colour, which the theme does not set)' } },
            { type: 'new', text: { hr: 'Navigacija dokumentacije: naslov kategorije otvara stranicu kategorije sa svim njezinim stranicama kao karticama (ikona, naziv, verzija, opis); gumb za sažimanje / otvaranje svih kategorija; i kategorija s trenutnom stranicom se može sažeti (otvara se sama pri prelasku na njezinu stranicu)', en: 'Docs navigation: a section title opens a section page with all its pages as cards (icon, title, version, description); a collapse / expand all button; the section of the current page can be collapsed too (it opens on its own when you go to one of its pages)' } },
            { type: 'fix', text: { hr: 'AppPromptDialog 2.1.1: formDialog fokusira prvo polje (njegovu odabranu karticu ili prvu kontrolu) umjesto prve kontrole u redoslijedu stranice; dokumentirana zadana ikona obrasca', en: 'AppPromptDialog 2.1.1: formDialog focuses the first field (its selected card or first control) instead of the first control in page order; the default form icon is documented' } },
            { type: 'fix', text: { hr: 'ButtonsTabs 1.4.1: evenly zadržava broj redova koji kartice prirodno zauzmu i puni ih s jednakim brojem kartica (10 kartica kao 5 + 4 + 1 postaje 4 + 4 + 2), nikad ne dodaje redove; uz stretch se kartice više ne mjere usred animacije', en: 'ButtonsTabs 1.4.1: evenly keeps the rows the tabs take when wrapping naturally and fills them with the same number of tabs (10 tabs as 5 + 4 + 1 become 4 + 4 + 2), never adding rows; with stretch the tabs are no longer measured mid-animation' } },
            { type: 'new', text: { hr: 'ButtonsTabs 1.4.0: prop evenly: uz wrap se kartice ravnomjerno raspoređuju po redovima (6 kartica 3 + 3 umjesto 4 + 2, 7 kartica 4 + 3)', en: 'ButtonsTabs 1.4.0: evenly prop: with wrap the tabs are spread evenly over the rows (6 tabs 3 + 3 instead of 4 + 2, 7 tabs 4 + 3)' } },
            { type: 'new', text: { hr: 'InputsCheckBox 1.4.0: prop fitHeight: s opisom red raste do visine oznake i opisa, umjesto da opis izlazi izvan reda', en: 'InputsCheckBox 1.4.0: fitHeight prop: with a description the row grows to the height of the label and the description, instead of the description sticking out of the row' } },
            { type: 'fix', text: { hr: 'InputsCheckBox 1.3.2: opis ispod oznake ima vlastitu visinu retka umjesto pomaka, pa je poravnat i u slim veličini', en: 'InputsCheckBox 1.3.2: the description under the label has its own line height instead of an offset, so it lines up in the slim size too' } },
            { type: 'fix', text: { hr: 'Povijest verzija 1.1.1: popis izdanja se pomiče, a zaglavlje s gumbom za zatvaranje ostaje na mjestu', en: 'Version history 1.1.1: the release list scrolls while the header with the close button stays in place' } },
            { type: 'fix', text: { hr: 'Vodič 1.1.1: neobavezni koraci čiji cilj nije prikazan se preskaču', en: 'Tutorial 1.1.1: optional steps whose target is not shown are skipped' } },
            { type: 'improvement', text: { hr: 'Postavke 1.8.1 i Debugger 1.2.1: dijalozi za brisanje i reset koriste color: \'error\' umjesto uklonjene opcije danger', en: 'Settings 1.8.1 and Debugger 1.2.1: the delete and reset dialogs use color: \'error\' instead of the removed danger option' }, dev: true },
            { type: 'improvement', text: { hr: 'Stranica dokumentacije Tabs: novi odjeljak Overflow & Wrap (pomicanje sa zatamnjenjem, strelicama i kotačićem te prelamanje u redove) i kontrola Wrap u primjeru uživo', en: 'Tabs docs page: a new Overflow & Wrap section (scrolling with the fade, arrows and wheel, and wrapping onto rows) and a Wrap control in the live example' } },
            { type: 'improvement', text: { hr: 'ButtonsTabs 1.3.1: strelice za pomicanje leže preko rubova popisa (popis zadržava širinu) i pokazuju se samo na strani iza koje ima još kartica', en: 'ButtonsTabs 1.3.1: the scroll arrows sit over the list edges (the list keeps its width) and show only on a side that hides more tabs' } },
            { type: 'new', text: { hr: 'ButtonsTabs 1.3.0: strelice za pomicanje uz popis kartica koji ne stane (bez wrap); strelica na kraju je onemogućena, a povučena kartica iznad strelice pomiče popis', en: 'ButtonsTabs 1.3.0: scroll arrows beside a tab list that does not fit (without wrap); the arrow at an end is disabled, and a dragged tab over an arrow scrolls the list' } },
            { type: 'improvement', text: { hr: 'ButtonsTabs 1.2.1: kad kartice ne stanu (bez wrap), rub iza kojeg ima još kartica postupno nestaje, a kotačić miša pomiče vodoravni popis bez Shifta', en: 'ButtonsTabs 1.2.1: when the tabs do not fit (without wrap), the edge that hides more tabs fades out, and the mouse wheel scrolls a horizontal list without Shift' } },
            { type: 'new', text: { hr: 'ButtonsTabs 1.2.0: prop wrap: kartice koje ne stanu prelaze u novi red umjesto vodoravnog pomicanja; oznaka aktivne kartice prati njezin red', en: 'ButtonsTabs 1.2.0: wrap prop: tabs that do not fit wrap onto a new row instead of scrolling sideways; the active tab indicator follows its row' } },
            { type: 'new', text: { hr: 'InputsRadioGroup 1.3.0: prop hideRadio sakrije kružić i slot #radio ga zamijeni vlastitom kontrolom (dobiva option, checked, disabled, error); pravi radio ostaje skriven za tipkovnicu i čitače zaslona, a prsten fokusa prelazi na cijelu opciju', en: 'InputsRadioGroup 1.3.0: hideRadio prop hides the circle and the #radio slot replaces it with your own control (gets option, checked, disabled, error); the native radio stays hidden for the keyboard and screen readers, and the focus ring moves to the whole option' } },
            { type: 'new', text: { hr: 'InputsRadioGroup 1.2.0: prop noWrap (inline opcije u jednom retku bez prelamanja) i gap (razmak između opcija u Tailwind jedinicama, -1 = zadano)', en: 'InputsRadioGroup 1.2.0: noWrap prop (inline options in one row that never wraps) and gap (space between the options in Tailwind spacing units, -1 = default)' } },
            { type: 'improvement', text: { hr: 'InputsRadioGroup 1.1.6: hover kartice je blag kao kod tekstualnih polja: rub zadrži svoju boju (siva, primary ili crvena) i samo malo promijeni prozirnost', en: 'InputsRadioGroup 1.1.6: the card hover is subtle like the text inputs: the border keeps its colour (grey, primary or red) and only slightly changes its opacity' } },
            { type: 'improvement', text: { hr: 'InputsRadioGroup 1.1.5: rub kartice pod mišem poprima primary boju, a na crvenoj kartici ostaje crven', en: 'InputsRadioGroup 1.1.5: a card\'s border turns primary on hover, and stays red on a red card' } },
            { type: 'fix', text: { hr: 'InputsRadioGroup 1.1.4: kartica u fokusu tipkovnice ima prsten (crven na crvenoj kartici)', en: 'InputsRadioGroup 1.1.4: a keyboard-focused card shows a ring (red on a red card)' } },
            { type: 'improvement', text: { hr: 'InputsRadioGroup 1.1.3: odabrana kartica nema dodatni unutarnji rub', en: 'InputsRadioGroup 1.1.3: a selected card has no extra inner border' } },
            { type: 'new', text: { hr: 'InputsRadioGroup 1.1.0: prop errorHighlight: na grešci validacije pocrveni cijela grupa (all, zadano; kartice dobiju i crveni rub) ili samo odabrana opcija (selected: tekst, kružić, točka i rub kartice); kad ništa nije odabrano, crvena je cijela grupa', en: 'InputsRadioGroup 1.1.0: errorHighlight prop: on a validation error the whole group turns red (all, default; cards get a red border too) or only the selected option (selected: its text, circle, dot and card border); with nothing selected the whole group is red' } },
            { type: 'fix', text: { hr: 'InputsRadioGroup 1.0.2: opis opcije ima vlastitu visinu retka, pa je poravnat i u slim veličini', en: 'InputsRadioGroup 1.0.2: an option\'s description has its own line height, so it lines up in the slim size too' } },
        ],
    },
    {
        version: '0.22.0',
        date: '2026-12-09',
        commits: [
            { hash: '69c3ea6', date: '2026-12-09', message: 'feat: add InputsListPicker component for managing lists of items with various features like validation, custom chips, and context menus' },
            { hash: 'b11a9c1', date: '2026-12-09', message: 'refactor: update grid layouts for responsiveness across components' },
            { hash: 'eea67d8', date: '2026-12-09', message: 'feat(dialogs): update confirmDialog to use color options instead of danger flag' },
        ],
        changes: [
            { type: 'new', text: { hr: 'InputsListPicker 1.1.0: numerirani čipovi za odabir, dodavanje, udvostručavanje (Ctrl+D) i uklanjanje stavki popisa te preslagivanje povlačenjem (miš, prst ili olovka, crta pokazuje gdje pada, Escape odustaje) ili Alt + strelicama; kontekstni izbornik čipa, najava promjena čitačima zaslona i kratko isticanje promijenjenog čipa, min / max, vlastiti tekst čipa, slotovi za dodatne kontrole i gumbe, vee-validate i nova stranica dokumentacije', en: 'InputsListPicker 1.1.0: numbered chips to select, add, duplicate (Ctrl+D) and remove list items, and to reorder them by dragging (mouse, finger or pen, a line shows where it lands, Escape cancels) or Alt + arrows; a chip context menu, changes announced to screen readers and a short highlight on the changed chip, min / max, custom chip text, slots for extra controls and buttons, vee-validate and a new documentation page' } },
            { type: 'new', text: { hr: 'Globalne pomoćne funkcije uid() (jedinstveni id i bez HTTPS-a, gdje crypto.randomUUID ne postoji) i cloneDeep() (duboka kopija koja čuva datume, Map, Set i datoteke)', en: 'Global helpers uid() (a unique id, also without HTTPS where crypto.randomUUID does not exist) and cloneDeep() (a deep copy that keeps dates, Maps, Sets and files)' }, dev: true },
            { type: 'improvement', text: { hr: 'Dokumentacija je responzivna: stranica se širi do 100rem i ne prelijeva se vodoravno ni na jednoj širini; ispod lg navigacija se otvara kao ladica (gumb izbornika u zaglavlju, Escape ili klik izvan zatvara), ispod xl Na ovoj stranici otvara se iz gumba u zaglavlju (padajući popis s istaknutim trenutnim odjeljkom), a kontrole i pregled te mreže kartica slažu se jedno ispod drugog prema širini članka', en: 'The documentation is responsive: the page grows up to 100rem and never overflows sideways at any width; below lg the navigation opens as a drawer (a menu button in the header, Escape or a click outside closes it), below xl On This Page opens from a header button (a dropdown with the current section highlighted), and controls / preview and card grids stack by the article width' } },
            { type: 'improvement', text: { hr: 'Filtar navigacije dokumentacije koristi InputsText (ikona, gumb za brisanje), a Escape najprije briše upisani tekst pa tek onda zatvara ladicu', en: 'The docs navigation filter uses InputsText (icon, clear button), and Escape first clears the text, then closes the drawer' } },
            { type: 'fix', text: { hr: 'Na ovoj stranici se više ne skriva ispod brzih akcija: dok ih preklapaju, panel se zaustavlja ispod njih', en: 'On This Page no longer hides under the quick actions: while they overlap it, the panel sticks below them' } },
            { type: 'fix', text: { hr: 'Zaglavlje dokumentacije više se ne može okomito pomicati (naslov je prelijevao nekoliko piksela)', en: 'The docs header no longer scrolls vertically (the title spilled over by a few pixels)' } },
            { type: 'new', text: { hr: 'Dijalozi 2.0.0 (confirmDialog, promptDialog, choiceDialog): sve boje gumba (color: primary, secondary, confirm, warning, error, neutral; zadano primary), a opcija danger je uklonjena: color: \'error\' je sada destruktivna varijanta (alertdialog, fokus na Odustani); closeOnBackdrop: false da klik izvan dijaloga ne odustaje (dijalog se samo protrese); dodatni checkboxovi (checks: obavezna potvrda prije Potvrdi ili vrijednost u ref); remember: \'id\' dodaje Ne pitaj ponovno, odgovor se pamti po id-u, a forgetDialog() ga briše. Stranica dokumentacije ima nove odjeljke i kontrole', en: 'Dialogs 2.0.0 (confirmDialog, promptDialog, choiceDialog): every button colour (color: primary, secondary, confirm, warning, error, neutral; primary by default), and the danger option is removed: color: \'error\' is now the destructive variant (alertdialog, focus on Odustani); closeOnBackdrop: false so a click outside does not cancel (the dialog only shakes); extra checkboxes (checks: a required confirmation before Potvrdi, or a value in a ref); remember: \'id\' adds Don\'t ask again, the answer is saved by id and forgetDialog() clears it. The docs page has new sections and controls' } },
            { type: 'fix', text: { hr: 'ContainersBlock 4.0.1: blok ograničen samo s max-h (bez fiksne visine) ponovno se pomiče umjesto da odreže sadržaj; Povijest verzija, Prijava greške i njezin pregled te pomoć uređivača slika opet se mogu pomicati, a u Povijesti verzija zaglavlje ostaje na mjestu. Dijalozi (confirm, prompt, choice) ograničeni su na visinu zaslona i pomiču se kad im je sadržaj dulji', en: 'ContainersBlock 4.0.1: a block limited only by max-h (no fixed height) scrolls again instead of clipping its content; Version history, Report a bug and its preview, and the image editor help scroll again, and the Version history header stays in place. Dialogs (confirm, prompt, choice) are limited to the screen height and scroll when their content is longer' } },
            { type: 'fix', text: { hr: 'InputsRadioGroup 1.0.1: kartice opcija (cards) imaju zamućenje pozadine kao ostale staklene površine', en: 'InputsRadioGroup 1.0.1: option cards (cards) blur the background like the other glass surfaces' } },
            { type: 'improvement', text: { hr: 'UI smjernice 1.1.1 i CLAUDE.md: pravila za širinu stranice i mreže koje se slažu prema širini članka (container queries)', en: 'UI Guidelines 1.1.1 and CLAUDE.md: rules for the page width and grids that stack by the article width (container queries)' }, dev: true },
            { type: 'fix', text: { hr: 'ContainersPanels 1.0.1: sklapanje i otvaranje druge grupe u stupcu (kad je prva već sklopljena) sada je animirano umjesto da skoči', en: 'ContainersPanels 1.0.1: folding and unfolding the second group in a column (when the first is already folded) now slides instead of snapping' } },
        ],
    },
    {
        version: '0.21.0',
        date: '2026-12-07',
        commits: [
            { hash: '189047e', date: '2026-12-07', message: 'feat: add RadioGroup component with vee-validate integration and examples' },
            { hash: '47a4f40', date: '2026-12-07', message: 'feat: add settings components for effects, font, UI, and theme management' },
            { hash: '46ae157', date: '2026-12-07', message: 'feat: ContainersPanels, context menu, Tabs panel look and text size fixes' },
            { hash: '5a52d46', date: '2026-12-07', message: 'feat: add component versioning system and update documentation' },
            { hash: '338ca5f', date: '2026-12-07', message: 'feat: add file input component with validation and localization support' },
        ],
        changes: [
            { type: 'new', text: { hr: 'InputsRadioGroup: odabir jedne od nekoliko opcija, u stilu ostalih polja (oznaka, opis, hint, obavezno, onemogućeno, samo za čitanje, slim, greške); opcije u stupcu, retku ili karticama s ikonom i opisom, vee-validate i nova stranica dokumentacije', en: 'InputsRadioGroup: one choice out of several, styled like the other fields (label, description, hint, required, disabled, read-only, slim, errors); options in a column, a row or cards with an icon and a description, vee-validate and a new documentation page' } },
            { type: 'new', text: { hr: 'InputsFile: odabir datoteka klikom ili ispuštanjem na zonu, u stilu ostalih polja; ograničenje vrste (accept, i za ispuštene datoteke), veličine i broja datoteka uz razlog odbijanja, popis odabranih datoteka s veličinom i uklanjanjem, vee-validate i nova stranica dokumentacije', en: 'InputsFile: pick files by clicking or dropping them on a zone, styled like the other fields; type (accept, also for dropped files), size and count limits with the reason a file was left out, a list of chosen files with their size and a remove button, vee-validate and a new documentation page' } },
            { type: 'new', text: { hr: 'ContainersPanels: paneli kao u VS Codeu i Blenderu: grupe kartica koje se preslaguju, spajaju, dijele ispuštanjem kartice na rub, mijenjaju veličinu, sklapaju i maksimiziraju (Ctrl+Space); sadržaj panela zadržava stanje, a raspored se pamti (v-model, localStorage)', en: 'ContainersPanels: panels like VS Code and Blender: tab groups that reorder, merge, split by dropping a tab on an edge, resize, fold and maximize (Ctrl+Space); panel content keeps its state and the layout is remembered (v-model, localStorage)' } },
            { type: 'new', text: { hr: 'ButtonsTabs: treći izgled panel (kartice kao u uređivaču, s naglašenom linijom na aktivnoj)', en: 'ButtonsTabs: a third look, panel (editor-like tabs with an accent line on the active one)' } },
            { type: 'new', text: { hr: 'Kontekstni izbornik (v-context-menu, openContextMenu): desni klik i gumbi ⋯, s ikonama, prečacima, checkbox i radio stavkama, podizbornicima, bojama i onemogućenim stavkama s razlogom; potpuna podrška za tipkovnicu', en: 'Context menu (v-context-menu, openContextMenu): right click and ⋯ buttons, with icons, shortcuts, checkbox and radio items, submenus, colours and disabled items with a reason; full keyboard support' } },
            { type: 'new', text: { hr: 'ButtonsTabs i ContainersPanels: izbornik kartice (zatvori, zatvori ostale, zatvori desno; u panelima i podijeli, premjesti u grupu, maksimiziraj, sklopi) i gumb ⋯ u zaglavlju grupe', en: 'ButtonsTabs and ContainersPanels: a tab menu (close, close others, close to the right; in panels also split, move to group, maximize, fold) and a ⋯ button in the group header' } },
            { type: 'new', text: { hr: 'ButtonsTabs: prop fill (popis kartica zauzme slobodan prostor, ispuštanje bilo gdje pored kartica ide na kraj); stretch sada animira u oba smjera i okomito ispunjava visinu', en: 'ButtonsTabs: fill prop (the tab list takes the free space, a drop anywhere beside the tabs goes to the end); stretch now animates both ways and fills the height when vertical' } },
            { type: 'new', text: { hr: 'Postavke ⇒ Font: 14 fontova i sistemski font (bez serifa, serif, mono, čitljivi i zabavni), svaki prikazan u svom fontu, te veličina teksta (S, M, L, XL)', en: 'Settings ⇒ Font: 14 fonts and the system font (sans serif, serif, mono, legible and fun), each previewed in its own font, and the text size (S, M, L, XL)' } },
            { type: 'new', text: { hr: 'Postavke ⇒ Efekt: automatski (efekt odabrane teme) ili jedan od efekata za sve teme', en: 'Settings ⇒ Effect: automatic (the selected theme\'s effect) or one of the effects for every theme' } },
            { type: 'new', text: { hr: 'choiceDialog: odabir jednog od nekoliko odgovora kao select (radio popis s nazivom, opisom i ikonom) pa potvrda; po želji unaprijed odabran odgovor (defaultValue); vraća odabranu vrijednost ili null kad se odustane', en: 'choiceDialog: pick one of several answers like a select (a radio list with a label, description and icon), then confirm; optionally preselected (defaultValue); returns the selected value or null when cancelled' }, dev: true },
            { type: 'new', text: { hr: 'Nova stranica dokumentacije: Context Menu', en: 'New documentation page: Context Menu' } },
            { type: 'new', text: { hr: 'Svaka komponenta ima vlastitu verziju (semver), prikazanu u navigaciji dokumentacije i uz naslov stranice', en: 'Every component has its own version (semver), shown in the docs navigation and next to the page title' } },
            { type: 'new', text: { hr: 'Popis verzija komponenti u utils/componentVersions.ts, komentar @version u svakoj komponenti i provjera npm run versions:check', en: 'Component versions listed in utils/componentVersions.ts, an @version comment in every component and an npm run versions:check check' }, dev: true },
            { type: 'new', text: { hr: 'Verzije imaju i stranice smjernica (UI, kôd), Jezici i Teme, a Smjernice za kôd dobile su odjeljak Verzije komponenti: kada podići koji broj, komentar @version, navigacija i provjera', en: 'The guideline pages (UI, code), Languages and Themes have versions too, and the Code Guidelines got a Component Versions section: which number to raise, the @version comment, the navigation and the check' } },
            { type: 'new', text: { hr: 'npm run typecheck provjerava tipove (vue-tsc i typescript su dev ovisnosti, bez preuzimanja pri pokretanju)', en: 'npm run typecheck checks the types (vue-tsc and typescript are dev dependencies, nothing is downloaded at run time)' }, dev: true },
            { type: 'new', text: { hr: 'Upute za AI agente: CLAUDE.md (pravila koda i dizajna ovog predloška) i CLAUDE.app.md (za aplikacije izgrađene na njemu)', en: 'Instructions for AI coding agents: CLAUDE.md (the code and design rules of this template) and CLAUDE.app.md (for apps built on it)' }, dev: true },
            { type: 'improvement', text: { hr: 'ContainersPanels: sklapanje i maksimiziranje su animirani (grupa izraste iz svog mjesta i vrati se u njega), a označena zona ispuštanja lagano se pojavljuje, klizi i nestaje umjesto da treperi', en: 'ContainersPanels: folding and maximizing are animated (the group grows out of its place and back into it), and the drop zone highlight fades, slides and disappears instead of flickering' } },
            { type: 'improvement', text: { hr: 'ContainersPanels: kartica se može ispustiti bilo gdje na prazan dio zaglavlja grupe (ide na kraj), a minSize -1 dopušta smanjivanje grupe do samog zaglavlja', en: 'ContainersPanels: a tab can be dropped anywhere on the empty part of a group header (it goes last), and minSize -1 lets a group shrink down to just its header' } },
            { type: 'improvement', text: { hr: 'Veličine teksta po smjernicama: normalna polja i checkbox koriste text-sm, normalni gumbi text-sm, naslov kartice text-base; ikone ToggleButtona, CollapseButtona i RadioGroupa imaju zadanu veličinu, a birač boja koristi rem umjesto px', en: 'Text sizes follow the guidelines: normal fields and the checkbox use text-sm, normal buttons text-sm, the card title text-base; the ToggleButton, CollapseButton and RadioGroup icons have a set size, and the colour picker uses rem instead of px' } },
            { type: 'improvement', text: { hr: 'InputsNumber dokumentacija: primjer položaja poruke o grešci (errorPosition)', en: 'InputsNumber docs: an example of the error message position (errorPosition)' } },
            { type: 'improvement', text: { hr: 'Komponente aplikacije grupirane po značajkama (context-menu/, debugger/, popups/, report-bug/, settings/ s theme/); preimenovano: AppFun ⇒ AppBackground, AppPopup ⇒ AppPopupsItem, AppSettingsUISettings ⇒ AppSettingsUI, AppSettingsFontSettings ⇒ AppSettingsFont, AppSettingsEffectSettings ⇒ AppSettingsEffects, AppSettingsColorEditor ⇒ AppSettingsThemeColorEditor, AppSettingsImageEditor ⇒ AppSettingsThemeImageEditor, AppEditStores* ⇒ AppDebuggerStores / AppDebuggerStoreField', en: 'App components grouped by feature (context-menu/, debugger/, popups/, report-bug/, settings/ with theme/); renamed: AppFun ⇒ AppBackground, AppPopup ⇒ AppPopupsItem, AppSettingsUISettings ⇒ AppSettingsUI, AppSettingsFontSettings ⇒ AppSettingsFont, AppSettingsEffectSettings ⇒ AppSettingsEffects, AppSettingsColorEditor ⇒ AppSettingsThemeColorEditor, AppSettingsImageEditor ⇒ AppSettingsThemeImageEditor, AppEditStores* ⇒ AppDebuggerStores / AppDebuggerStoreField' }, dev: true },
            { type: 'improvement', text: { hr: 'Uklonjena nekorištena komponenta ButtonsDotButton', en: 'Removed the unused ButtonsDotButton component' }, dev: true },
            { type: 'improvement', text: { hr: 'Postavke ⇒ Teme: kartice umjesto padajućeg izbornika, s umanjenim pregledom teme (pozadina, slike, boje) i ikonom njenog efekta', en: 'Settings ⇒ Themes: cards instead of a dropdown, with a scaled-down preview of the theme (background, images, colours) and an icon of its effect' } },
            { type: 'improvement', text: { hr: 'ContainersBlock 4.0.0: razmak je unutar sadržaja (p-6, uži na strani gumba za sklapanje uz traku za gumb), prop noPadding (sadržaj sam određuje razmak, umjesto p-0!) i prop fit (veličina prema sadržaju); sklapanje i otvaranje ostaju glatki i kad susjedni element gura blok', en: 'ContainersBlock 4.0.0: the padding is inside the content (p-6, narrower on the collapse button side next to a strip for the button), a noPadding prop (the content pads itself, instead of p-0!) and a fit prop (sized by its content); collapsing and expanding stay smooth even when a neighbouring element pushes the block' } },
            { type: 'improvement', text: { hr: 'ContainersBlock dokumentacija: novi odjeljak Raspored i pomicanje (djeca u običnom toku, vlastiti flex za red ili razmak, pomicanje sadržaja uz staklenu pozadinu koja ostaje), prikazani oba osnovna primjera i kontrola No padding u primjeru uživo', en: 'ContainersBlock docs: a new Layout & Scrolling section (children in normal flow, your own flex for a row or spacing, content that scrolls while the glass background stays), both basic examples rendered and a No padding control in the live example' } },
            { type: 'fix', text: { hr: 'InputsCheckBox 1.3.1: v-model je tipiziran prema vezanoj vrijednosti (boolean ostaje boolean, niz u grupi ostaje niz), a vrijednost u grupi je novi tip CheckBoxGroupValue u utils/inputs/props.ts (bez any)', en: 'InputsCheckBox 1.3.1: v-model is typed after the bound value (a boolean stays a boolean, a group array stays an array), and a group value is the new CheckBoxGroupValue type in utils/inputs/props.ts (no any)' }, dev: true },
            { type: 'fix', text: { hr: 'Tooltip 1.1.1: kad se tekst promijeni dok miš miruje (npr. Prikaži ⇒ Sakrij nakon klika), tooltip se odmah ponovno smjesti za novu veličinu, umjesto da ostane pomaknut ili izađe izvan prozora do sljedećeg pomaka miša', en: 'Tooltip 1.1.1: when its text changes while the mouse is still (e.g. Show ⇒ Hide after a click), the tooltip is placed again for its new size right away, instead of staying off-centre or sticking out of the window until the mouse moves' } },
            { type: 'fix', text: { hr: 'TextArea: vanjski brojač znakova više nije prenisko ili previsoko ovisno o pregledniku i zumu', en: 'TextArea: the outside character counter is no longer too low or too high depending on the browser and zoom' } },
            { type: 'fix', text: { hr: 'ButtonsTabs: isključivanje stretcha više ne skače, nego animira natrag (i okomito bez propadanja ispod normalne visine)', en: 'ButtonsTabs: turning stretch off no longer snaps but animates back (also vertically, without dipping below the normal height)' } },
            { type: 'improvement', text: { hr: 'ContainersBlock 3.0.0: sadržaj je u običnom području (bez flexa i razmaka) koje se pomiče, a staklena pozadina ostaje na mjestu; za red, stupac ili razmak omotajte djecu u vlastiti flex element (klase rasporeda na Blocku više ne djeluju na djecu)', en: 'ContainersBlock 3.0.0: the content sits in a plain area (no flex or gap) that scrolls while the glass background stays put; for a row, a column or spacing wrap the children in your own flex element (layout classes on the Block no longer affect the children)' } },
            { type: 'fix', text: { hr: 'Prijava greške: staklena pozadina dijaloga ostaje i kad se sadržaj pomakne (pomiče se unutarnji dio, ne Block)', en: 'Report bug: the dialog keeps its glass background when the content is scrolled (an inner area scrolls, not the Block)' } },
        ],
    },
    {
        version: '0.20.1',
        date: '2026-12-06',
        commits: [
            { hash: '37a6d31', date: '2026-12-06', message: 'feat: enhance TextArea component styling and improve max length counter positioning feat: update InputsNumber component to include error position prop fix: ensure non-negative time is passed to frame function in effects engine fix: prevent negative indexing for bird sprite in skyBirds effect fix: resolve occasional error in birds effect on startup in light mode' },
        ],
        changes: [
            { type: 'fix', text: { hr: 'Efekt ptica (siinamota, svijetli mod) više ponekad ne baca grešku odmah po pokretanju', en: 'The birds effect (siinamota, light mode) no longer sometimes throws an error right after it starts' } },
        ],
    },
    {
        version: '0.20.0',
        date: '2026-12-05',
        commits: [
            { hash: '404c752', date: '2026-12-05', message: 'feat: add root CSS variables and scrollbar styles for theming and transitions' },
            { hash: '2a42f4e', date: '2026-12-05', message: 'feat: update theme handling with view transitions and color mixing' },
            { hash: '3037f2b', date: '2026-12-05', message: 'refactor: enhance theme management and UI components' },
            { hash: '55cd84d', date: '2026-12-05', message: 'feat: add vueJSONPretty plugin for JSON visualization' },
            { hash: '4b6dfdb', date: '2026-12-05', message: 'feat: update rainy theme images and enhance version history entries with detailed descriptions and improvements' },
            { hash: '195d2f5', date: '2026-12-05', message: 'feat: add console command engine, HTML sanitizer, safe calculator, and fuzzy search utility' },
            { hash: '1b77619', date: '2026-12-05', message: 'fix: adjust pointer events and styles in QuickActions and ImageLightbox components' },
            { hash: 'd53afb2', date: '2026-12-05', message: 'Refactor code structure for improved readability and maintainability' },
            { hash: '180aa90', date: '2026-12-05', message: 'feat(i18n): add script to check translation consistency across locales' },
            { hash: 'd39519f', date: '2026-12-05', message: 'Refactor code structure for improved readability and maintainability' },
            { hash: 'cd1f0bf', date: '2026-12-05', message: 'feat: implement customizable font settings and scaling in UI' },
            { hash: 'f01a39c', date: '2026-12-05', message: 'feat: add matrix rain animation effect with responsive canvas' },
            { hash: '7ec2d86', date: '2026-12-05', message: 'Add sky SVG graphic to public images directory' },
            { hash: '8e88fa0', date: '2026-12-05', message: 'feat: settings follow the settings button, TBD → UI colour prefix, commits in version history' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Višejezičnost: sučelje na hrvatskom i engleskom; odabir se pamti, a prvi posjet prati jezik preglednika', en: 'Multiple languages: the interface in Croatian and English; the choice is remembered, and the first visit follows the browser\'s language' } },
            { type: 'new', text: { hr: 'Promjena jezika iz brzih akcija (gumb s oznakom trenutnog jezika), postavki ili pretraživanja', en: 'Change the language from the quick actions (a button showing the current language), the settings or the search' } },
            { type: 'new', text: { hr: 'Zaslon učitavanja s FooBar logom i nazivom, u boji odabrane teme i na odabranom jeziku', en: 'A loading screen with the FooBar logo and name, in the selected theme\'s colours and language' } },
            { type: 'new', text: { hr: 'Nova stranica dokumentacije: Jezici (i18n), s primjerom uživo, dodavanjem poruka i novih jezika', en: 'New documentation page: Languages (i18n), with a live example, adding messages and new languages' } },
            { type: 'new', text: { hr: 'ContainersCard: kartica s oznakom, ikonom, naslovom i tekstom na podlozi polja, stakla ili pune boje; sjena (normalna, jaka, pikselizirana), unutarnja sjena, zamućenje i zaobljenje po želji', en: 'ContainersCard: a card with an eyebrow, icon, title and text on a field, glass or solid surface; optional shadow (normal, strong, pixelated), inner shadow, blur and corner radius' } },
            { type: 'new', text: { hr: 'Promjena fonta iz pretraživanja (Font: …)', en: 'Change the font from the search (Font: …)' } },
            { type: 'new', text: { hr: 'Konzola: naredba font (popis, trenutni, promjena fonta i veličine teksta)', en: 'Console: the font command (list, current, change the font and the text size)' }, dev: true },
            { type: 'new', text: { hr: 'Nova stranica dokumentacije: Card', en: 'New documentation page: Card' } },
            { type: 'new', text: { hr: 'Stranica Teme: kartice tema s pregledom svijetlih i tamnih boja; klik na karticu mijenja temu', en: 'Themes page: theme cards previewing the light and dark colours; clicking a card switches the theme' } },
            { type: 'new', text: { hr: 'Konzola: naredba lang (popis, trenutni, promjena jezika)', en: 'Console: the lang command (list, current, change the language)' }, dev: true },
            { type: 'new', text: { hr: 'npm run i18n:check provjerava prijevode: nedostajuće i nekorištene ključeve te različite {parametre}', en: 'npm run i18n:check checks the translations: missing and unused keys and mismatched {placeholders}' }, dev: true },
            { type: 'new', text: { hr: 'Animirani efekti u pozadini: svaka ugrađena tema ima svoj efekt, drukčiji u svijetlom i tamnom modu (Matrix kiša, noćni vlak, glitch, žar, TV šum, manga, hiperprostor, stari film, kiša…), u bojama teme', en: 'Animated background effects: every built-in theme has its own effect, different in light and dark mode (Matrix rain, night train, glitch, embers, TV static, manga, hyperspace, old film, rain…), in the theme\'s colours' } },
            { type: 'new', text: { hr: 'Gumb u brzim akcijama i naredba u pretraživanju za uključivanje i isključivanje efekta, neovisno o slikama u pozadini', en: 'A quick action button and a search command to turn the effect on and off, independent of the background images' } },
            { type: 'new', text: { hr: 'Efekti poštuju smanjeno kretanje: umjesto animacije prikazuje se jedna mirna slika', en: 'Effects respect reduced motion: a single still frame instead of the animation' } },
            { type: 'improvement', text: { hr: 'Prekidač: pozadina se puni bojom zajedno s pomicanjem kružića, a neodređeno stanje ima crticu na sredini kružića', en: 'Switch: the background fills with colour as the knob moves, and the indeterminate state has a dash centred on the knob' } },
            { type: 'improvement', text: { hr: 'Postavke se otvaraju uz gumb za postavke i prate ga kad se pomakne, a mogu se zatvoriti gumbom ✕ u naslovu', en: 'The settings open next to the settings button and follow it when it moves, and can be closed with the ✕ button in the title' } },
            { type: 'improvement', text: { hr: 'Pregled verzija prikazuje broj commitova svake verzije (popis u tooltipu)', en: 'The version history shows how many commits each version has (listed in a tooltip)' } },
            { type: 'improvement', text: { hr: 'Navigacija dokumentacije: filter stranica, sekcije koje se otvaraju i zatvaraju (pamti se), ikone i broj stranica, a trenutna stranica je istaknuta i uvijek vidljiva', en: 'Docs navigation: a page filter, sections that open and close (remembered), icons and page counts, and the current page is highlighted and always in view' } },
            { type: 'improvement', text: { hr: 'Dokumentacija je preuređena: komponente su na jednom mjestu, a značajke aplikacije podijeljene u Teme i izgled te Aplikaciju', en: 'The docs are reorganised: the components are together, and the app features are split into Theming and App' } },
            { type: 'improvement', text: { hr: 'Tip ErrorPosition premješten je u utils/inputs/props.ts (uklonjen types/input.d.ts)', en: 'The ErrorPosition type moved to utils/inputs/props.ts (removed types/input.d.ts)' }, dev: true },
            { type: 'improvement', text: { hr: 'Prefiks boja teme preimenovan iz TBD u UI: CSS varijable --color-UI-*, Tailwind klase (bg-UI-primary-light…) te ui-slider i ui-color-picker', en: 'The theme colour prefix is renamed from TBD to UI: the --color-UI-* CSS variables, the Tailwind classes (bg-UI-primary-light…) and ui-slider and ui-color-picker' }, dev: true },
            { type: 'improvement', text: { hr: 'Matrix kiša crta se puno brže (znakovi se iscrtaju jednom), pauzira u skrivenoj kartici preglednika i ne radi dok je isključena', en: 'The Matrix rain draws much faster (the glyphs are drawn once), pauses in a hidden browser tab and does not run while turned off' } },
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
            { type: 'new', text: { hr: 'Animacija promjene svijetle / tamne teme: krug koji izraste iz prekidača (opruga, stiskanje pa širenje preko ekrana)', en: 'Light / dark theme change animation: a circle growing from the switch (spring, squeeze, then spreading across the screen)' } },
            { type: 'new', text: { hr: 'Luma wipe animacija pri promjeni teme, u bilo kojem od 8 smjerova (zadano nasumično)', en: 'Luma wipe animation on theme change, in any of 8 directions (random by default)' } },
            { type: 'new', text: { hr: 'Brže verzije animacija pri odabiru teme u postavkama i promjeni moda u vizualnom uređivaču', en: 'Faster animations when selecting a theme in the settings and changing the mode in the visual editor' } },
            { type: 'new', text: { hr: 'Animacija iz taba vizualnog uređivača prati oblik taba (zaobljeni pravokutnik umjesto kruga)', en: 'The animation from the visual editor\'s tab follows the tab\'s shape (rounded rectangle instead of a circle)' } },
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
        version: '0.19.0',
        date: '2026-12-02',
        commits: [
            { hash: 'a8d15b6', date: '2026-12-02', message: 'Add new PNG assets for game documentation' },
            { hash: '02af0f5', date: '2026-12-02', message: 'feat: add visual image editor theme management and tabs component' },
            { hash: '89b6a72', date: '2026-12-02', message: 'feat: enhance TextArea and InputWrapper components with messages styling and layout improvements' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Vizualni uređivač slika teme: pozornica, popis slika, svojstva, boje teme, zumiranje, poništi / ponovi', en: 'Visual editor for theme images: stage, image list, properties, theme colours, zoom, undo / redo' } },
            { type: 'new', text: { hr: 'Tabs komponenta: varijante, boja po tabu, slotovi prije / poslije, povlačenje tabova i premještanje između grupa', en: 'Tabs component: variants, colour per tab, before / after slots, dragging tabs and moving them between groups' } },
            { type: 'new', text: { hr: 'ImageLightbox i zumiranje slika (useImageZoom)', en: 'ImageLightbox and image zoom (useImageZoom)' } },
            { type: 'new', text: { hr: 'Nova početna stranica s pregledom kategorija komponenti', en: 'A new home page with an overview of the component categories' } },
            { type: 'improvement', text: { hr: 'Gumbi izdvojeni u zasebnu mapu: Button, CollapseButton, ToggleButton', en: 'Buttons moved to their own folder: Button, CollapseButton, ToggleButton' } },
            { type: 'improvement', text: { hr: 'TextArea: brojač znakova i poruke se više ne preklapaju', en: 'TextArea: the character counter and messages no longer overlap' } },
            { type: 'improvement', text: { hr: 'Dokumentacija: sadržaj stranice (On this page), sekcije članka i tablice metoda', en: 'Docs: page contents (On this page), article sections and method tables' } },
        ],
    },
    {
        version: '0.18.0',
        date: '2026-12-01',
        commits: [
            { hash: '7ec7e3a', date: '2026-12-01', message: 'feat: add utility functions for parsing and manipulating CSS styles' },
            { hash: '2395212', date: '2026-12-01', message: 'feat: add InputsHelpersHint and InputsHelpersMessages components with documentation' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Pomoćne komponente Hint i Messages za poruke ispod polja', en: 'Hint and Messages helper components for messages below fields' } },
            { type: 'new', text: { hr: 'Pregled boja teme (ThemeColorPreview) u postavkama', en: 'Theme colour preview (ThemeColorPreview) in the settings' } },
            { type: 'new', text: { hr: 'Stranice smjernica: UI smjernice i smjernice za kôd', en: 'Guideline pages: UI guidelines and code guidelines' } },
            { type: 'new', text: { hr: 'Pomoćne funkcije za čitanje i uređivanje CSS stilova (utils/styles/cssStyle.ts)', en: 'Helpers for reading and editing CSS styles (utils/styles/cssStyle.ts)' } },
        ],
    },
    {
        version: '0.17.0',
        date: '2026-11-30',
        commits: [
            { hash: 'b85dadd', date: '2026-11-30', message: 'feat: update input components to make \'required\' prop optional' },
            { hash: 'a7f6834', date: '2026-11-30', message: 'feat: add reusable input components with error handling and documentation' },
            { hash: 'fe475dd', date: '2026-11-30', message: 'feat: enhance component documentation and fix minor issues' },
            { hash: '9593d00', date: '2026-11-30', message: 'Refactor code structure for improved readability and maintainability' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Block kontejner (sklopivi blok sa staklenom pozadinom)', en: 'Block container (a collapsible block with a glass background)' } },
            { type: 'new', text: { hr: 'Skripta za generiranje dokumentacije (scripts/docs_generator.py)', en: 'Script for generating documentation (scripts/docs_generator.py)' } },
            { type: 'improvement', text: { hr: 'Svojstvo required na poljima je opcionalno', en: 'The required prop on fields is optional' } },
            { type: 'improvement', text: { hr: 'Komponente reorganizirane u mape containers i inputs/helpers', en: 'Components reorganised into the containers and inputs/helpers folders' } },
            { type: 'improvement', text: { hr: 'Dotjerana dokumentacija svih komponenti i ispravljene sitne greške', en: 'Polished documentation of every component and fixed small bugs' } },
        ],
    },
    {
        version: '0.16.0',
        date: '2026-11-28',
        commits: [
            { hash: 'ebb4ba5', date: '2026-11-28', message: 'feat: add error message handling props to input components and update related documentation' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Svojstva za poruke o greškama na svim poljima (položaj, apsolutni prikaz, stil)', en: 'Error message props on every field (position, absolute display, style)' } },
        ],
    },
    {
        version: '0.15.0',
        date: '2026-11-21',
        commits: [
            { hash: '91dcb47', date: '2026-11-21', message: 'chore: update package.json to add @vee-validate/yup and override minimatch dependency' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Validacija polja s VeeValidate i Yup', en: 'Field validation with VeeValidate and Yup' } },
        ],
    },
    {
        version: '0.14.0',
        date: '2026-10-30',
        commits: [
            { hash: 'c84c437', date: '2026-10-30', message: 'Update' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Tekstualne komponente Mark i Line s dokumentacijom', en: 'Mark and Line text components with documentation' } },
            { type: 'new', text: { hr: 'Dokumentacija za BGEffect i ResizableDiv', en: 'Documentation for BGEffect and ResizableDiv' } },
            { type: 'improvement', text: { hr: 'Dokumentacija podijeljena na shell (zaglavlje, bočna traka, podnožje) i komponente (paneli, tablice)', en: 'Docs split into the shell (header, sidebar, footer) and components (panels, tables)' } },
            { type: 'improvement', text: { hr: 'Poboljšan Dropdown', en: 'Improved Dropdown' } },
        ],
    },
    {
        version: '0.13.0',
        date: '2026-08-29',
        commits: [
            { hash: '7303100', date: '2026-08-29', message: 'Merge' },
            { hash: 'f4ec287', date: '2026-08-29', message: 'Completed current components' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Dokumentacija za Toggle, Collapse i pregled slika', en: 'Documentation for Toggle, Collapse and the image preview' } },
        ],
    },
    {
        version: '0.12.0',
        date: '2026-08-24',
        commits: [
            { hash: 'c0f2715', date: '2026-08-24', message: 'feat: refactor color and image editor components to remove hover state props and improve code clarity' },
        ],
        changes: [
            { type: 'improvement', text: { hr: 'Uređivači boja i slika pojednostavljeni (bez hover stanja)', en: 'Colour and image editors simplified (no hover state)' } },
        ],
    },
    {
        version: '0.11.0',
        date: '2026-08-22',
        commits: [
            { hash: '57b505a', date: '2026-08-22', message: 'feat: update color picker component and enhance dropdown functionality' },
        ],
        changes: [
            { type: 'improvement', text: { hr: 'Ažuriran color picker i poboljšan Dropdown', en: 'Updated colour picker and improved Dropdown' } },
        ],
    },
    {
        version: '0.10.0',
        date: '2026-08-21',
        commits: [
            { hash: 'd33d766', date: '2026-08-21', message: 'feat: Enhance documentation and components for input elements' },
            { hash: 'ac33436', date: '2026-08-21', message: 'feat: add watch property to number input component' },
        ],
        changes: [
            { type: 'improvement', text: { hr: 'Dokumentacija polja: tablica slotova i stranice za Label, ErrorMessage i InputWrapper; polje za broj prati promjene vrijednosti (watch)', en: 'Field docs: a slots table and pages for Label, ErrorMessage and InputWrapper; the number field follows value changes (watch)' } },
        ],
    },
    {
        version: '0.9.0',
        date: '2026-08-20',
        commits: [
            { hash: 'cf6284d', date: '2026-08-20', message: 'feat: Enhance InputsNumber component with validation and improved props documentation' },
        ],
        changes: [
            { type: 'improvement', text: { hr: 'Number polje: validacija, praćenje vrijednosti i dokumentirana svojstva', en: 'Number field: validation, value tracking and documented props' } },
        ],
    },
    {
        version: '0.8.0',
        date: '2026-08-19',
        commits: [
            { hash: '3a8984b', date: '2026-08-19', message: 'feat: add new input components including number, text, textarea, and wrapper with validation support' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Isticanje kôda u primjerima (Atom One svijetla i tamna tema)', en: 'Code highlighting in examples (Atom One light and dark theme)' } },
        ],
    },
    {
        version: '0.7.0',
        date: '2026-08-17',
        commits: [
            { hash: '3e1c93e', date: '2026-08-17', message: 'feat: add new input components and theme configuration' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Logo komponenta i logotipi za svijetlu i tamnu temu', en: 'Logo component and logos for the light and dark theme' } },
            { type: 'new', text: { hr: 'Nove ugrađene teme: foobar (zadana) i siinamota', en: 'New built-in themes: foobar (the default) and siinamota' } },
        ],
    },
    {
        version: '0.6.0',
        date: '2026-08-12',
        commits: [
            { hash: 'b5763ed', date: '2026-08-12', message: 'feat: add new input components and documentation' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Stranica dokumentacije komponenti: zaglavlje, bočna navigacija, primjeri kôda, tablice svojstava i metoda', en: 'Component documentation page: header, side navigation, code examples, props and methods tables' } },
        ],
    },
    {
        version: '0.5.0',
        date: '2026-06-24',
        commits: [
            { hash: '0d6b29e', date: '2026-06-24', message: 'text-input' },
        ],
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
        date: '2026-01-31',
        commits: [
            { hash: '39edd14', date: '2026-01-31', message: '- added popups & tooltips - added new inputs: checkbox, text area - improved existing inputs: dropdown, button - improved settings - better color names' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Popup obavijesti i tooltipovi (usePopups, useTooltip)', en: 'Popup notifications and tooltips (usePopups, useTooltip)' } },
            { type: 'new', text: { hr: 'Nova polja: CheckBox i TextArea', en: 'New fields: CheckBox and TextArea' } },
            { type: 'new', text: { hr: 'BGEffect (staklena pozadina) i Line komponenta', en: 'BGEffect (glass background) and the Line component' } },
            { type: 'new', text: { hr: 'Pregled slika (ImagePreview)', en: 'Image preview (ImagePreview)' } },
            { type: 'improvement', text: { hr: 'Postavke podijeljene na odabir teme, akcije, uređivač boja, uređivač slika i UI postavke', en: 'Settings split into theme selection, actions, colour editor, image editor and UI settings' } },
            { type: 'improvement', text: { hr: 'Poboljšani Dropdown i Button', en: 'Improved Dropdown and Button' } },
            { type: 'new', text: { hr: 'Uvoz i izvoz tema kao JSON datoteka (provjera formata i naziva)', en: 'Theme import and export as JSON files (format and name checks)' } },
            { type: 'new', text: { hr: 'Ugrađene teme s pozadinskim slikama: B&W, gyari, inabakumori, iyowa, Matrix (s Matrix kišom), r-906, Rainy, Star Wars, tak, Yukopi i ZTMY', en: 'Built-in themes with background images: B&W, gyari, inabakumori, iyowa, Matrix (with Matrix rain), r-906, Rainy, Star Wars, tak, Yukopi and ZTMY' } },
            { type: 'improvement', text: { hr: 'Jasniji nazivi boja teme', en: 'Clearer theme colour names' } },
        ],
    },
    {
        version: '0.3.0',
        date: '2025-12-19',
        commits: [
            { hash: '9dfaf7d', date: '2025-12-19', message: 'feat: Implement Theme Maker GUI for SCSS Color Extraction and Editing' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Theme Maker: Python alat za izdvajanje i uređivanje boja iz SCSS datoteka', en: 'Theme Maker: a Python tool for extracting and editing colours from SCSS files' } },
            { type: 'improvement', text: { hr: 'Ažurirane brze akcije i postavke teme', en: 'Updated quick actions and theme settings' } },
        ],
    },
    {
        version: '0.2.0',
        date: '2025-11-23',
        commits: [
            { hash: '3114bdb', date: '2025-11-23', message: 'feat: add color picker plugin and theme management store' },
        ],
        changes: [
            { type: 'new', text: { hr: 'Store za teme sa svijetlom i tamnom varijantom', en: 'Theme store with light and dark variants' } },
            { type: 'new', text: { hr: 'Color picker dodatak', en: 'Colour picker plugin' } },
            { type: 'new', text: { hr: 'Prve komponente: Button, CollapseButton, Color, Dropdown, ErrorMessage, Label, Text, Toggle', en: 'First components: Button, CollapseButton, Color, Dropdown, ErrorMessage, Label, Text, Toggle' } },
            { type: 'new', text: { hr: 'Brze akcije (gornji desni kut) i postavke teme', en: 'Quick actions (top right corner) and theme settings' } },
        ],
    },
    {
        version: '0.1.0',
        date: '2025-11-07',
        commits: [
            { hash: 'b69a684', date: '2025-11-07', message: 'Initial commit' },
            { hash: 'bfe6ff2', date: '2025-11-07', message: 'feat: initialize foobar-template with Nuxt 4 and TypeScript support' },
            { hash: '8a09f6d', date: '2025-11-07', message: 'Merge pull request #2 from FooBar-Devs/jcrljenko-setup-nuxt' },
            { hash: '4728d9f', date: '2025-11-07', message: 'chore: add Tailwind CSS as a dev dependency and configure VSCode settings' },
            { hash: 'cf760ce', date: '2025-11-07', message: 'Merge pull request #4 from FooBar-Devs/azuzic-adding-tailwind' },
            { hash: '3e536d7', date: '2025-11-07', message: 'feat: add Pinia and persisted state plugins to Nuxt configuration' },
            { hash: 'ca5ce73', date: '2025-11-07', message: 'Merge pull request #7 from FooBar-Devs/azuzic-adding-pinia' },
            { hash: '9e43427', date: '2025-11-07', message: 'feat: add index.vue page template' },
            { hash: '98966b3', date: '2025-11-07', message: 'feat: add placeholder files for components, composables, layouts, middleware, stores, types, and utils' },
            { hash: 'c141c33', date: '2025-11-07', message: 'Merge pull request #8 from FooBar-Devs/jcrljenko-organize-app-folder' },
        ],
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

// a 'YYYY-MM-DD' day (or a 'YYYY-MM' month) in the current language: '2026-12-09' ⇒ "9. prosinca 2026." /
// "December 9, 2026"; short: "9. pro 2026." / "Dec 9, 2026"
export function formatHistoryDate(date: string, short = false) {
    const [year, month, day] = date.split('-').map(Number);
    if (!year || !month) return date;
    const text = new Intl.DateTimeFormat(intlLocale(), day
        ? { day: 'numeric', month: short ? 'short' : 'long', year: 'numeric' }
        : { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day || 1));
    return day ? text : text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, '');
}

// the release day in the current language
export const releaseDate = (entry: VersionEntry) => formatHistoryDate(entry.date);

// a commit's day, short, in the current language
export const commitDate = (commit: VersionCommit) => formatHistoryDate(commit.date, true);
