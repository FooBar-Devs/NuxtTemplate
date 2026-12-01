<script setup lang="ts">
    const themeStore = useThemeStore();
    const cycleThemeToggle = ref(false);

    const collapsed = ref(false);
</script>

<template>
    <div class="fixed z-1500 flex flex-row-reverse top-4 right-2 pointer-events-none">
        <div class="flex flex-row-reverse items-center gap-2 overflow-hidden ">
                
            <InputsCollapseButton v-model="collapsed" flip class="pointer-events-auto z-10"/>

            <div class="relative flex flex-col items-center gap-2 transition-500"
                :class="collapsed ? 'pointer-events-none -right-16 opacity-0' : 'pointer-events-auto right-0'">
            
                <InputsToggle @onToggle="themeStore.cycleThemes()" v-model="cycleThemeToggle"
                    :toggledIcon="'material-symbols:format-paint-outline-rounded'" :unToggledIcon="'material-symbols:format-paint-outline-rounded'" altAnimation/>

                <InputsToggle v-model="themeStore.settingsOpen" 
                    altAnimation :toggledIcon="'line-md:cog'"  :unToggledIcon="'line-md:cog-off'"/> 

                <InputsToggle v-model="themeStore.fun" 
                    altAnimation :toggledIcon="'material-symbols:play-circle-outline-rounded'"  :unToggledIcon="'material-symbols:stop-circle-outline-rounded'"/> 

                <InputsToggle @onToggle="themeStore.toggleTheme()" v-model="themeStore.isDarkMode" manualUpdate/> 

                <div class="bg-TBD-bg-dark fixed z-1 rounded-full aspect-square transition-1000 pointer-events-none"
                    :class="!themeStore.isDarkMode ? 'opacity-0 w-full scale-[250%] -top-full -right-1/2' : 'opacity-100 w-8 top-4 right-6'">
                </div>
            </div>

        </div>
    </div>
</template>