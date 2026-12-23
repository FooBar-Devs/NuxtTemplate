<!-- @version 1.2.0 (AppTooltip, see utils/componentVersions.ts) -->
<script setup lang="ts">
    const themeStore = useThemeStore();

    // HTML is allowed in tooltips (formatting), but sanitised: names from imported themes or user input can not inject markup
    const safeContent = computed(() => sanitizeHtml(tooltip.content));
    const mouseX = ref(0);
    const mouseY = ref(0);

    let tooltipWidth = 100;
    let tooltipHeight = 30;
    let tooltipElement = null as Element | null;


    // a full screen element shows only what is inside it, so the tooltip moves into it while one is open
    const fullscreenElement = shallowRef<Element | null>(null);
    const teleportTarget = computed(() => fullscreenElement.value ?? 'body');

    // Notes the element that is shown full screen now (none = the page)
    function trackFullscreen(): void {
        fullscreenElement.value = document.fullscreenElement;
    }

    const leftPosition = ref(0);
    const topPosition = ref(0);

    const handleMouseMove = (event: MouseEvent) => {
        
        if (!tooltip.active || !tooltipElement) return;

        mouseX.value = event.clientX;
        mouseY.value = event.clientY;

        tooltipWidth = tooltipElement.clientWidth;
        tooltipHeight = tooltipElement.clientHeight;

        let alignX = 0;
        let alignY = 0;
        
        // Calculate initial alignment based on tooltip type
        switch (tooltip.type) {
            case "top":
                alignX = 0;
                alignY = -tooltipHeight / 2 - 8;
                break;
            case "bottom":
                alignX = 0;
                alignY = tooltipHeight / 2 + 8;
                break;
            case "left":
                alignX = -tooltipWidth / 2 - 8;
                alignY = 0;
                break;
            case "right":
                alignX = tooltipWidth / 2 + 8;
                alignY = 0;
                break;
        }

        // Calculate preliminary positions
        let tempLeft = mouseX.value + tooltip.offsetx + alignX;
        let tempTop = mouseY.value + tooltip.offsety - tooltipHeight / 2 + alignY;
        let tempType = tooltip.type;
        let tempOffsetx = tooltip.offsetx;
        let tempOffsety = tooltip.offsety;

        // Adjust tooltip type only if it reaches boundaries
        if (tempType=== "top" && tempTop < 8) {
            tempType = "bottom";
            tempOffsety = -tooltip.offsety;
        } else if (tempType === "bottom" && tempTop + tooltipHeight > window.innerHeight - 8) {
            tempType = "top";
            tempOffsety = -tooltip.offsety;
        } else if (tempType === "left" && tempLeft - tooltipWidth / 2 < 8) {
            tempType = "right";
            tempOffsetx = -tooltip.offsetx;
        } else if (tempType === "right" && tempLeft + tooltipWidth / 2 > window.innerWidth - 8) {
            tempType = "left";
            tempOffsetx = -tooltip.offsetx;
        }

        // Recalculate alignment based on adjusted tooltip type
        switch (tempType) {
            case "top":
                alignX = 0;
                alignY = -tooltipHeight / 2 - 8;
                break;
            case "bottom":
                alignX = 0;
                alignY = tooltipHeight / 2 + 8;
                break;
            case "left":
                alignX = -tooltipWidth / 2 - 8;
                alignY = 0;
                break;
            case "right":
                alignX = tooltipWidth / 2 + 8;
                alignY = 0;
                break;
        }

        // Calculate final positions
        leftPosition.value = Math.min(
            window.innerWidth - tooltipWidth / 2 - 8,
            Math.max(mouseX.value + tempOffsetx + alignX, tooltipWidth / 2 + 8)
        );
        topPosition.value = Math.min(
            window.innerHeight - tooltipHeight - 8,
            Math.max(mouseY.value + tempOffsety - tooltipHeight / 2 + alignY, 8)
        );
    };

    // #region SAFETY NET: hides a tooltip whose mouseleave never came (element removed, disabled or covered, window left…)

        const route = useRoute();
        const OWNER_CHECK_MS = 200;

        const hide = () => { if (tooltip.active) setTooltip(); };

        // the owner left the page, or the pointer is no longer on it
        const checkOwner = () => {
            const owner = tooltipOwner.value;
            if (owner && !(owner.isConnected && owner.matches(':hover'))) hide();
        };

        // an owner can vanish while the mouse rests, without any event: look from time to time, only while a tooltip shows
        const { pause, resume } = useIntervalFn(checkOwner, OWNER_CHECK_MS, { immediate: false });
        watch(() => tooltip.active, (active) => active ? resume() : pause(), { immediate: true });

        // scrolling moves the owner away from the pointer; a list scrolling elsewhere does not matter
        const onScroll = (event: Event) => {
            const owner = tooltipOwner.value;
            if (!owner || (event.target as Node).contains(owner)) hide();
        };
        const onKeydown = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };
        const trackPointer = (event: PointerEvent) => { tooltipTouch.value = event.pointerType === 'touch'; };

        // capture: also when a component stops the event (removed on unmount by useEventListener)
        useEventListener(window, 'pointerover', trackPointer, { capture: true, passive: true });
        useEventListener(window, 'pointerdown', (event) => { trackPointer(event); hide(); }, { capture: true, passive: true });
        useEventListener(window, 'scroll', onScroll, { capture: true, passive: true });
        useEventListener(window, 'keydown', onKeydown, { capture: true });
        useEventListener(window, 'blur', hide);
        useEventListener(document, 'fullscreenchange', trackFullscreen);
        useEventListener(document.documentElement, 'mouseleave', hide);
        watch(() => route.path, hide);

    // #endregion

    onMounted(() => {
        window.addEventListener("mousemove", handleMouseMove);
        tooltipElement = document.getElementById("tooltip");
    });

    onBeforeUnmount(() => {
        window.removeEventListener("mousemove", handleMouseMove);
    });

    // new text has a new size: place it again at the last pointer position (without waiting for the mouse to move)
    watch(() => tooltip.content, () => {
        nextTick(() => handleMouseMove(new MouseEvent('mousemove', { clientX: mouseX.value, clientY: mouseY.value })));
    });
</script>

<template>
    <Teleport :to="teleportTarget">
        <div :style="{ left: leftPosition + 'px', top: topPosition + 'px' }"
            :class="[tooltip.active ? 'opacity-100' : 'opacity-0', tooltip.css, {'dark' : themeStore.isDarkMode}]" 
            class="z-20000 fixed pointer-events-none flex justify-center transition-opacity duration-300">

            <div id="tooltip" class="rounded dark:bg-UI-bg-dark/50 bg-UI-bg-light/50 
                dark:text-UI-text-light text-UI-text-dark px-2 py-1 flex justify-left 
                items-left absolute w-fit border ring-1 dark:ring-UI-bg-dark 
                ring-UI-bg-light dark:border-UI-bg-light border-UI-bg-dark 
                font-bold dark:font-normal drop-shadow-lg transition-500 backdrop-blur-sm">
                <div class="text-xs w-fit whitespace-nowrap" :innerHTML="safeContent"></div>
            </div>
            
        </div>
    </Teleport>
</template>