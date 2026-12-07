<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // UI settings ⇒ Effect: on / off (also a quick action) and which animated effect runs behind the page:
    // "auto" = the selected theme's own effect, or one effect for every theme.
    const themeStore = useThemeStore();
    const { t } = useI18n();

    const effectName = (id: EffectId) => t(`settings.effect.names.${id}`);

    // the theme's own effect, named on the auto card
    const themeEffectId = computed(() => resolveEffectId(AUTO_EFFECT, themeStore.selectedTheme.name));

    const cards = computed(() => [
        {
            value: AUTO_EFFECT, icon: 'tabler:wand', label: t('settings.effect.auto'),
            hint: themeEffectId.value ? effectName(themeEffectId.value) : t('settings.effect.autoNone'),
        },
        ...EFFECT_IDS.map((id) => ({ value: id, icon: EFFECTS[id].icon, label: effectName(id), hint: '' })),
    ].map((card) => ({ ...card, selected: card.value === themeStore.uiSettings.effect })));
</script>

<template>
    <div class="pl-4 pr-5 flex flex-col gap-2">

        <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
            <p class="font-bold text-lg uppercase">
                {{ $t('settings.effect.title') }}:
            </p>
            <InputsCheckBox slim v-model="themeStore.effects" :label="$t('settings.effect.enabled')" name="effects"/>
        </div>

        <!-- dimmed while effects are off; still choosable, the choice applies once they are on again -->
        <div role="group" :aria-label="$t('settings.effect.label')"
            class="grid grid-cols-3 xl:grid-cols-5 gap-2 transition-300" :class="themeStore.effects ? '' : 'opacity-50'">
            <button v-for="card in cards" :key="card.value" type="button"
                :aria-pressed="card.selected" :aria-label="card.hint ? `${card.label}: ${card.hint}` : card.label"
                class="relative isolate flex items-center gap-2 min-w-0 p-2 rounded-lg text-left cursor-pointer outline-none transition-300
                    focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                :class="card.selected
                    ? 'ring-2 ring-UI-primary-light dark:ring-UI-primary-dark'
                    : 'ring-1 ring-UI-text-dark/20 dark:ring-UI-text-light/20 hover:ring-UI-text-dark/60 dark:hover:ring-UI-text-light/60'"
                @click="themeStore.uiSettings.effect = card.value">
                <ContainersBGEffect/>
                <Icon :name="card.icon" aria-hidden="true" class="shrink-0 text-xl"
                    :class="card.selected ? 'text-UI-primary-light dark:text-UI-primary-dark' : 'opacity-75'"/>
                <span class="flex flex-col min-w-0 leading-tight">
                    <span class="truncate text-sm">{{ card.label }}</span>
                    <span v-if="card.hint" class="truncate text-2xs opacity-60">{{ card.hint }}</span>
                </span>
            </button>
        </div>
    </div>
</template>
