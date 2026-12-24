<!-- @version 1.5.0 (InputsColor, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputStateProps } from '~/utils/inputs/props';

    const themeStore = useThemeStore();

    const props = defineProps({
        // v-model value (any CSS colour, or a gradient in gradient mode)
        modelValue:   { type: String,  default: 'rgb(255, 255, 255)', required: false },

        // field props
        name:         { type: String,  default: '',    required: false }, // name/id (also used for form + validation)
        label:        { type: String,  default: '',    required: false }, // label next to the swatch
        required:     { type: Boolean, default: false, required: false }, // marks field as required

        // state props
        ...inputStateProps,  // disabled (swatch can not be opened), readonly (value visible and copyable, not changeable)

        // swatch & extras
        swatchSize:   { type: Number,  default: 16,    required: false }, // swatch size in px
        showValue:    { type: Boolean, default: false, required: false }, // shows the value as text next to the label
        editable:     { type: Boolean, default: false, required: false }, // value text is an input (applied on Enter/blur when valid)
        copyable:     { type: Boolean, default: false, required: false }, // shows a copy-to-clipboard button

        // Color picker configuration
        valueType:    { type: String as PropType<'HEX8' | 'RGBA' | 'RGB' | 'HEX'>,        default: 'RGB',   required: false }, // Type of color value returned by the component
        inputType:    { type: String as PropType<'RGB' | 'HSL' | 'HEX' | 'HSV' | 'CMYK'>, default: 'RGB',   required: false }, // Input type of colour values
        mode:         { type: String as PropType<'solid' | 'gradient'>,                   default: 'solid', required: false }, // Color picker mode (solid or gradient)

        // Color picker feature toggles
        showAlpha:      { type: Boolean, default: false, required: false }, // Indicates if the alpha channel should be shown in the color picker
        showColorList:  { type: Boolean, default: true,  required: false }, // Show color list (saved/preset colours) in the color picker
        showEyeDrop:    { type: Boolean, default: true,  required: false }, // Show eyedropper tool in the color picker
        showPickerMode: { type: Boolean, default: true,  required: false }, // Show picker mode toggle in the color picker
        showInputMenu:  { type: Boolean, default: true,  required: false }, // Show input menu in the color picker
        showInputSet:   { type: Boolean, default: true,  required: false }, // Show input set in the color picker

        // picker placement
        placement: { type: String as PropType<'bottom' | 'top' | 'left' | 'right'>, default: 'bottom', required: false }, // side of the swatch the picker opens on (the opposite one, then the others, when it does not fit)
        draggable: { type: Boolean, default: false, required: false }, // a handle on top of the picker moves it; it stays where it is dropped until it closes
        anchor:    { type: Object as PropType<HTMLElement | null>, default: null, required: false }, // element the picker opens next to instead of the swatch (e.g. the panel of colours, so it never covers them)

    });

    // Vue event definitions
    const emit = defineEmits<{
        (e: "update:modelValue", value: string): void;
        (e: "clickColor"): void; // picker opened
        (e: "leaveColor"): void; // picker closed
    }>();

    // given name or a unique fallback
    const name = useFieldName(() => props.name, 'InputsColor');

    // Optional form field integration (vee-validate useField)
    const { value: fieldValue, handleBlur, setValue } = useField<string>(name, undefined, {
        initialValue: props.modelValue,
    });

    // element references
    const swatchRef = ref<HTMLButtonElement | null>(null);
    const pickerEl = ref<HTMLElement | null>(null); // positioned wrapper around the (async) picker

    // color picker state
    const gadgetStyles = ref({ top: "0px", left: "0px" });
    const color = ref(props.modelValue); // value inside the open picker
    const active = ref(false);

    // ------------------------------------------------------------------ value sync

    // Central update function (field + v-model), skips unchanged values
    const update = function (value: string) {
        if (value === props.modelValue) return;
        setValue(value);
        emit("update:modelValue", value);
    }

    // picker -> v-model
    watch(color, (value) => update(value));

    // v-model -> field and open picker (undo, reset, theme switch while open)
    watch(() => props.modelValue, (value) => {
        if (value !== color.value) color.value = value;
        if (value !== fieldValue.value) setValue(value, false);
    });

    // ------------------------------------------------------------------ open / close

    function open() {
        if (props.disabled || props.readonly || active.value) return;
        color.value = props.modelValue;
        active.value = true;
        emit('clickColor');
    }

    function close(returnFocus = false) {
        if (!active.value) return;
        active.value = false;
        dragged.value = false;
        handleBlur();
        emit('leaveColor');
        if (returnFocus) swatchRef.value?.focus();
    }

    const toggle = () => active.value ? close() : open();

    // click outside (only listening while open); clicks on the swatch toggle instead
    let stopClickOutside: (() => void) | undefined;
    const onEscape = (event: Event) => { if ((event as KeyboardEvent).key === 'Escape') close(true); };

    // ------------------------------------------------------------------ positioning

    let positionFrame: number | null = null;
    const GAP = 4;

    // the sides to try, in order: the chosen one, its opposite, then the other two
    const PLACEMENT_ORDER = {
        bottom: ['bottom', 'top', 'right', 'left'],
        top:    ['top', 'bottom', 'right', 'left'],
        left:   ['left', 'right', 'bottom', 'top'],
        right:  ['right', 'left', 'bottom', 'top'],
    } as const;

    // Positions the picker on the first side of the swatch (or the anchor) where it fits, centred on it, kept inside the window.
    // A dragged picker keeps its place and is only kept inside the window.
    function calculateGadgetPosition() {
        if (!active.value || !swatchRef.value || !pickerEl.value) return;

        const parentRect = (props.anchor ?? swatchRef.value).getBoundingClientRect();
        const childRect = pickerEl.value.getBoundingClientRect();
        const { innerWidth: windowWidth, innerHeight: windowHeight } = window;
        const clamp = ({ top, left }: { top: number; left: number }) => ({
            top: Math.min(windowHeight - childRect.height, Math.max(top, 0)),
            left: Math.min(windowWidth - childRect.width, Math.max(left, 0)),
        });

        if (dragged.value) {
            const { top, left } = clamp({ top: childRect.top, left: childRect.left });
            gadgetStyles.value = { top: `${top}px`, left: `${left}px` };
            return;
        }

        const centerX = parentRect.left + parentRect.width / 2 - childRect.width / 2;
        const centerY = parentRect.top + parentRect.height / 2 - childRect.height / 2;
        const sides = {
            bottom: { top: parentRect.bottom + GAP, left: centerX },
            top:    { top: parentRect.top - childRect.height - GAP, left: centerX },
            right:  { top: centerY, left: parentRect.right + GAP },
            left:   { top: centerY, left: parentRect.left - childRect.width - GAP },
        };
        // fits: the side's own axis stays inside the window (the other axis is clamped)
        const fits = (side: keyof typeof sides) => side === 'bottom' || side === 'top'
            ? sides[side].top >= 0 && sides[side].top + childRect.height <= windowHeight
            : sides[side].left >= 0 && sides[side].left + childRect.width <= windowWidth;

        const side = PLACEMENT_ORDER[props.placement].find(fits) ?? props.placement;
        const { top, left } = clamp(sides[side]);
        gadgetStyles.value = { top: `${top}px`, left: `${left}px` };
    }

    // ------------------------------------------------------------------ dragging (draggable)

    const dragged = ref(false);          // moved by the user: no more automatic placement until it closes
    let dragOffset: { x: number; y: number } | null = null;
    let dragPoint: { x: number; y: number } | null = null;
    let dragFrame: number | null = null;

    // the handle is grabbed: remember where inside the picker
    function startDrag(event: PointerEvent) {
        if (!pickerEl.value || event.button !== 0) return;
        const rect = pickerEl.value.getBoundingClientRect();
        dragOffset = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        dragged.value = true;
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        event.preventDefault();
    }

    // follows the pointer, once per frame, inside the window
    function moveDrag(event: PointerEvent) {
        if (!dragOffset) return;
        dragPoint = { x: event.clientX, y: event.clientY };
        if (dragFrame !== null) return;
        dragFrame = requestAnimationFrame(() => {
            dragFrame = null;
            if (!dragOffset || !dragPoint || !pickerEl.value) return;
            const { width, height } = pickerEl.value.getBoundingClientRect();
            const left = Math.min(window.innerWidth - width, Math.max(dragPoint.x - dragOffset.x, 0));
            const top = Math.min(window.innerHeight - height, Math.max(dragPoint.y - dragOffset.y, 0));
            gadgetStyles.value = { top: `${top}px`, left: `${left}px` };
        });
    }

    // the handle is let go
    const endDrag = () => { dragOffset = null; dragPoint = null; };

    // one measurement per frame
    function schedulePosition() {
        if (positionFrame !== null) return;
        positionFrame = requestAnimationFrame(() => {
            positionFrame = null;
            calculateGadgetPosition();
        });
    }

    // picker size changes (gradient bar, input menu, async load) -> reposition
    useResizeObserver(pickerEl, schedulePosition);

    // listeners only while the picker is open
    watch(active, (isActive) => {
        const method = isActive ? 'addEventListener' : 'removeEventListener';
        window[method]('resize', schedulePosition);
        window[method]('scroll', schedulePosition, true);
        document[method]('keydown', onEscape);

        stopClickOutside?.();
        stopClickOutside = isActive
            ? onClickOutside(pickerEl, () => close(), { ignore: [swatchRef] })
            : undefined;

        if (isActive) nextTick(calculateGadgetPosition);
    });

    onBeforeUnmount(() => {
        if (active.value) active.value = false;
        window.removeEventListener('resize', schedulePosition);
        window.removeEventListener('scroll', schedulePosition, true);
        document.removeEventListener('keydown', onEscape);
        stopClickOutside?.();
        if (positionFrame !== null) cancelAnimationFrame(positionFrame);
        if (dragFrame !== null) cancelAnimationFrame(dragFrame);
    });

    // ------------------------------------------------------------------ swatch, value text, copy

    // checkerboard under the colour so transparency is visible
    const CHECKER = 'repeating-conic-gradient(#c8c8c8 0 25%, #ffffff 0 50%) 0 0 / 8px 8px';
    const isGradient = (value: string) => /gradient\(/i.test(value);

    const swatchStyle = computed(() => {
        const value = props.modelValue;
        const layer = isGradient(value) ? value : `linear-gradient(${value}, ${value})`;
        return {
            width: `${props.swatchSize}px`,
            height: `${props.swatchSize}px`,
            background: `${layer}, ${CHECKER}`,
        };
    });

    // editable value text: applied on Enter/blur when the browser accepts it
    const draft = ref<string | null>(null);
    const isValidColor = (value: string) =>
        isGradient(value) ? CSS.supports('background-image', value) : CSS.supports('color', value);

    function commitDraft() {
        if (draft.value === null) return;
        const value = draft.value.trim();
        draft.value = null;
        if (value && isValidColor(value)) {
            color.value = value; // also updates v-model through the watcher
            update(value);
        }
    }

    const { copy, copied, isSupported: canCopy } = useClipboard({ copiedDuring: 1500 });

    const { t } = useI18n();
    const swatchLabel = computed(() => t('ui.color.swatch', { label: props.label || t('ui.color.color'), value: props.modelValue }));

    // Expose methods for parent components
    defineExpose({ open, close, update, calculateGadgetPosition });

    // Color picker theme variables (used by the library and by the styles below)
    const colorPickerTheme = computed(() => {
        const dark = themeStore.isDarkMode;
        const text = dark ? 'text-light' : 'text-dark';
        const bg = dark ? 'bg-dark' : 'bg-light';
        const primary = dark ? 'primary-dark' : 'primary-light';
        return {
            '--cp-primary': `var(--color-UI-${primary})`,
            '--cp-container-bg': `color-mix(in srgb, var(--color-UI-${bg}) ${dark ? 75 : 50}%, transparent)`,
            '--cp-select-color': `color-mix(in srgb, var(--color-UI-${primary}) 75%, transparent)`,
            '--cp-range-border': dark ? 'var(--color-UI-text-dark)' : 'var(--color-UI-bg-light)',
            '--cp-range-shadow': `var(--color-UI-${primary})`,
            '--cp-container-shadow': `color-mix(in srgb, var(--color-UI-${dark ? 'bg-light' : 'bg-dark'}) 25%, transparent)`,
            '--cp-gray-100': `color-mix(in srgb, var(--color-UI-${text}) 25%, transparent)`,
            '--cp-gray-200': `color-mix(in srgb, var(--color-UI-${text}) 25%, transparent)`,
            '--cp-gray-300': `color-mix(in srgb, var(--color-UI-${text}) 50%, transparent)`,
            '--cp-gray-400': `color-mix(in srgb, var(--color-UI-${text}) 50%, transparent)`,
            '--cp-gray-500': `var(--color-UI-${text})`,
            '--cp-gray-600': `var(--color-UI-${text})`,
            '--cp-gray-700': `var(--color-UI-${text})`,
            '--cp-gray-800': `var(--color-UI-${text})`,
            '--cp-gray-900': `var(--color-UI-${text})`,
            '--cp-inverse-dark': 'color-mix(in srgb, var(--color-UI-text-light) 25%, transparent)',
            '--cp-inverse-white': 'color-mix(in srgb, var(--color-UI-text-light) 50%, transparent)',

            // own variables for the overrides below (one block for both modes)
            '--UI-cp-text': `var(--color-UI-${text})`,
                        '--UI-cp-bg': `var(--color-UI-${bg})`,
            '--UI-cp-border': `color-mix(in srgb, var(--color-UI-${dark ? 'bg-light' : 'bg-dark'}) 25%, transparent)`,
            '--UI-cp-primary': `var(--color-UI-${primary})`,
            '--UI-cp-on-primary': `var(--color-UI-${dark ? 'text-dark' : 'text-light'})`,
        };
    });
</script>

<template>
    <div class="relative flex flex-col">
        <div class="flex items-center gap-1.5">

            <!-- SWATCH -->
            <button ref="swatchRef" type="button" :id="name" :name="name"
                class="shrink-0 rounded-sm ring transition-150 outline-none
                    focus-visible:ring-2 focus-visible:ring-UI-primary-light dark:focus-visible:ring-UI-primary-dark"
                :class="[
                    disabled ? 'opacity-25 cursor-not-allowed'
                        : readonly ? 'opacity-50 cursor-default'
                        : 'cursor-pointer hover:scale-125',
                ]"
                :style="swatchStyle"
                :disabled="disabled"
                :aria-label="swatchLabel"
                aria-haspopup="dialog"
                :aria-expanded="active"
                :aria-readonly="readonly || undefined"
                @click="toggle"/>

            <!-- LABEL -->
            <label v-if="label" :for="name" class="text-xs pt-0.5"
