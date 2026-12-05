<script setup lang="ts">
    import type { ComponentPublicInstance } from 'vue';

    const themeStore = useThemeStore();
    const cycleThemeToggle = ref(false);

    const collapsed = ref(false);

    // the light / dark reveal circle starts at the toggle's centre
    const darkToggle = useTemplateRef<ComponentPublicInstance>('darkToggle');
    const toggleDarkMode = () => {
        const rect = (darkToggle.value?.$el as HTMLElement | undefined)?.getBoundingClientRect();
        themeStore.toggleTheme(rect && { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    };
</script>

<template>
    <div class="fixed z-1500 flex flex-row-reverse top-4 right-2 pointer-events-none">
        <div class="flex flex-row-reverse items-center gap-2 overflow-hidden ">
                
            <ButtonsCollapseButton v-model="collapsed" flip class="pointer-events-auto z-10"/>

            <div class="relative flex flex-col items-center gap-2 transition-500"
                :class="collapsed ? 'pointer-events-none -right-16 opacity-0' : 'pointer-events-auto right-0'">
            
                <ButtonsToggleButton @toggle="themeStore.cycleThemes()" v-model="cycleThemeToggle" class="z-5" label="Sljedeća tema"
                    on-icon="material-symbols:format-paint-outline-rounded" off-icon="material-symbols:format-paint-outline-rounded" altAnimation/>

                <ButtonsToggleButton v-model="themeStore.settingsOpen" class="z-5" label="Postavke"
                    altAnimation on-icon="line-md:cog-off" off-icon="line-md:cog"/>

                <ButtonsToggleButton v-model="themeStore.fun" class="z-5" label="Animacije u pozadini"
                    altAnimation on-icon="material-symbols:stop-circle-outline-rounded" off-icon="material-symbols:play-circle-outline-rounded"/>

                <ButtonsToggleButton ref="darkToggle" @toggle="toggleDarkMode" v-model="themeStore.isDarkMode" 
                    manualUpdate class="z-5" label="Tamna tema"/>
            </div>

        </div>
    </div>
</template>