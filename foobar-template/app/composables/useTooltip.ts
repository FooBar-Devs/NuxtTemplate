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

// Define the type for the setTooltip function
type SetTooltip = (
    content?: string,
    type?: "top" | "left" | "right" | "bottom",
    css?: string,
    offset?: [number, number]
) => void;

const setTooltip: SetTooltip = (
    content = "",
    type = "top",
    css = "justify-center",
    offset = [0, 0]
    ) => {
    if (content) {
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
    }
};

// Provide tooltip and setTooltip
export function provideTooltip() {
    provide("tooltip", readonly(tooltip));
    provide("setTooltip", setTooltip);
}

export { tooltip, setTooltip }