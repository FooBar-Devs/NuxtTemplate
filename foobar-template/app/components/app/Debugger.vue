<script setup>
const globalStore = useGlobalStore();
const themeStore = useThemeStore();

const storeNames = ["globalStore", "themeStore"];

const storesMap = {
	globalStore,
	themeStore,
};

const isAuthorized = computed(() => true);

const newValueFormatted = computed({
    get() {
        return storesMap[globalStore.storeSelected]?.$state || {};
    },
    set(value) {
        if (storesMap[globalStore.storeSelected]?.$state) {
            Object.assign(storesMap[globalStore.storeSelected].$state, value);
        }
    }
});

const currentStore = computed(() => {
	return storesMap[globalStore.storeSelected];
});

const currentStoreLabel = computed(() => {
	return globalStore.storeSelected;
});

const category = ref("stores");
</script>

<template>
    <Transition name="fade-scale">
        <div v-if="isAuthorized && globalStore.debugOpen"
            class="w-screen h-screen flex justify-center items-center fixed backdrop-blur-sm z-1000 py-16 px-[8%]" :class="themeStore.isDarkMode ? 'dark' : 'light'">

            <div class="p-4 flex flex-col items-center bg-TBD-bg-light dark:bg-TBD-bg-dark text-TBD-text-dark dark:text-TBD-text-light 
                shadow-xl rounded-xl w-full h-full">

                <div class="text-center text-2xl font-bold">DEBUG INFO</div>

                <div class="flex gap-2 mb-4 mt-2">
                    <ButtonsButton @click="category = 'stores'"
                        slim :outline="category !== 'stores'" class="h-8">
                        View Stores
                    </ButtonsButton>
                    <ButtonsButton @click="category = 'messages'"
                        slim :outline="category !== 'messages'" class="h-8">
                        View Messages
                    </ButtonsButton>
                </div>
                
                <Slider v-if="category == 'stores'" class="mb-4 min-h-2 h-2 w-64 self-center zuza-slider"
                    v-model="globalStore.depth" :min="1" :max="8" showTooltip="focus" :merge="1" :lazy="false"/>

                <div class="wh-full flex flex-col overflow-hidden" v-if="category === 'stores'">
                    <div class="w-full flex justify-start items-center overflow-y-hidden overflow-x-auto py-4 
                        min-h-6 max-h-6 border-y border-TBD-primary-light dark:border-TBD-primary-dark ">
                        <AppEditStoresDebugSelectButton v-for="name in storeNames" :key="name" :name="name" />
                    </div>

                    <div class="flex gap-1 w-full grow overflow-hidden border-b border-TBD-primary-light dark:border-TBD-primary-dark">
                        
                        <VueJsonPretty editable showIcon :deep="globalStore.depth" v-model:data="newValueFormatted"    
                            class="w-1/2 overflow-auto h-full" />
                        
                        <div class="h-full w-1/2 overflow-auto flex flex-col border-l border-TBD-primary-light dark:border-TBD-primary-dark">
                            
                            <div class="font-bold py-2 text-base text-center text-TBD-error-light dark:text-TBD-error-dark bg-opacity-10  
                                border-b border-TBD-primary-light dark:border-TBD-primary-dark" 
                                style="background-color: rgba(210, 15, 76, 0.1)">
                                Be careful when directly modifying variables & calling functions in this context!
                            </div>

                            <div class="rounded overflow-auto p-1 h-full">
                                <AppEditStoresEditTagStore v-if="currentStore"
                                    :store="currentStore" :store-label="currentStoreLabel"/>
                            </div>

                        </div>
                    </div>
                </div>
                <div v-if="category === 'messages'"
                    class="flex flex-col gap-2 wh-full overflow-y-auto border-y border-TBD-primary-light 
                        dark:border-TBD-primary-dark relative py-2">                    
                    <TransitionGroup>
                        <AppPopup v-for="popup in popupHistory" :key="popup.id" :popup="popup"
                        class="w-fit"/>
                    </TransitionGroup>     
                </div>

            </div>

        </div>
    </Transition>

	<div v-if="isAuthorized" class="fixed bottom-0 right-1/2 translate-x-1/2 z-2000" :class="{'dark' : themeStore.isDarkMode}"
		@click="globalStore.debugOpen = !globalStore.debugOpen">
        <Icon class="text-4xl hover:cursor-pointer mr-2 opacity-50 hover:brightness-125"
            :class="!globalStore.debugOpen ? 'text-TBD-error-light dark:text-TBD-error-dark' : 'text-TBD-confirm-light dark:text-TBD-confirm-dark'"
            name="tabler:help-circle"/>
	</div>
</template>
