<!-- @version 2.0.0 (AppBackground, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const themeStore = useThemeStore();
    const route = useRoute();

    // animated effect (utils/effects): the one chosen in the settings, or with 'auto' the theme's own. Runs while
    // effects are on (quick actions), restarted for the other mode; otherwise stopped, the canvas fades out with its last frame
    const effectCanvas = useTemplateRef<HTMLCanvasElement>('effectCanvas');
    const effect = computed(() => {
        const id = resolveEffectId(themeStore.uiSettings.effect, themeStore.selectedTheme.name);
        return themeStore.effects && id ? EFFECTS[id] : undefined;
    });
    const effectOpacity = computed(() => effect.value?.opacity[themeStore.isDarkMode ? 'dark' : 'light'] ?? 0);
    // the theme's colours for the current mode go along (effects may draw with them); a colour edit restarts the effect.
    // flush post: after the store has applied the new theme
    const effectColors = computed(() => themeStore.selectedTheme.colors[themeStore.isDarkMode ? 'dark' : 'light']);
    watch(
        () => [effect.value, themeStore.isDarkMode, effectCanvas.value, effectColors.value.map((color) => color.value).join('|')] as const,
        ([current, dark, canvas]) => current && canvas ? startEffect(canvas, current, dark, effectColors.value) : stopEffect(),
        { immediate: true, flush: 'post' },
    );
    onBeforeUnmount(stopEffect);
</script>

<template>
    <div class="absolute wh-full pointer-events-none">
        <div data-theme-images class="absolute wh-full transition-500 pointer-events-none" :class="themeStore.fun ? ' opacity-100' : ' opacity-0'">
            <div v-if="themeStore.selectedTheme.images.dark.length > 0" class="transition-500"
                :class="themeStore.isDarkMode ? ' opacity-100' : ' opacity-0'">
                <img v-for="(image, index) in themeStore.selectedTheme.images.dark" :key="index" v-show="!image.hidden"
                    class="fixed transition-500 pointer-events-none" :style="image.style"
                    :class="!['log-in', 'sign-up'].includes(route.name as string) ? '' : ' opacity-0'"
                    :src="image.url != '' ? (image.url == 'transparent' ? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=' : image.url) : 'https://picsum.photos/200'">
                </img>
            </div>
            <div v-if="themeStore.selectedTheme.images.light.length > 0 && !['log-in', 'sign-up'].includes(route.name as string)" class="transition-500"
                :class="!themeStore.isDarkMode ? ' opacity-100' : ' opacity-0'">
                <img v-for="(image, index) in themeStore.selectedTheme.images.light" :key="index" v-show="!image.hidden"
                    class="fixed transition-500 pointer-events-none" :style="image.style"
                    :src="image.url != '' ? image.url : 'https://picsum.photos/200'">
                </img>
            </div>
        </div>
        <!-- animated effect: on / off on its own, independent of the images -->
        <canvas ref="effectCanvas" aria-hidden="true" class="wh-full fixed transition-500 pointer-events-none -z-10"
            :style="{ opacity: effectOpacity }">
        </canvas>
    </div>
</template>