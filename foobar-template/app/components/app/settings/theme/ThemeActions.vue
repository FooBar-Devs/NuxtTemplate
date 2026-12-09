<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const themeStore = useThemeStore();
    const { t } = useI18n();

    interface Props {
        selectedTheme: ColorTheme;
        selectedThemeNewName: string;
    }

    const props = defineProps<Props>();
    const emit = defineEmits<{
        'update:selectedThemeNewName': [value: string]
    }>();

    const selectedThemeNewNameModel = computed({
        get: () => props.selectedThemeNewName,
        set: (value) => emit('update:selectedThemeNewName', value)
    });

    async function handleDeleteTheme() {
        const name = props.selectedTheme.name;
        const confirmed = await confirmDialog({
            title: t('settings.theme.deleteConfirm.title'),
            message: t('settings.theme.deleteConfirm.message', { name }),
            confirmText: t('common.delete'),
            color: 'error',
            icon: 'tabler:trash',
        });
        if (confirmed) themeStore.deleteTheme();
    }

    async function handleResetTheme() {
        const confirmed = await confirmDialog({
            title: t('settings.theme.resetConfirm.title'),
            message: t('settings.theme.resetConfirm.message', { name: props.selectedTheme.name }),
            confirmText: t('common.reset'),
            color: 'error',
            icon: 'tabler:refresh',
        });
        if (!confirmed) return;
        themeStore.resetTheme();
        selectedThemeNewNameModel.value = themeStore.selectedTheme.name;
    }
</script>

<template>
    <div class="flex gap-2 mt-0 pt-2 sticky -top-2 backdrop-blur-sm z-2 pb-1 -my-1 -mx-4 px-4">
        <ButtonsButton v-if="!defaultColorThemes.map(t=>t.name).includes(selectedTheme.name)" 
            class="w-full transition-300" type="button" color="error" 
            :disabled="defaultColorThemes.map(t=>t.name).includes(selectedTheme.name) || 
                !themeStore.uiSettings.colorThemes.map(t=>t.name).includes(selectedTheme.name)"
                outline slim @click="handleDeleteTheme">
            <div class="flex-center-full gap-1 whitespace-nowrap">
                {{ $t('settings.theme.delete') }}
            </div>
        </ButtonsButton>
        
        <ButtonsButton class="w-full transition-300" type="button" color="warning"
            :disabled="STRINGIFY(selectedTheme) == STRINGIFY(themeStore.defaultTheme)"
            outline slim @click="handleResetTheme">
            <div class="flex-center-full gap-1 whitespace-nowrap">
                {{ $t('settings.theme.reset') }}
            </div>
        </ButtonsButton>
        
        <ButtonsButton v-if="!defaultColorThemes.map(t=>t.name).includes(selectedTheme.name)" 
            class="w-full transition-300" type="button" slim 
            :disabled="STRINGIFY(selectedTheme) == STRINGIFY(themeStore.defaultTheme) && 
                (defaultColorThemes.map(t=>t.name).includes(selectedThemeNewName) ||
                themeStore.uiSettings.colorThemes.map(t=>t.name).includes(selectedThemeNewName))" 
            @click="themeStore.updateTheme(selectedThemeNewName)">
            <div class="flex-center-full gap-1 whitespace-nowrap">
                {{ $t('settings.theme.update') }}
            </div>
        </ButtonsButton>
    </div>
</template>