:class="disabled ? 'opacity-25 cursor-not-allowed' : readonly ? 'cursor-default' : 'cursor-pointer'">
                {{ label }}<span v-if="required" class="text-UI-error-light dark:text-UI-error-dark"> *</span>
            </label>

            <!-- VALUE TEXT -->
            <input v-if="showValue && editable && !readonly && !disabled" type="text" spellcheck="false"
                :value="draft ?? modelValue" :aria-label="$t('ui.color.value', { label: label || $t('ui.color.color') })"
                class="min-w-0 flex-1 bg-transparent font-mono text-2xs opacity-75 outline-none rounded px-1 py-0.5
                    input-ring focus:ring-UI-primary-light dark:focus:ring-UI-primary-dark"
                @input="draft = ($event.target as HTMLInputElement).value"
                @keydown.enter.prevent="commitDraft" @keydown.esc="draft = null" @blur="commitDraft"/>
            <span v-else-if="showValue" class="min-w-0 truncate font-mono text-2xs opacity-75" :title="modelValue">
                {{ modelValue }}
            </span>

            <!-- COPY -->
            <button v-if="copyable && canCopy" type="button" class="flex-center shrink-0 opacity-50 hover:opacity-100 transition-150 cursor-pointer"
                :aria-label="copied ? $t('ui.color.copied') : $t('ui.color.copy')" @click="copy(modelValue)">
                <Icon :name="copied ? 'tabler:check' : 'tabler:copy'" class="text-sm"/>
            </button>
        </div>

        <!-- PICKER (teleported, lazy-loaded library) -->
        <Teleport to="body">
            <Transition enter-active-class="transition-opacity duration-300 ease-in-out" enter-from-class="opacity-0"
                leave-active-class="transition-opacity duration-300 ease-in-out" leave-to-class="opacity-0">
                <div v-if="active" ref="pickerEl" role="dialog" :aria-label="label ? $t('ui.color.pickerNamed', { label }) : $t('ui.color.picker')"
                    class="ui-color-picker fixed z-10 flex flex-col" :style="gadgetStyles">

                    <!-- DRAG HANDLE (draggable) -->
                    <div v-if="draggable" aria-hidden="true" v-tip="$t('ui.color.move')"
                        class="flex-center h-5 rounded-t-lg cursor-grab active:cursor-grabbing touch-none select-none
                            bg-UI-bg-light/80 dark:bg-UI-bg-dark/80 backdrop-blur-sm
                            text-UI-text-dark/60 dark:text-UI-text-light/60 hover:text-UI-text-dark dark:hover:text-UI-text-light transition-300"
                        @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag">
                        <Icon name="tabler:grip-horizontal" class="text-base"/>
                    </div>

                    <!-- theme variables inline on the picker root: they must beat the library's own [cp-theme] variables -->
                    <ColorPicker v-model="color"
                        :showAlpha="showAlpha"
                        :showColorList="showColorList"
                        :showEyeDrop="showEyeDrop"
                        :showPickerMode="showPickerMode"
                        :showInputMenu="showInputMenu"
                        :showInputSet="showInputSet"
                        :type="valueType"
                        :inputType="inputType"
                        :mode="mode"
                        :theme="themeStore.isDarkMode ? 'dark' : 'light'"
                        class="backdrop-blur-sm outline-UI-bg-dark/5 dark:outline-UI-bg-light/10"
                        :style="colorPickerTheme"/>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<style lang="scss">
    // Overrides for the picker library's internals (one block for light and dark, colours come from --UI-cp-* variables)
    .ui-color-picker .ck-cp-container {
        backdrop-filter: blur(8px);
        background-color: var(--cp-container-bg);

        * {
            fill: var(--UI-cp-text);
            border-color: var(--UI-cp-border);
        }

        .ck-cp-input-label, button, input, .ck-gradient-set-label, .cp-btn, .ck-cp-local-color-container * {
            color: var(--UI-cp-text);
        }

        .ck-cp-linear-angle-container input[type="range"] {
            background-color: var(--UI-cp-bg);
            outline: 1px solid color-mix(in srgb, var(--UI-cp-text) 25%, transparent);
        }
        .opacity_slider, .picker-hue-range-slider {
            outline: 1px solid color-mix(in srgb, var(--UI-cp-text) 25%, transparent);
        }

        .ck-gradient-set-label span {
            position: relative;
            left: 18px;
            color: var(--UI-cp-primary);
            &::before {
                position: absolute;
                bottom: -7px;
                left: -22px;
                font-weight: bold;
                font-size: 1.5rem; /* follows the user's text size */
                color: var(--UI-cp-text);
            }
        }

        .ck-cp-input-content * {
            transition: all .1s ease-in-out;
        }
        .ck-cp-input-label {
            border-radius: .25rem;
            background-color: var(--UI-cp-bg);
        }

        .ck-cp-input-checkbox-checked,
        .ck-cp-input-checkbox-unchecked {
            min-height: 16px;
            min-width: 16px;
            margin-top: 1px;
        }
        .ck-cp-input-checkbox-checked {
            background-color: var(--UI-cp-primary);
            * { fill: var(--UI-cp-on-primary); }
        }

        #cp-btn-eyedropper,
        .cp-main-btn {
            padding: 4px;
            margin: -4px;
            min-height: 28px;
            min-width: 28px;
            border-radius: .25rem;
        }
        .cp-btn {
            background-color: transparent;
            padding: 0 .5rem;
            margin: 0 -.5rem;
            &:last-child { margin-right: 0; }
        }
        #cp-btn-eyedropper,
        .cp-main-btn,
        .cp-btn {
            transition: all .1s ease-in-out;
            cursor: pointer;
            &:hover { background-color: color-mix(in srgb, var(--UI-cp-text) 10%, transparent); }
        }

        .ck-cp-color-item,
        .cp-btn-save-color {
            transition: all .1s ease-in-out;
            border: 1px solid color-mix(in srgb, var(--UI-cp-text) 50%, transparent);
            &:hover {
                scale: 1.1;
                border-color: color-mix(in srgb, var(--UI-cp-text) 75%, transparent);
            }
        }
        .cp-btn-save-color:hover {
            background-color: var(--UI-cp-bg);
            color: var(--UI-cp-text);
        }
    }
</style>
