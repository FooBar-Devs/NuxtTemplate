<script setup lang="ts">
    import type { NuxtError } from "#app";
    const themeStore = useThemeStore();

    const props = defineProps({
        error: Object as () => NuxtError,
    });

    // 404 gets its own text; any other error shows its code and message
    const status = computed(() => props.error?.statusCode ?? 500);
    const notFound = computed(() => status.value === 404);
</script>

<template>
    <div :class="themeStore.isDarkMode ? 'dark bg-dark-radial' : 'bg-light-radial'" class="fixed flex-center-full">

        <AppQuickActions/>
        
        <AppTooltip/>

        <div class="flex-col-center gap-2">
            <h1 class="text-9xl font-extrabold tracking-tight text-TBD-primary-light">
                {{ status }}
            </h1>
            <b class="text-3xl tracking-tight text-TBD-text-dark dark:text-TBD-text-light">
                {{ notFound ? $t('error.notFound') : $t('error.generic') }}
            </b>
            <p class="text-lg text-TBD-text-dark/75 dark:text-TBD-text-light/50">
                {{ notFound ? $t('error.notFoundText') : $t('error.genericText') }}
            </p>
            <b v-if="!notFound && error?.message" class="tracking-wide text-TBD-error-light dark:text-TBD-error-dark">
                {{ error.message }}
            </b>
            
            <TextLine class="w-full grow-0"/>

            <NuxtLink to="/" class="text-link">
                {{ $t('error.home') }}
            </NuxtLink>
        </div>

    </div>
</template>