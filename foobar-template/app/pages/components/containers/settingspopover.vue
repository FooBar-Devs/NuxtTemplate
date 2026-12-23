<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    // #region DEMO

        const DEFAULTS = { size: 14, grid: true, snap: false };

        const open = ref(false);
        const button = ref<ComponentPublicInstance | null>(null);
        const settings = ref({ ...DEFAULTS });
        const resets = ref(0);

        // the button's element, where the popover opens
        const anchor = computed(() => (button.value?.$el as HTMLElement | undefined) ?? null);
        // reset is enabled once something differs from the defaults
        const changed = computed(() => STRINGIFY(settings.value) !== STRINGIFY(DEFAULTS));

        // Brings the defaults back
        const reset = () => {
            settings.value = { ...DEFAULTS };
            resets.value++;
        };

    // #endregion

    // #region CODE

        const basicExample =
`<script setup>
    const open = ref(false);
    const button = ref(null);
    const anchor = computed(() => button.value?.$el ?? null);
<\/script>

<template>
    <ButtonsButton ref="button" icon slim outline aria-label="Settings" v-tip="'Settings'"
        aria-haspopup="dialog" :aria-expanded="open" @click="open = !open">
        <Icon name="tabler:settings"/>
    </ButtonsButton>

    <ContainersSettingsPopover v-model:open="open" :anchor="anchor" title="Canvas settings" :changed="changed" @reset="reset">
        <!-- sections: your own markup, divided by a top border -->
        <div class="flex flex-col gap-2 px-4 py-3 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
            <InputsNumber v-model="settings.size" name="size" label="Size" slim/>
        </div>
    </ContainersSettingsPopover>
</template>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model:open', description: 'Visibility. Escape, a click outside and the close button close it; from the keyboard the focus goes back to the button.', type: 'boolean', default: false, required: false },
            { property: 'anchor', description: 'The button it opens under (above when there is more room there), kept inside the window.', type: 'HTMLElement | null', default: 'null', required: false },
            { property: 'title', description: 'The title in its header, also its accessible name.', type: 'string', default: '', required: true },
            { property: 'changed', description: 'The user changed something: the reset button is enabled.', type: 'boolean', default: false, required: false },
        ];

        const documentedEvents = [
            { method: 'reset', description: 'The reset button was clicked: bring your defaults back.', parameters: [], returns: 'void' },
        ];

        const documentedSlots = [
            { name: 'default', description: 'The settings, under the header. Divide them into sections with your own markup. The fields get their own form context, so they never join a form the button sits in.' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'props', title: 'Props' },
        ];

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ContainersSettingsPopover">
            <template #header>
                <b>ContainersSettingsPopover</b> is a small glass panel with settings under its button: a title, reset and
                close in the header and your settings below. It stays open while settings change. The settings of
                <NuxtLink to="/components/inputs/monacoeditor" class="underline">the code editor</NuxtLink> and of
                <NuxtLink to="/components/inputs/markdown" class="underline">Markdown texts</NuxtLink> use it.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Toggle <b>v-model:open</b> from a button and pass that button's element as <b>anchor</b>. Put the
                    settings in the slot; <b>changed</b> and <b>@reset</b> drive the reset button.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Click the gear, change something, then reset.">
                    {{ basicExample }}
                </DocsCodeExample>

                <div class="flex items-center gap-3">
                    <ButtonsButton ref="button" icon slim outline aria-label="Canvas settings" v-tip="'Canvas settings'"
                        aria-haspopup="dialog" :aria-expanded="open" @click="open = !open">
                        <Icon name="tabler:settings" class="text-base" aria-hidden="true"/>
                    </ButtonsButton>
                    <span class="text-xs font-mono opacity-60">{{ settings }} · resets: {{ resets }}</span>
                </div>

                <ContainersSettingsPopover v-model:open="open" :anchor="anchor" title="Canvas settings" :changed="changed" @reset="reset">
                    <div class="flex flex-col gap-2 px-4 py-3 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                        <InputsNumber v-model="settings.size" name="settingsPopoverSize" label="Size" side-arrows :min="8" :max="40" slim/>
                    </div>
                    <div class="flex flex-col gap-2 px-4 py-3 border-t border-UI-bg-dark/10 dark:border-UI-bg-light/10">
                        <InputsCheckBox v-model="settings.grid" name="settingsPopoverGrid" label="Show grid" slim/>
                        <InputsCheckBox v-model="settings.snap" name="settingsPopoverSnap" label="Snap to grid" slim/>
                    </div>
                </ContainersSettingsPopover>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsMethodsTable :rows="documentedEvents" title="Events"/>
            </DocsArticleSection>

            <!-- SLOTS -->
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
