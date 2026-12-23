<script setup lang="ts">
    const slim = ref(false);
    const outline = ref(false);
    const underline = ref(false);
    const color = ref<'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'>('primary');
    // each tab in the colour it selects
    const colors = ['primary', 'secondary', 'error', 'warning', 'confirm', 'neutral'] as const;
    // playground: each colour as a dot in the colour it selects (the name is the tooltip and accessible name)
    const colorTabs = colors.map((value) => ({ value, color: value, label: '', icon: 'tabler:circle-filled', tip: value }));
    const buttonDisableTime = ref(1);
    const icon = ref(false);
    const disabled = ref(false);
    const loading = ref(false);

    // examples matrix: colour x (filled/outline x normal/slim) x state
    const exampleColors = ['primary', 'secondary', 'neutral', 'confirm', 'warning', 'error'] as const;
    const exampleVariants = [
        { title: 'Filled', outline: false, slim: false },
        { title: 'Outline', outline: true, slim: false },
        { title: 'Filled · Slim', outline: false, slim: true },
        { title: 'Outline · Slim', outline: true, slim: true },
    ];
    // every combination of the state flags that looks different (8 of the 2^4 = 16)
    const stateFlags = ['underline', 'icon', 'loading', 'disabled'] as const;
    type StateFlag = typeof stateFlags[number];
    const exampleStates = Array.from({ length: 2 ** stateFlags.length }, (_, mask) => {
        const flags = Object.fromEntries(stateFlags.map((flag, i) => [flag, !!(mask & (1 << i))])) as Record<StateFlag, boolean>;
        const active = stateFlags.filter((flag) => flags[flag]);
        return { key: mask, flags, label: active.length ? active.join(' + ') : 'default' };
    }).filter(({ flags }) =>
        // loading already disables and hides the content, and underline is a hover effect that disabled buttons do not get,
        // so these combinations look exactly like the one without the extra flag
        !(flags.loading && (flags.underline || flags.disabled)) && !(flags.disabled && flags.underline)
    ).sort((a, b) => Number(a.flags.icon) - Number(b.flags.icon)); // text buttons first, then icon buttons (stable order otherwise)

    // typed template ref for the exposed method
    const buttonRef = ref<{ toggleButtonDisable: (duration?: number) => Promise<void> } | null>(null);

    const documentedProps = [
        {
            property: 'color',
            description: 'Button color theme.',
            type: "'primary' | 'secondary' | 'error' | 'warning' | 'confirm' | 'neutral'",
            default: 'primary',
            required: false,
        },
        {
            property: 'outline',
            description: 'Outline button style.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'slim',
            description: 'Compact button size (28px instead of 48px). A text button keeps that height, and grows around its text when a narrow width wraps it; icons never shrink.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'underline',
            description: 'Underline (and slightly scale) the text on hover. Links (to / href) are always underlined; set underline to false to remove that.',
            type: 'boolean',
            default: 'false',
            required: false,
        },
        {
            property: 'icon',
            description: 'Square icon-only button (28px slim / 48px). Give it an aria-label.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'disabled',
            description: 'Disables the button. Combined with loading and toggleButtonDisable().',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'loading',
            description: 'Shows a spinner over the (hidden, width-keeping) content, disables the button and sets aria-busy.',
            type: 'boolean',
            default: false,
            required: false,
        },
        {
            property: 'type',
            description: 'Native button type.',
            type: "'button' | 'submit' | 'reset'",
            default: 'button',
            required: false,
        },
        {
            property: 'to',
            description: 'Renders a NuxtLink to this route, styled as a button. Disabled links get aria-disabled and are not focusable.',
            type: 'string | RouteLocation',
            default: undefined,
            required: false,
        },
        {
            property: 'href',
            description: 'Renders a link to an external URL, styled as a button.',
            type: 'string',
            default: undefined,
            required: false,
        },
        {
            property: 'target',
            description: "Link target, e.g. '_blank'.",
            type: 'string',
            default: undefined,
            required: false,
        },
        {
            property: 'hoverClass',
            description: 'Custom hover class.',
            type: 'string',
            default: "",
            required: false,
        },
        {
            property: 'textClass',
            description: 'Custom text classes.',
            type: 'string',
            default: "",
            required: false,
        },
    ];

    const documentedMethods = [
        {
            method: 'toggleButtonDisable',
            description: 'Temporarily disables button interaction for a short duration to prevent rapid repeated actions. A new call replaces a running one.',
            parameters: [ 
                {
                    name: 'duration',
                    type: 'number',
                    description: 'Duration in seconds for which the button should be disabled.',
                    required: false,
                    default: '1',
                }
            ],
            returns: 'Promise<void>',
        },
    ];

    const pageSections = [
        { id: 'overview', title: 'Overview' },
        { id: 'basic-usage', title: 'Basic Usage' },
        { id: 'Examples', title: 'Examples' },
        { id: 'live-example', title: 'Live Example' },
        { id: 'props', title: 'Props' },
        { id: 'methods', title: 'Methods' },
    ];

    const basicUsageExample = `
<ButtonsButton slim outline underline color="confirm">
    Save Changes
</ButtonsButton>`;

