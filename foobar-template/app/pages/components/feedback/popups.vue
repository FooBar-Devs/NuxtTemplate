<script setup lang="ts">
    // #region DEMO STATE

        const types = ['success', 'error', 'warning', 'info'] as const;
        const typeColor = { success: 'confirm', error: 'error', warning: 'warning', info: 'primary' } as const;
        // playground: each type as an icon-only tab with the popup's icon, in its colour (the name is the tooltip and accessible name)
        const typeIcon = { success: 'tabler:circle-check', error: 'tabler:alert-circle', warning: 'tabler:alert-triangle', info: 'tabler:info-circle' } as const;
        const typeTabs = types.map((value) => ({ value, label: '', icon: typeIcon[value], tip: value, color: typeColor[value] }));
        const typeExample: Record<T_PopupTypes, string> = {
            success: 'Tema [Ocean] je spremljena!',
            error: 'Greška pri učitavanju teme!',
            warning: 'Tema s nazivom [Ocean] već postoji!',
            info: 'Nova verzija [0.12.0] je dostupna.',
        };

        // locking a store
        const busy = ref(false);
        function saveSlowly() {
            busy.value = true;
            pushPopup({ type: 'success', message: 'Spremljeno, gumb se otključava za [1,5 s].' }, { unlock: busy, unlockDelay: 1500 });
        }

        // managing popups
        const stickyId = ref<number | null>(null);

        // action button: delete the last item, Undo puts it back
        const undoItems = ref(['Alfa', 'Beta', 'Gama']);
        const removeUndoItem = () => {
            const removed = undoItems.value.pop();
            if (!removed) return;
            pushPopup({ type: 'info', message: `Obrisano [${removed}]` }, {
                action: { label: 'Poništi', run: () => undoItems.value.push(removed) },
            });
        };
        function pushSticky() {
            stickyId.value = pushPopup({ type: 'info', message: 'Ova obavijest ostaje dok je ne zatvorite.' }, { duration: 0 });
        }
        function dismissSticky() {
            if (stickyId.value !== null) dismissPopup(stickyId.value);
            stickyId.value = null;
        }
        const recentHistory = computed(() => popupHistory.slice(0, 4));

        // playground
        const playType = ref<T_PopupTypes>('success');
        const playMessage = ref('Tema [Ocean] je spremljena!');
        const playDuration = ref(-1);
        const playPush = () => pushPopup({ type: playType.value, message: playMessage.value },
            playDuration.value >= 0 ? { duration: playDuration.value } : {});

    // #endregion

    // #region API TABLES

        const documentedFunctions = [
            { method: 'pushPopup', description: 'Shows a popup and returns its id. The oldest popup is dismissed past MAX_VISIBLE_POPUPS (5).', parameters: [
                { name: 'popup', type: 'T_Message', description: '{ type, message }: usually getMessage(...) from app/utils/messages.', required: true, default: '' },
                { name: 'options', type: 'PushPopupOptions', description: 'duration, action, unlock, unlockDelay, log (see Options).', required: false, default: '{}' },
            ], returns: 'number' },
            { method: 'dismissPopup', description: 'Closes one popup (its timer is cancelled).', parameters: [
                { name: 'id', type: 'number', description: 'Id returned by pushPopup.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'clearPopups', description: 'Closes every visible popup.', parameters: [], returns: 'void' },
            { method: 'pausePopups', description: 'Pauses every auto-dismiss timer (AppPopups calls it on hover / focus).', parameters: [], returns: 'void' },
            { method: 'resumePopups', description: 'Resumes the timers with the time they had left.', parameters: [], returns: 'void' },
            { method: 'getMessage', description: 'Resolves a message constant; dynamic messages are functions called with the arguments.', parameters: [
                { name: 'messageType', type: 'T_Message | T_DynamicMessage', description: 'Constant from app/utils/messages.', required: true, default: '' },
                { name: '...args', type: 'any[]', description: 'Arguments of a dynamic message.', required: false, default: '' },
            ], returns: 'T_Message' },
            { method: 'parsePopupMessage', description: 'Splits a message into plain and [highlighted] parts (what AppPopupsItem renders).', parameters: [
                { name: 'message', type: 'string', description: 'Message with [highlights].', required: true, default: '' },
            ], returns: 'PopupPart[]' },
            { method: 'popupDuration', description: 'Default time on screen: ~50 ms per character, 3-10 s; errors 1.5× longer.', parameters: [
                { name: 'message', type: 'string', description: 'Message text.', required: true, default: '' },
                { name: 'type', type: 'T_PopupTypes', description: 'Popup type.', required: true, default: '' },
            ], returns: 'number' },
        ];

        const documentedOptions = [
            { property: 'duration', description: 'Time on screen in ms. 0 keeps the popup until it is dismissed.', type: 'number', default: 'popupDuration(message, type)', required: false },
            { property: 'action', description: 'A button next to the message, e.g. Undo: { label, run }. Clicking it runs run() and closes the popup. Not shown in the debugger\'s history.', type: 'PopupAction', default: 'undefined', required: false },
            { property: 'unlock', description: 'Set to false after unlockDelay: a Ref<boolean> or an object with updating (e.g. a store lock).', type: 'Ref<boolean> | { updating: boolean }', default: 'undefined', required: false },
            { property: 'unlockDelay', description: 'Delay before unlocking, in ms.', type: 'number', default: '0', required: false },
            { property: 'log', description: 'Also logs with console.error(location, message) when location is set.', type: 'T_ErrorDetails', default: 'undefined', required: false },
        ];

        const documentedState = [
            { property: 'popups', description: 'Visible popups, oldest first (reactive, read-only by convention: use the functions).', type: 'PopupItem[]', default: '[]', required: false },
            { property: 'popupHistory', description: 'The last 50 popups, newest first (shown in the debugger).', type: 'PopupItem[]', default: '[]', required: false },
            { property: 'MAX_VISIBLE_POPUPS', description: 'How many popups are shown at once.', type: 'number', default: '5', required: false },
        ];

        const documentedProps = [
            { property: 'popup', description: 'A PopupItem, or just { type, message } (the message is parsed for [highlights]).', type: 'PopupItem | T_Message', default: '', required: true },
            { property: 'dismissible', description: 'Shows the x button (emits dismiss) and the time-left bar.', type: 'boolean', default: false, required: false },
        ];

        const documentedEvents = [
            { method: 'dismiss', description: 'The x button of a dismissible popup was clicked.', parameters: [], returns: 'void' },
        ];

    // #endregion

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'messages', title: 'Message Constants' },
        { id: 'highlights', title: 'Highlights' },
        { id: 'duration', title: 'Duration' },
        { id: 'action', title: 'Action Button' },
        { id: 'unlock', title: 'Locking a Store' },
        { id: 'managing', title: 'Managing Popups' },
        { id: 'accessibility', title: 'Accessibility' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'functions', title: 'Functions' },
        { id: 'options', title: 'Options' },
        { id: 'state', title: 'State' },
        { id: 'component', title: 'AppPopupsItem' },
    ];

    const code = {
        basic: `pushPopup({ type: 'success', message: 'Tema [Ocean] je spremljena!' });
pushPopup({ type: 'error',   message: 'Greška pri učitavanju teme!' });
pushPopup({ type: 'warning', message: 'Tema s nazivom [Ocean] već postoji!' });
pushPopup({ type: 'info',    message: 'Nova verzija [0.12.0] je dostupna.' });`,
        messages: `// app/utils/messages/theme_msgs.ts
export const THEME_MSGS = {
    THEME__ERROR: { type: popupType.error, message: \`Greška pri učitavanju teme!\` },
    // dynamic message: a function of its arguments
    THEME_SAVED__SUCCESS: (name: string) => ({ type: popupType.success, message: \`Tema [\${name}] je spremljena!\` }),
} satisfies Record<string, T_MessageType>;

// anywhere (pushPopup and getMessage are auto-imported)
pushPopup(getMessage(THEME_MSGS.THEME_SAVED__SUCCESS, theme.name));`,
        highlights: `pushPopup({ type: 'success', message: 'Tema [Ocean] je spremljena!' });
// user data is shown as text, never parsed as HTML
pushPopup({ type: 'warning', message: \`Nepoznata tema [\${file.name}]\` });`,
        duration: `pushPopup(msg);                       // ~50 ms per character, 3-10 s (errors 1.5× longer)
pushPopup(msg, { duration: 2000 });   // 2 s
pushPopup(msg, { duration: 0 });      // until dismissed`,
        action: `const removed = items.value.splice(index, 1)[0];
pushPopup({ type: 'info', message: \`Obrisano [\${removed.name}]\` }, {
    action: { label: 'Poništi', run: () => items.value.splice(index, 0, removed) },  // the popup closes after run
});`,
        unlock: `const updating = ref(false);

async function importTheme() {
    updating.value = true;                       // buttons (ButtonsButton) are disabled while updating
    try { /* ... */ }
    catch (error) {
        pushPopup(getMessage(THEME_MSGS.THEME__ERROR), {
            unlock: updating, unlockDelay: 1000,     // re-enable after 1 s
            log: { location: 'themeStore - importTheme()', message: String(error) },
        });
    }
}`,
        managing: `const id = pushPopup({ type: 'info', message: 'Učitavanje…' }, { duration: 0 });
// ... later
dismissPopup(id);
pushPopup({ type: 'success', message: 'Učitano!' });

clearPopups();          // close all
popupHistory[0];        // the newest popup (also the closed ones)`,
    };
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="Popups">
            <template #header>
                <b>Popups</b> are short messages after an action ("saved", "failed"), shown in the bottom-left corner and
                closing by themselves. Push them from anywhere with <b>pushPopup</b> (usePopups, auto-imported);
                <b>AppPopups</b> in app.vue renders them. They pause while you hover or focus them, can be closed one by
                one or all at once, and are announced to screen readers.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Give a <b>type</b> (success, error, warning or info: colour and icon) and a Croatian <b>message</b>.
                    Up to five popups are shown, newest at the bottom; the oldest is closed when more arrive.
                </template>
                <DocsCodeExample eyebrow="Example" title="Popup types" description="Click to push each type." language="typescript">{{ code.basic }}</DocsCodeExample>
                <div class="flex flex-wrap gap-2">
                    <ButtonsButton v-for="type in types" :key="type" slim outline :color="typeColor[type]"
                        @click="pushPopup({ type, message: typeExample[type] })">
                        {{ type }}
                    </ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="messages" title="Message Constants">
                <template #description>
                    App messages live in <b>app/utils/messages</b> as constants, so the same situation always shows the same
                    text. Messages that need values are functions; <b>getMessage</b> resolves both kinds.
                </template>
                <DocsCodeExample eyebrow="Pattern" title="getMessage" description="A constant per message, grouped by feature." language="typescript">{{ code.messages }}</DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="highlights" title="Highlights">
                <template #description>
                    Text in <b>[brackets]</b> is highlighted in the popup's colour (names, versions, counts). Messages are
                    rendered as text, never as HTML, so names from files or user input can not inject markup.
                </template>
                <DocsCodeExample eyebrow="Example" title="Highlighted values" description="The second button pushes a message containing HTML." language="typescript">{{ code.highlights }}</DocsCodeExample>
                <div class="flex flex-wrap gap-2">
                    <ButtonsButton slim outline color="confirm" @click="pushPopup({ type: 'success', message: 'Tema [Ocean] je spremljena!' })">
                        Highlight
                    </ButtonsButton>
                    <ButtonsButton slim outline color="warning"
                        @click="pushPopup({ type: 'warning', message: 'Nepoznata tema [<img src=x onerror=alert(1)>]' })">
                        HTML stays text
                    </ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="duration" title="Duration">
                <template #description>
                    By default a popup stays about 50 ms per character, between 3 and 10 seconds; errors stay 1.5× longer.
                    The thin bar at the bottom shows the time left. Hovering or focusing the popups pauses every timer.
                    <b>duration</b> overrides it; <b>0</b> keeps the popup until it is closed.
                </template>
                <DocsCodeExample eyebrow="Example" title="duration" description="Default, short and persistent popups." language="typescript">{{ code.duration }}</DocsCodeExample>
                <div class="flex flex-wrap gap-2">
                    <ButtonsButton slim outline color="neutral" @click="pushPopup({ type: 'info', message: 'Zadano trajanje.' })">Default</ButtonsButton>
                    <ButtonsButton slim outline color="neutral"
                        @click="pushPopup({ type: 'info', message: 'Duža poruka ostaje dulje na zaslonu, otprilike pedeset milisekundi po znaku, najviše deset sekundi.' })">
                        Long message
                    </ButtonsButton>
                    <ButtonsButton slim outline color="neutral" @click="pushPopup({ type: 'info', message: 'Samo [2 s].' }, { duration: 2000 })">2 s</ButtonsButton>
                    <ButtonsButton slim outline color="neutral" @click="pushPopup({ type: 'info', message: 'Ostaje dok je ne zatvorite.' }, { duration: 0 })">Persistent</ButtonsButton>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="action" title="Action Button">
                <template #description>
                    <b>action</b> adds one button next to the message, for a quick follow-up such as <b>Undo</b>. Clicking
                    it runs the action and closes the popup. Keep the label to one short verb.
                </template>
                <DocsCodeExample eyebrow="Example" title="action" description="Delete with an Undo button." language="typescript">{{ code.action }}</DocsCodeExample>
                <div class="flex flex-wrap items-center gap-2">
                    <ButtonsButton slim outline color="error" :disabled="!undoItems.length" @click="removeUndoItem">Delete [{{ undoItems.at(-1) ?? '-' }}]</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">items: {{ undoItems.join(', ') || '-' }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="unlock" title="Locking a Store">
                <template #description>
                    Long-running store actions set an <b>updating</b> flag (ButtonsButton is disabled while the theme store
                    updates). <b>unlock</b> resets such a flag after <b>unlockDelay</b>, and <b>log</b> writes the error to
                    the console, so one call reports, logs and re-enables.
                </template>
                <DocsCodeExample eyebrow="Example" title="unlock & log" description="The pattern used by themeStore.importTheme()." language="typescript">{{ code.unlock }}</DocsCodeExample>
                <div class="flex items-center gap-3">
                    <ButtonsButton slim :disabled="busy" @click="saveSlowly">{{ busy ? 'Zaključano…' : 'Spremi' }}</ButtonsButton>
                    <span class="text-xs font-mono opacity-60">busy: {{ busy }}</span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="managing" title="Managing Popups">
                <template #description>
                    <b>pushPopup</b> returns an id: close that popup with <b>dismissPopup</b> (e.g. replace "loading" with
                    "done"). <b>clearPopups</b> closes all; users get a "Zatvori sve" button when more than one is open.
                    <b>popupHistory</b> keeps the last 50, also the closed ones.
                </template>
                <DocsCodeExample eyebrow="Example" title="dismissPopup, clearPopups, popupHistory" description="Push a persistent popup, then close it by id." language="typescript">{{ code.managing }}</DocsCodeExample>
                <div class="flex flex-wrap gap-2">
                    <ButtonsButton slim outline @click="pushSticky">Push persistent</ButtonsButton>
                    <ButtonsButton slim outline color="neutral" :disabled="stickyId === null" @click="dismissSticky">Dismiss it</ButtonsButton>
                    <ButtonsButton slim outline color="error" :disabled="!popups.length" @click="clearPopups">Clear all ({{ popups.length }})</ButtonsButton>
                </div>
                <DocsPanel icon="tabler:history" eyebrow="popupHistory" title="Latest popups" body-class="flex flex-col items-start gap-2 p-4">
                    <AppPopupsItem v-for="item in recentHistory" :key="item.id" :popup="item"/>
                    <p v-if="!recentHistory.length" class="text-xs opacity-60">Nothing yet: push a popup above.</p>
                </DocsPanel>
            </DocsArticleSection>

            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What AppPopups does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The list is a polite live region: new popups are read out when the screen reader is idle; errors use <b>role="alert"</b> and interrupt.</li>
                    <li>Every popup has a focusable close button (<b>Zatvori obavijest</b>); focus or hover pauses all timers (WCAG 2.2.1, timing adjustable).</li>
                    <li>Messages are plain text; the colour is backed by an icon per type, so the type does not rely on colour alone.</li>
                    <li>With reduced motion, popups only fade.</li>
                    <li>Don't put the only copy of important information in a popup: it disappears. Use persistent UI (or <b>duration: 0</b>) instead.</li>
                </ul>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Compose a popup and push it.</template>
                <div class="grid grid-cols-1 @3xl/article:grid-cols-2 gap-4">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsTextArea v-model="playMessage" slim name="popupMessage" label="Message" :height="64" :maxlength="200" class="col-span-2"/>
                            <InputsHelpersInputWrapper slim label="Type">
                                <template #input><ButtonsTabs v-model="playType" :tabs="typeTabs" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsNumber v-model="playDuration" slim name="popupDuration" label="Duration (ms)" :min="-1" :max="60000" :increment="500"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="flex-center flex-col gap-3 grow">
                        <AppPopupsItem :popup="{ type: playType, message: playMessage || ' ' }"/>
                        <ButtonsButton slim @click="playPush">Push popup</ButtonsButton>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="functions" title="Functions">
                <template #description>Exported by usePopups (and utils/messages for getMessage); all are auto-imported.</template>
                <DocsMethodsTable :rows="documentedFunctions" title="Functions"/>
            </DocsArticleSection>

            <DocsArticleSection id="options" title="Options">
                <template #description>Second argument of pushPopup (PushPopupOptions); all optional.</template>
                <DocsPropsTable :rows="documentedOptions" title="Options"/>
            </DocsArticleSection>

            <DocsArticleSection id="state" title="State">
                <template #description>Reactive exports for reading popups (change them through the functions).</template>
                <DocsPropsTable :rows="documentedState" title="State"/>
            </DocsArticleSection>

            <DocsArticleSection id="component" title="AppPopupsItem">
                <template #description>
                    The single popup, also usable on its own (e.g. the history above or the debugger). AppPopups adds
                    <b>dismissible</b> for the live ones.
                </template>
                <DocsPropsTable :rows="documentedProps"/>
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
