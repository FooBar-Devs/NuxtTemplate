// App-wide state that does not belong to a feature store. Today: the debugger's preferences (dev builds only).
export const useGlobalStore = defineStore("globalStore", () => {
    const debugOpen = ref(false);           // AppDebugger panel (not persisted: always starts closed)
    const debugTab = ref<'stores' | 'messages' | 'console'>('stores'); // the debugger's open tab
    const depth = ref(2);                   // expanded levels in the debugger's state trees
    const storeSelected = ref("globalStore");

    // debugOpen stays as it is (resetting from the debugger must not close it)
    const $reset = () => {
        depth.value = 2;
        storeSelected.value = "globalStore";
    };

    return {
        debugOpen,
        debugTab,
        depth,
        storeSelected,
        $reset,
    };
}, {
    persist: {
        storage: localStorage,
        pick: ['debugTab', 'depth', 'storeSelected'],
        // obfuscated with VITE_CODE_ENCRYPTION_KEY when it is set (plain JSON otherwise), see utils/utils.ts
        serializer: {
            serialize: serializeState,
            deserialize: deserializeState,
        },
    },
});
