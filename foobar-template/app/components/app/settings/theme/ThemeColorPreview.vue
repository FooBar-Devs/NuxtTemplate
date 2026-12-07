<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    type Variant = 'light' | 'dark';

    const props = defineProps({
        // theme variant being previewed
        variant: { type: String as PropType<Variant>, required: true },

        // the variant's colors as CSS variables (property -> value)
        colors:  { type: Object as PropType<Record<string, string>>, required: true },
    });

    const themeStore = useThemeStore();

    // `dark:` classes follow the app's mode (html.dark), not this preview. When the previewed variant
    // differs from the app mode, the previewed colors are also written to the variable names the
    // active mode reads, so every component shows the previewed variant.
    const previewVars = computed(() => {
        // like the app root: the other variant's colors underneath (used by "contrast" classes such as
        // dark:bg-UI-bg-light/10), the previewed variant's colors on top
        const other: Variant = props.variant === 'dark' ? 'light' : 'dark';
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[other].forEach((color) => {
            vars[color.property] = color.value;
        });
        Object.assign(vars, props.colors);
        const previewed = props.variant;
        const active: Variant = themeStore.isDarkMode ? 'dark' : 'light';
        if (previewed === active) return vars;

        const copy = (from: string, to: string) => {
            if (props.colors[from] === undefined) return;
            vars[to] = props.colors[from]!;
        };

        ['bg', 'primary', 'secondary', 'confirm', 'warning', 'error'].forEach((base) =>
            copy(`--color-UI-${base}-${previewed}`, `--color-UI-${base}-${active}`));

        // text on background / text on primary swap their variable names between modes
        const textOnBg = (mode: Variant) => mode === 'light' ? '--color-UI-text-dark' : '--color-UI-text-light';
        const textOnPrimary = (mode: Variant) => mode === 'light' ? '--color-UI-text-light' : '--color-UI-text-dark';
        const onBg = props.colors[textOnBg(previewed)];
        const onPrimary = props.colors[textOnPrimary(previewed)];
        if (onBg) vars[textOnBg(active)] = onBg;
        if (onPrimary) vars[textOnPrimary(active)] = onPrimary;

        return vars;
    });

    // demo state for the sample inputs
    const { t } = useI18n();
    const sampleText = ref(t('preview.sampleText'));
    const sampleChecked = ref(true);

    // semantic colors shown in the opacity table, mapped to the variant's CSS variable
    const swatchColors = computed(() => {
        const dark = props.variant === 'dark';
        const suffix = dark ? 'dark' : 'light';
        return [
            { label: t('preview.swatch.primary'),   variable: `--color-UI-primary-${suffix}` },
            { label: t('preview.swatch.secondary'), variable: `--color-UI-secondary-${suffix}` },
            { label: t('preview.swatch.confirm'),   variable: `--color-UI-confirm-${suffix}` },
            { label: t('preview.swatch.warning'),   variable: `--color-UI-warning-${suffix}` },
            { label: t('preview.swatch.error'),     variable: `--color-UI-error-${suffix}` },
            { label: t('preview.swatch.textOnBg'),  variable: dark ? '--color-UI-text-light' : '--color-UI-text-dark' },
            { label: t('preview.swatch.bg'),        variable: `--color-UI-bg-${suffix}` },
        ];
    });

    // opacity steps used across the app (bg-…/10, /25, /50, /75)
    const OPACITIES = [100, 75, 50, 25, 10];

    const BUTTON_COLORS = ['primary', 'secondary', 'confirm', 'warning', 'error', 'neutral'] as const;
    const MARK_COLORS = ['primary', 'secondary', 'confirm', 'warning', 'error', 'neutral'] as const;

    // card background like ContainersBGEffect (same --card-opacity / --card-blur variables), in the previewed variant
    const cardStyle = computed(() => ({
        backgroundColor: `color-mix(in srgb, var(--color-UI-bg-${props.variant}) var(--card-opacity), transparent)`,
        backdropFilter: 'blur(var(--card-blur))',
    }));
</script>

