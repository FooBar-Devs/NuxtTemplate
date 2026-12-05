export const useGlobalStore = defineStore("globalStore", () => {
    // shows admin-only entries (e.g. in the version history); set it from your auth / user data
    const isAdmin = ref(false);

    const updating = ref(false);

    const debugOpen = ref(false);
    const depth = ref(1);
    const storeSelected = ref("globalStore");

    const elementRefsDict = ref<Record<string, any>>({});

    const $reset = () => {
        isAdmin.value = false;
        updating.value = false;
    };

    return {
        isAdmin,
        updating,
        debugOpen,
        depth,
        storeSelected,
        elementRefsDict,
        $reset,
    };
}, {
    persist: {
        storage: localStorage,
        serializer: {
            serialize: serializeState,
            deserialize: deserializeState,
        }
    }
});
