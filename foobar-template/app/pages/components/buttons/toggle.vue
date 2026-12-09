<script setup lang="ts">
    const toggled = ref(false);
    const toggledBasic = ref(false);
    const altAnimation = ref(false);
    const slim = ref(false);
    const disabled = ref(false);
    const manualUpdate = ref(false);
    const toggleCount = ref(0);

    const documentedProps = [
        { property: 'v-model / modelValue', description: 'Current on/off state.', type: 'boolean', default: false, required: false },
        { property: 'manualUpdate', description: 'Clicking only emits toggle and does not update v-model; the parent changes the value itself (e.g. after an action).', type: 'boolean', default: false, required: false },
        { property: 'onIcon', description: 'Iconify icon shown while the toggle is on.', type: 'string', default: 'tabler:moon', required: false },
        { property: 'offIcon', description: 'Iconify icon shown while the toggle is off.', type: 'string', default: 'tabler:sun', required: false },
        { property: 'stateless', description: 'Makes it an action button instead of an on / off switch: no aria-pressed and v-model is never updated; listen to toggle (e.g. "next theme").', type: 'boolean', default: false, required: false },
        { property: 'altAnimation', description: 'Cross-fades the icons instead of sliding them.', type: 'boolean', default: false, required: false },
        { property: 'slim', description: 'Smaller size (24px instead of 32px).', type: 'boolean', default: false, required: false },
        { property: 'disabled', description: 'Disables the toggle.', type: 'boolean', default: false, required: false },
        { property: 'label', description: 'Accessible name (aria-label) of the icon-only button. The state is exposed through aria-pressed.', type: 'string', default: "''", required: false },
    ];

    const documentedEvents = [
        { method: 'toggle', description: 'Emitted on click with the new value, also when manualUpdate is set.', parameters: [{ name: 'value', type: 'boolean', description: 'The new state.', required: true, default: '' }, { name: 'event', type: 'MouseEvent', description: 'The click (e.g. event.currentTarget for the button\'s position).', required: true, default: '' }], returns: 'void' },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'manual-update', title: 'Manual Update' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'events', title: 'Events' },
        { id: 'props', title: 'Props' },
    ];

    const basicExample =
`<ButtonsToggleButton v-model="settingsOpen" label="Settings"
    on-icon="tabler:settings-off" off-icon="tabler:settings"/>`;

    const manualExample =
`<!-- the store switches the value itself (with its own side effects) -->
<ButtonsToggleButton v-model="themeStore.isDarkMode" manual-update label="Dark mode"
    @toggle="themeStore.toggleTheme()"/>`;
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ButtonsToggleButton">

            <template #header>
                <b>ButtonsToggleButton</b> is a compact round icon button for on/off actions. It works with
                <b>v-model</b>, shows <b>onIcon</b> while on and <b>offIcon</b> while off (sliding or cross-fading
                between them) and emits <b>toggle</b> with the new value. It exposes its state through
                <b>aria-pressed</b>; give it a <b>label</b>, since it has no visible text.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the state with <b>v-model</b> and pick the icons for both states.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="A settings toggle that shows the action it will do next.">
                    {{ basicExample }}
                </DocsCodeExample>

                <div class="mt-4 flex items-center gap-3">
                    <ButtonsToggleButton v-model="toggledBasic" label="Settings" on-icon="tabler:settings-off" off-icon="tabler:settings"/>
                    <span class="text-xs opacity-75">
                        State: {{ toggledBasic ? 'On' : 'Off' }}
                    </span>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="manual-update" title="Manual Update">
                <template #description>
                    With <b>manualUpdate</b> the click only emits <b>toggle</b>; v-model is not changed. Use it when
                    the parent (or a store) switches the value itself, for example after running side effects.
                </template>

                <DocsCodeExample eyebrow="Example" title="Manual Update" description="The dark mode toggle in the app works like this.">
                    {{ manualExample }}
                </DocsCodeExample>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    Change the options to preview the component.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid grid-cols-2 gap-2">
                            <InputsCheckBox slim name="toggleAltAnimation" v-model="altAnimation" label="Alt Animation"/>
                            <InputsCheckBox slim name="toggleSlim" v-model="slim" label="Slim"/>
                            <InputsCheckBox slim name="toggleDisabled" v-model="disabled" label="Disabled"/>
                            <InputsCheckBox slim name="toggleManualUpdate" v-model="manualUpdate" label="Manual Update"/>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Toggle" body-class="p-5">
                        <div class="flex items-center gap-3">
                            <ButtonsToggleButton
                                v-model="toggled"
                                label="Preview toggle"
                                :alt-animation="altAnimation"
                                :slim="slim"
                                :disabled="disabled"
                                :manual-update="manualUpdate"
                                @toggle="toggleCount++"
                            />
                            <span class="text-xs opacity-75">
                                State: {{ toggled ? 'On' : 'Off' }} · toggle events: {{ toggleCount }}
                            </span>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="events" title="Events">
                <template #description>
                    The component emits <b>toggle</b> on every click, with the new value.
                </template>

                <DocsMethodsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    Configure the state, icons, size and animation.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