<template>
    <!-- the wrapper carries the variant's colors, so every component below uses them -->
    <div class="flex flex-col gap-3 text-xs" :style="previewVars">

        <!-- BACKGROUND & TEXT -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">{{ $t('preview.bgText') }}</p>

            <div class="flex flex-col gap-2 p-3 rounded-lg ring-1 ring-black/10"
                :class="variant === 'dark' ? 'bg-dark-radial' : 'bg-light-radial'">

                <!-- glass card on the gradient -->
                <div class="flex flex-col gap-1 p-2.5 rounded-lg text-UI-text-dark dark:text-UI-text-light" :style="cardStyle">
                    <p class="font-bold text-sm">{{ $t('preview.card') }}</p>
                    <p>{{ $t('preview.cardText') }}</p>
                    <p class="opacity-60">{{ $t('preview.muted') }}</p>
                    <TextLine slim class="my-1"/>
                    <p class="text-UI-primary-light dark:text-UI-primary-dark font-semibold">{{ $t('preview.primaryText') }}</p>
                    <p class="text-UI-secondary-light dark:text-UI-secondary-dark font-semibold">{{ $t('preview.secondaryText') }}</p>
                </div>

                <!-- solid second background -->
                <div class="flex flex-col gap-1 p-2.5 rounded-lg bg-UI-bg-light dark:bg-UI-bg-dark text-UI-text-dark dark:text-UI-text-light">
                    <p class="font-bold">{{ $t('preview.secondBg') }}</p>
                    <p>{{ $t('preview.secondBgText') }}</p>
                </div>

                <!-- text on primary -->
                <div class="flex items-center justify-between p-2.5 rounded-lg bg-UI-primary-light dark:bg-UI-primary-dark text-UI-text-light dark:text-UI-text-dark">
                    <p class="font-bold">{{ $t('preview.onPrimary') }}</p>
                    <Icon class="text-lg" name="tabler:check"/>
                </div>
            </div>
        </section>

        <!-- COMPONENTS -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">{{ $t('preview.components') }}</p>

            <div class="flex flex-col gap-2 p-3 rounded-lg bg-UI-bg-light dark:bg-UI-bg-dark text-UI-text-dark dark:text-UI-text-light ring-1 ring-black/10">
                <!-- filled buttons -->
                <div class="grid grid-cols-3 gap-1">
                    <ButtonsButton v-for="color in BUTTON_COLORS" :key="color" slim :color="color" class="px-1!">
                        {{ color }}
                    </ButtonsButton>
                </div>

                <!-- outline buttons -->
                <div class="grid grid-cols-3 gap-1">
                    <ButtonsButton v-for="color in BUTTON_COLORS" :key="color" slim outline :color="color" class="px-1!">
                        {{ color }}
                    </ButtonsButton>
                </div>

                <!-- marks -->
                <div class="flex flex-wrap gap-1">
                    <TextMark v-for="color in MARK_COLORS" :key="color" :color="color">{{ color }}</TextMark>
                    <TextMark v-for="color in MARK_COLORS" :key="'o' + color" :color="color" outline>{{ color }}</TextMark>
                </div>

                <!-- inputs -->
                <InputsText slim v-model="sampleText" :name="`themePreviewText_${variant}`" :label="$t('preview.textField')"
                    :description="$t('preview.textFieldHint')" icon="tabler:search"/>
                <div class="flex items-center gap-3">
                    <InputsCheckBox slim v-model="sampleChecked" :name="`themePreviewCheck_${variant}`" :label="$t('preview.checkbox')"/>
                    <ButtonsButton slim disabled class="ml-auto">{{ $t('preview.disabled') }}</ButtonsButton>
                </div>
                <InputsHelpersErrorMessage slim :error-message="$t('preview.errorMessage')"/>

                <!-- scrollbar (thumb colors) -->
                <div class="h-14 overflow-y-scroll rounded ring-1 ring-black/10 p-1.5">
                    <p v-for="n in 6" :key="n" class="opacity-70">{{ $t('preview.scrollRow', { n }) }}</p>
                </div>
            </div>
        </section>

        <!-- OPACITIES -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">{{ $t('preview.opacities') }}</p>

            <div class="flex flex-col gap-1 p-2 rounded-lg bg-UI-bg-light dark:bg-UI-bg-dark text-UI-text-dark dark:text-UI-text-light ring-1 ring-black/10">
                <div class="grid grid-cols-[5.5rem_repeat(5,1fr)] gap-1 items-center text-xs opacity-60 font-mono">
                    <span/>
                    <span v-for="o in OPACITIES" :key="o" class="text-center">{{ o }}%</span>
                </div>

                <div v-for="swatch in swatchColors" :key="swatch.variable"
                    class="grid grid-cols-[5.5rem_repeat(5,1fr)] gap-1 items-center">
                    <span class="text-2xs truncate">{{ swatch.label }}</span>
                    <!-- top half on the solid background, bottom half on the gradient -->
                    <div v-for="o in OPACITIES" :key="o" class="flex flex-col h-7 rounded overflow-hidden ring-1 ring-black/10">
                        <div class="grow" :style="{ background: `color-mix(in srgb, var(${swatch.variable}) ${o}%, transparent)` }"/>
                        <div class="grow relative" :class="variant === 'dark' ? 'bg-dark-radial' : 'bg-light-radial'">
                            <div class="absolute inset-0" :style="{ background: `color-mix(in srgb, var(${swatch.variable}) ${o}%, transparent)` }"/>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>
