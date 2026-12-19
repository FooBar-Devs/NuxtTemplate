interface TooltipState {
    content: string;
    offsetx: number;
    offsety: number;
    css: string;
    type: "top" | "left" | "right" | "bottom";
    active: boolean;
}

// Define tooltip state
const tooltip = reactive<TooltipState>({
    content: "",
    offsetx: 0,
    offsety: 0,
    css: "",
    type: "top",
    active: false,
});

// the element the tooltip belongs to: AppTooltip hides the tooltip once the pointer is no longer on it, or it is gone
const tooltipOwner = shallowRef<Element | null>(null);

// the last pointer was a finger (kept by AppTooltip): browsers fake a mouseenter after a tap, but never the mouseleave
const tooltipTouch = ref(false);

// without an explicit owner: the element whose @mouseenter handler is calling setTooltip right now
const hoveredOwner = () => {
    const event = window.event;
    return event?.type === 'mouseenter' && event.currentTarget instanceof Element ? event.currentTarget : null;
};

// Define the type for the setTooltip function
type SetTooltip = (
    content?: string,
    type?: "top" | "left" | "right" | "bottom",
    css?: string,
    offset?: [number, number],
    owner?: Element | null
) => void;

const setTooltip: SetTooltip = (
    content = "",
    type = "top",
    css = "justify-center",
    offset = [0, 0],
    owner = hoveredOwner()
    ) => {
    if (content && !tooltipTouch.value) {
        tooltipOwner.value = owner;
        Object.assign(tooltip, {
            content,
            offsetx: offset[0],
            offsety: offset[1],
            css,
            type,
            active: true,
        });
    } else {
        tooltip.active = false;
        tooltipOwner.value = null;
    }
};

// Provide tooltip and setTooltip
export function provideTooltip() {
    provide("tooltip", readonly(tooltip));
    provide("setTooltip", setTooltip);
}

export { tooltip, setTooltip, tooltipOwner, tooltipTouch }