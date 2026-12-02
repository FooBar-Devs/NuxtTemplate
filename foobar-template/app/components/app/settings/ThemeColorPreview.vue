<script setup lang="ts">
    type Variant = 'light' | 'dark';

    const props = defineProps({
        // theme variant being previewed
        variant: { type: String as PropType<Variant>, required: true },

        // the variant's colors as CSS variables (property -> value, incl. -rgb variants)
        colors:  { type: Object as PropType<Record<string, string>>, required: true },
    });

    const themeStore = useThemeStore();

    // `dark:` classes follow the app's mode (body.dark), not this preview. When the previewed variant
    // differs from the app mode, the previewed colors are also written to the variable names the
    // active mode reads, so every component shows the previewed variant.
    const previewVars = computed(() => {
        // like the app root: the other variant's colors underneath (used by "contrast" classes such as
        // dark:bg-TBD-bg-light/10), the previewed variant's colors on top
        const other: Variant = props.variant === 'dark' ? 'light' : 'dark';
        const vars: Record<string, string> = {};
        themeStore.selectedTheme.colors[other].forEach((color) => {
            vars[color.property] = color.value;
            vars[`${color.property}-rgb`] = color.value.replace(/[^\d,]/g, '');
        });
        Object.assign(vars, props.colors);
        const previewed = props.variant;
        const active: Variant = themeStore.isDarkMode ? 'dark' : 'light';
        if (previewed === active) return vars;

        const copy = (from: string, to: string) => {
            if (props.colors[from] === undefined) return;
            vars[to] = props.colors[from]!;
            if (props.colors[`${from}-rgb`] !== undefined) vars[`${to}-rgb`] = props.colors[`${from}-rgb`]!;
        };

        ['bg', 'primary', 'secondary', 'confirm', 'warning', 'error'].forEach((base) =>
            copy(`--color-TBD-${base}-${previewed}`, `--color-TBD-${base}-${active}`));

        // text on background / text on primary swap their variable names between modes
        const textOnBg = (mode: Variant) => mode === 'light' ? '--color-TBD-text-dark' : '--color-TBD-text-light';
        const textOnPrimary = (mode: Variant) => mode === 'light' ? '--color-TBD-text-light' : '--color-TBD-text-dark';
        const onBg = { value: props.colors[textOnBg(previewed)], rgb: props.colors[`${textOnBg(previewed)}-rgb`] };
        const onPrimary = { value: props.colors[textOnPrimary(previewed)], rgb: props.colors[`${textOnPrimary(previewed)}-rgb`] };
        if (onBg.value) { vars[textOnBg(active)] = onBg.value; if (onBg.rgb) vars[`${textOnBg(active)}-rgb`] = onBg.rgb; }
        if (onPrimary.value) { vars[textOnPrimary(active)] = onPrimary.value; if (onPrimary.rgb) vars[`${textOnPrimary(active)}-rgb`] = onPrimary.rgb; }

        return vars;
    });

    // demo state for the sample inputs
    const sampleText = ref('Tekst u polju');
    const sampleChecked = ref(true);

    // semantic colors shown in the opacity table, mapped to the variant's CSS variable
    const swatchColors = computed(() => {
        const dark = props.variant === 'dark';
        const suffix = dark ? 'dark' : 'light';
        return [
            { label: 'Primarna',          variable: `--color-TBD-primary-${suffix}` },
            { label: 'Sekundarna',        variable: `--color-TBD-secondary-${suffix}` },
            { label: 'Potvrdi',           variable: `--color-TBD-confirm-${suffix}` },
            { label: 'Upozorenje',        variable: `--color-TBD-warning-${suffix}` },
            { label: 'Greška',            variable: `--color-TBD-error-${suffix}` },
            { label: 'Tekst na pozadini', variable: dark ? '--color-TBD-text-light' : '--color-TBD-text-dark' },
            { label: 'Druga pozadina',    variable: `--color-TBD-bg-${suffix}` },
        ];
    });

    // opacity steps used across the app (bg-…/10, /25, /50, /75)
    const OPACITIES = [100, 75, 50, 25, 10];

    const BUTTON_COLORS = ['primary', 'secondary', 'confirm', 'warning', 'error', 'neutral'] as const;
    const MARK_COLORS = ['primary', 'secondary', 'confirm', 'warning', 'error', 'neutral'] as const;

    // card background like ContainersBGEffect (uses the app's card opacity setting)
    const cardStyle = computed(() => ({
        backgroundColor: `color-mix(in srgb, var(--color-TBD-bg-${props.variant}) ${Math.round(themeStore.uiSettings.cardOpacity * 100)}%, transparent)`,
        backdropFilter: themeStore.uiSettings.glassEffect ? `blur(${themeStore.uiSettings.blurStrength}px)` : undefined,
    }));