</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="ButtonsButton">

            <template #header>
                <b>ButtonsButton</b> is the shared action component used across forms, dialogs, and
                setting surfaces. It provides themed background variants, optional outline mode,
                compact sizing, and subtle hover motion while keeping interactions visually consistent.
            </template>

            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Pass content through the slot and control visual style with <b>slim</b>,
                    <b>outline</b>, <b>underline</b>, and <b>color</b>. Keep labels concise and
                    action-oriented so button intent stays clear in dense layouts.
                </template>

                <DocsCodeExample
                    eyebrow="Example"
                    title="Basic Template"
                    description="Use ButtonsButton for primary actions, then layer style props for visual priority and compactness.">
                    {{ basicUsageExample }}
                </DocsCodeExample>

                <ButtonsButton slim outline underline color="confirm">
                    Save Changes
                </ButtonsButton>
            </DocsArticleSection>

            <DocsArticleSection id="Examples" title="Examples">
                <template #description>
                    All permutations: 6 <b>colors</b> × filled / <b>outline</b> × normal / <b>slim</b> × every combination of
                    <b>underline</b>, <b>icon</b>, <b>loading</b> and <b>disabled</b> that looks different (192 buttons). Left out:
                    <b>loading</b> + <b>disabled</b> / <b>underline</b> (loading already disables and hides the text) and
                    <b>disabled</b> + <b>underline</b> (no hover effects when disabled). Hover the buttons to see the hover styles.
                </template>

                <div class="flex flex-col gap-4">
                    <DocsPanel v-for="variant in exampleVariants" :key="variant.title"
                        icon="tabler:layout-grid" eyebrow="Combination" :title="`${variant.title} (${exampleStates.length * exampleColors.length} buttons)`" body-class="p-4 overflow-x-auto">

                        <div class="grid items-center gap-2 min-w-max grid-cols-[11rem_repeat(6,minmax(7rem,1fr))]">
                            <!-- header: colours -->
                            <span class="text-2xs font-bold uppercase tracking-wide opacity-60">State flags</span>
                            <span v-for="exampleColor in exampleColors" :key="exampleColor"
                                class="text-2xs font-bold uppercase tracking-wide opacity-60 text-center">{{ exampleColor }}</span>

                            <!-- one row per state combination -->
                            <template v-for="state in exampleStates" :key="state.key">
                                <span class="text-xs font-mono opacity-75">{{ state.label }}</span>

                                <div v-for="exampleColor in exampleColors" :key="exampleColor" class="flex justify-center">
                                    <ButtonsButton :color="exampleColor" :outline="variant.outline" :slim="variant.slim"
                                        :underline="state.flags.underline" :icon="state.flags.icon"
                                        :loading="state.flags.loading" :disabled="state.flags.disabled"
                                        :aria-label="state.flags.icon ? `${exampleColor} icon button` : undefined">
                                        <Icon v-if="state.flags.icon" name="tabler:star" :class="variant.slim ? 'text-base' : 'text-xl'"/>
                                        <template v-else>Button</template>
                                    </ButtonsButton>
                                </div>
                            </template>
                        </div>
                    </DocsPanel>

                    <!-- links -->
                    <DocsPanel icon="tabler:link" eyebrow="Combination" title="Links" body-class="p-4 flex flex-col gap-2">
                        <div class="flex flex-wrap gap-2">
                            <ButtonsButton to="/components/guidelines/ui"> Link (to) </ButtonsButton>
                            <ButtonsButton to="/components/guidelines/ui" outline> Outline link </ButtonsButton>
                            <ButtonsButton to="/components/guidelines/ui" slim outline color="neutral"> Slim link </ButtonsButton>
                            <ButtonsButton href="https://nuxt.com" target="_blank" outline color="secondary"> External (href) </ButtonsButton>
                            <ButtonsButton to="/components/guidelines/ui" disabled outline color="neutral"> Disabled link </ButtonsButton>
                        </div>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>
                    The following example allows you to interactively change the button props and
                    immediately see the resulting component style.
                </template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-3 grid-cols-2">
                            <InputsHelpersInputWrapper slim label="Color" class="col-span-2">
                                <template #input><ButtonsTabs v-model="color" :tabs="colorTabs" slim/></template>
                            </InputsHelpersInputWrapper>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="buttonSlim"/>
                            <InputsCheckBox slim v-model="outline" label="Outline" name="buttonOutline"/>
                            <InputsCheckBox slim v-model="underline" label="Text hover underline" name="buttonUnderline"/>
                            <InputsCheckBox slim v-model="icon" label="Icon" name="buttonIcon"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="buttonDisabled"/>
                            <InputsCheckBox slim v-model="loading" label="Loading" name="buttonLoading"/>
                            <InputsNumber v-model="buttonDisableTime" slim name="buttonDisableTime" label="Disable time" description="(in seconds)"
                                :min="0.1" :max="5" :increment="0.1"/>
                            <ButtonsButton slim outline color="neutral" class="whitespace-nowrap self-end text-2xs pt-0.5"
                                @click="buttonRef?.toggleButtonDisable(buttonDisableTime)">
                                Toggle Disable
                            </ButtonsButton>
                        </div>
                    </DocsPanel>
                    
                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <ButtonsButton
                            ref="buttonRef"
                            :slim="slim"
                            :outline="outline"
                            :underline="underline"
                            :icon="icon"
                            :disabled="disabled"
                            :loading="loading"
                            :aria-label="icon ? 'Save Changes' : undefined"
                            :color="color">
                            <Icon v-if="icon" name="tabler:device-floppy" class="text-xl"/>
                            <template v-else>Save Changes</template>
                        </ButtonsButton>             
                    </DocsPanel>
                </div>

            </DocsArticleSection>

            <DocsArticleSection id="props" title="Props">
                <template #description>
                    The following props are available on the component. All props are optional and
                    have sensible defaults for standard button usage.
                </template>

                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>

            <DocsArticleSection id="methods" title="Methods">
                <template #description>
                    The following methods are available on the component. All methods are optional and
                    can be used to programmatically control button behavior.
                </template>

                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>