</script>

<template>
    <!-- the wrapper carries the variant's colors, so every component below uses them -->
    <div class="flex flex-col gap-3 text-xs" :style="previewVars">

        <!-- BACKGROUND & TEXT -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">Pozadina i tekst</p>

            <div class="flex flex-col gap-2 p-3 rounded-lg ring-1 ring-black/10"
                :class="variant === 'dark' ? 'bg-dark-radial' : 'bg-light-radial'">

                <!-- glass card on the gradient -->
                <div class="flex flex-col gap-1 p-2.5 rounded-lg text-TBD-text-dark dark:text-TBD-text-light" :style="cardStyle">
                    <p class="font-bold text-sm">Kartica na pozadini</p>
                    <p>Običan tekst na prozirnoj kartici.</p>
                    <p class="opacity-60">Prigušen tekst (60 %)</p>
                    <TextLine slim/>
                    <p class="text-TBD-primary-light dark:text-TBD-primary-dark font-semibold">Primarna boja kao tekst</p>
                    <p class="text-TBD-secondary-light dark:text-TBD-secondary-dark font-semibold">Sekundarna boja kao tekst</p>
                </div>

                <!-- solid second background -->
                <div class="flex flex-col gap-1 p-2.5 rounded-lg bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light">
                    <p class="font-bold">Druga pozadina</p>
                    <p>Tekst na punoj pozadini.</p>
                </div>

                <!-- text on primary -->
                <div class="flex items-center justify-between p-2.5 rounded-lg bg-TBD-primary-light dark:bg-TBD-primary-dark text-TBD-text-light dark:text-TBD-text-dark">
                    <p class="font-bold">Tekst na primarnoj</p>
                    <Icon class="text-lg" name="tabler:check"/>
                </div>
            </div>
        </section>

        <!-- COMPONENTS -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">Komponente</p>

            <div class="flex flex-col gap-2 p-3 rounded-lg bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light ring-1 ring-black/10">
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
                    <TextMark v-for="color in MARK_COLORS" :key="'o' + color" :color="color" has-outline>{{ color }}</TextMark>
                </div>

                <!-- inputs -->
                <InputsText slim v-model="sampleText" :name="`themePreviewText_${variant}`" label="Tekstualno polje"
                    description="Opis polja" icon="tabler:search"/>
                <div class="flex items-center gap-3">
                    <InputsCheckBox slim v-model="sampleChecked" :name="`themePreviewCheck_${variant}`" label="Potvrdni okvir"/>
                    <ButtonsButton slim disabled class="ml-auto">Onemogućeno</ButtonsButton>
                </div>
                <InputsHelpersErrorMessage slim error-message="Poruka o grešci"/>

                <!-- scrollbar (thumb colors) -->
                <div class="h-14 overflow-y-scroll rounded ring-1 ring-black/10 p-1.5">
                    <p v-for="n in 6" :key="n" class="opacity-70">Traka za pomicanje – red {{ n }}</p>
                </div>
            </div>
        </section>

        <!-- OPACITIES -->
        <section class="flex flex-col gap-1.5">
            <p class="font-bold uppercase opacity-60 text-xs">Prozirnosti (na drugoj pozadini / na gradijentu)</p>

            <div class="flex flex-col gap-1 p-2 rounded-lg bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light ring-1 ring-black/10">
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
