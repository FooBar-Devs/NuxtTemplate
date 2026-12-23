<!-- @version 1.7.0 (InputsDropdown, see utils/componentVersions.ts) -->
<script setup lang="ts">
    import { inputBaseProps } from '~/utils/inputs/props';


    const themeStore = useThemeStore();

    const props = defineProps({
        // disabled, readonly, required, label, description, hint, hintAbsolute, errorAbsolute, messagesAbsolute, errorPosition, errorStyle, slim
        ...inputBaseProps,

        // v-model value
        modelValue: { 
            type: [Array, Object, String, Number, Boolean] as PropType<Record<string, any> | string | number | boolean | null | Array<Record<string, any> | string | number | boolean>>, 
            default: "", required: false, 
        },

        // dropdown data
        list: {
            type: Array as () => Array<{ name: any; value: string | any } | any>,
            default: () => ['Option 1', 'Option 2', 'Option 3'],
            required: false,
        },
        labelName:   { type: String, default: null, required: false },              // object property displayed as label
        emitName:    { type: String, default: null, required: false },              // object property emitted as value
        multiselect: { type: Boolean, default: false, required: false },            // enables multi-select mode

        // form field props
        name:            { type: String,  default: "",           required: false }, // input name/id (also used for form + validation)
        placeholder:     { type: String,  default: "",           required: false }, // placeholder text shown when empty

        // optional icon & compact mode
        icon:            { type: String, default: "",     required: false },        // Iconify icon

        // custom styling props
        inputClass:      { type: String, default: "", required: false },            // custom input classes
        listClass:       { type: String, default: "", required: false },            // custom dropdown list classes
        itemClass:       { type: String, default: "", required: false },            // custom dropdown item classes

        // dropdown sizing props
        dropdownHeight:      { type: Number, default: 48, required: false },        // input height (and item height when itemHeight is 0)
        itemHeight:          { type: Number, default: 0,  required: false },        // custom list item height (0 = use dropdownHeight)
        itemHeightOffset:    { type: Number, default: 0,  required: false },        // offset for item height (used for custom item slot)
        showItemsAmount:     { type: Number, default: 3,  required: false },        // maximum visible items (-1 = show all)

        // dropdown behavior props
        showEmittedValue:      { type: Boolean, default: false, required: false },  // display emitted object value
        showSelectedHighlight: { type: Boolean, default: true,  required: false },  // highlight selected item
        hideDefaultItemLabel:  { type: Boolean, default: false, required: false },  // hide default item label (when using the item slot)
        onlyPlaceholder:       { type: Boolean, default: false, required: false },  // always show placeholder instead of selected value
        closeOnSelect:         { type: Boolean, default: null,  required: false },  // close list after selecting (null = true for single, false for multiselect)
        deselectable:          { type: Boolean, default: false, required: false },  // single select: clicking the selected item clears the value (null)
        emptyText:             { type: String,  default: "Prazna lista", required: false }, // text shown when the list is empty
    });

    type Option = Record<string, any> | string | number | boolean;

    // reactive reference to field name
    const name = useFieldName(() => props.name, 'InputsDropdown'); // given name or a unique fallback

    // form field integration (vee-validate useField)
    // the field always holds the emitted value(s), never the whole option object (unless no emitName)
    const {
        value: inputValue,       // reactive dropdown value
        errorMessage,            // validation error message
        handleBlur,              // blur handler for validation
    } = useField<any>(name, undefined, {
        initialValue: props.modelValue, // initialize field with v-model value
    });

    const inputRef = ref<HTMLElement | null>(null);                                 // dropdown input container reference
    const inputField = ref<HTMLInputElement | null>(null);                          // hidden input reference
    const show = ref(false);                                                        // dropdown visibility state
    const listRendered = ref(false);                                                // items exist in the DOM (open or closing)
    const isBelow = ref(false);                                                     // whether dropdown opens below input
    const isOverflowVisible = ref(false);                                           // enables scrolling after animation
    const dropdownStyles = ref({ top: '0px', left: '0px', width: '0px' });          // dropdown position styles

    const TRANSITION_MS = 300; // matches .transition-height_opacity
    let transitionTimer: ReturnType<typeof setTimeout> | null = null;
    let positionFrame: number | null = null;

    // Vue event definitions
    const emit = defineEmits<{
        (e: 'update:modelValue', value: Option | Option[] | null): void;
        (e: 'itemSelected', value: Option | null): void;  // only fired by user selection
    }>();

    function getOptionValue(option: Option) {
        return props.emitName && typeof option === 'object' && option !== null
            ? option[props.emitName]
            : option;
    }

    // Stringified selected values, for cheap lookups in isSelected
    const selectedKeys = computed(() => {
        const values = props.multiselect
            ? (Array.isArray(inputValue.value) ? inputValue.value : [])
            : [inputValue.value];
        return new Set(values.map((value) => STRINGIFY(value)));
    });

    function isSelected(option: Option) {
        return selectedKeys.value.has(STRINGIFY(getOptionValue(option)));
    }

    // Currently selected list item(s), derived from the field value
    const selected = computed<Option | Option[] | null>(() => {
        if (props.multiselect) return props.list.filter(isSelected);
        return props.list.find(isSelected) ?? null;
    });

    const hasValue = computed(() => {
        if (props.multiselect) return Array.isArray(inputValue.value) && inputValue.value.length > 0;
        return inputValue.value !== null && inputValue.value !== undefined && inputValue.value !== '';
    });

    // Central update function (syncs local + parent state)
    function update(option: Option) {
        const newValue = getOptionValue(option);

        if (props.multiselect) {
            const currentValues = Array.isArray(inputValue.value) ? [...inputValue.value] : [];
            const selectedIndex = currentValues.findIndex((item) => STRINGIFY(item) == STRINGIFY(newValue));

            if (selectedIndex === -1) currentValues.push(newValue);
            else currentValues.splice(selectedIndex, 1);

            inputValue.value = currentValues;
            emit('update:modelValue', currentValues);
            return;
        }

        inputValue.value = newValue;
        emit('update:modelValue', newValue);
    }

    // Whether the list closes after a selection (defaults to single select only)
    const shouldCloseOnSelect = computed(() => props.closeOnSelect ?? !props.multiselect);

    function selectItem(option: Option) {
        if (props.disabled || props.readonly) return;

        if (!props.multiselect && isSelected(option)) {
            // clicking the selected item: deselect if allowed, otherwise ignore
            if (!props.deselectable) return;
            inputValue.value = null;
            emit('update:modelValue', null);
            emit('itemSelected', null);
        }
        else {
            update(option);
            emit('itemSelected', option);
        }

        if (shouldCloseOnSelect.value) setShow(false);
    }

    // Input and item height (slim shrinks the default 48px)
    const rowHeight = computed(() => props.slim && props.dropdownHeight == 48 ? 28 : props.dropdownHeight);

    // Calculates the dropdown height based on visible item count
    const dropdownHeightCalculated = computed(() => {
        const visible = props.showItemsAmount < 0 ? props.list.length : Math.min(props.list.length, props.showItemsAmount);
        if (props.itemHeight == 0) return rowHeight.value * visible;
        return props.itemHeight * visible + props.itemHeightOffset;
    });

    // Calculates dropdown position relative to the input (viewport coordinates, list is position: fixed)
    function calculateDropdownPosition() {
        if (!inputRef.value) return;

        const rect = inputRef.value.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        isBelow.value = spaceBelow >= dropdownHeightCalculated.value + 6 || spaceBelow >= spaceAbove;

        const top = Math.max(0, Math.min(isBelow.value ? rect.bottom : rect.top, window.innerHeight));

        dropdownStyles.value = {
            top: `${top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
        };
    }

    // Throttles repositioning to one measurement per frame
    function schedulePosition() {
        if (positionFrame !== null) return;
        positionFrame = requestAnimationFrame(() => {
            positionFrame = null;
            calculateDropdownPosition();
        });
    }

    // Position listeners are only active while the list is open
    function toggleListeners(active: boolean) {
        const method = active ? 'addEventListener' : 'removeEventListener';
        window[method]('resize', schedulePosition);
        window[method]('scroll', schedulePosition, true);
    }

    // Keep the field in sync when the parent changes modelValue
    watch(() => props.modelValue, (value) => {
        if (STRINGIFY(value) !== STRINGIFY(inputValue.value)) inputValue.value = value;
    }, { deep: true });

    // Updates positioning, listeners and overflow state when visibility changes
    watch(show, (isVisible) => {
        if (transitionTimer) clearTimeout(transitionTimer);
        toggleListeners(isVisible);

        if (isVisible) {
            listRendered.value = true;
            calculateDropdownPosition();
            transitionTimer = setTimeout(() => isOverflowVisible.value = true, TRANSITION_MS);
        } else {
            isOverflowVisible.value = false;
            transitionTimer = setTimeout(() => listRendered.value = false, TRANSITION_MS);
        }
    });

    onBeforeUnmount(() => {
        toggleListeners(false);
        if (transitionTimer) clearTimeout(transitionTimer);
        if (positionFrame !== null) cancelAnimationFrame(positionFrame);
    });

    // Controls dropdown visibility
    function setShow(value: boolean = !show.value) {
        show.value = value;
    }

    // Opens/closes the list from the input
    function toggleFromInput() {
        if (props.disabled) return;
        setShow(!show.value);
        inputField.value?.focus();
    }

    // Computes the value displayed inside the dropdown
    const displayValue = computed(() => {
        if (props.list.length === 0) return props.emptyText;

        if (props.placeholder && (!hasValue.value || props.onlyPlaceholder))
            return props.placeholder;

        const key = props.showEmittedValue ? props.emitName : props.labelName;
        const labelOf = (item: any) => key && typeof item === 'object' && item !== null ? item[key] : item;

        if (Array.isArray(selected.value))
            return selected.value.map(labelOf).join(', ');

        // fall back to the raw value when it is not (or no longer) in the list
        return labelOf(selected.value ?? inputValue.value);
    });

    // Expose dropdown positioning method to parent components
    defineExpose({ calculateDropdownPosition });

</script>

<template>
    <div class="relative flex flex-col w-full group"
        :class="[
            { 'text-xs': slim },
            { 'gap-2': label !== '' },
            { 'pointer-events-none opacity-25': list.length == 0 },
        ]">

        <InputsHelpersInputWrapper :hint="hint" :input-id="name" :label="label" :description="description" :required="required"
            :error-message="errorMessage" :error-absolute="errorAbsolute" :hint-absolute="hintAbsolute" :messages-absolute="messagesAbsolute"  :error-position="errorPosition" :error-style="errorStyle" :slim="slim">

            <!-- LABEL SLOT -->
            <template v-if="$slots.label" #label> <slot name="label"/> </template>
            <template v-if="$slots.description" #description> <slot name="description"/> </template>
            <template v-if="$slots.below" #below> <slot name="below"/> </template>

            <!-- INPUT SLOT -->
            <template #input>
                <div ref="inputRef" @focusout="setShow(false)" @mousedown.prevent="toggleFromInput"
                    role="combobox" :aria-expanded="show" :aria-controls="`${name}-list`"
                    :style="{ height: rowHeight + 'px' }"
                    class="relative px-2.5 flex-center-full overflow-hidden transition-300 cursor-pointer rounded-md backdrop-blur-sm"
                    :class="[
                        inputClass,
                        slim ? 'gap-1 pl-2' : 'gap-3',
                        show ? errorMessage
                                ? 'focus-within-input-ring-error focus-within-input-text-error'
                                : 'focus-within-input-ring focus-within-input-text'
                            : '',
                        errorMessage
                            ? 'input-ring-error input-text-error input-bg-error'
                            : 'input-ring input-text input-bg',

                        // disabled state opacity
                        { 'opacity-25' : disabled }, 

                        // readonly visual state
                        { 'opacity-50' : readonly && !disabled },

                        // disable cursor for all children when disabled
                        { 'cursor-not-allowed *:cursor-not-allowed' : disabled && !readonly },

                        // force text cursor for readonly input
                        { '[&>input]:cursor-text' : readonly },
                    ]">

                    <!-- OPTIONAL ICON -->
                    <div v-if="icon != ''" class="flex-center" 
                        :class="slim ? 'text-xl -ml-1' : 'text-2xl'">
                        <Icon :name="icon"/>
                    </div>

                    <!-- HIDDEN INPUT FIELD -->
                    <div class="relative flex items-center wh-full">
                        <input readonly ref="inputField" :name="name" :id="name" :value="!hasValue ? '' : typeof inputValue === 'object' ? STRINGIFY(inputValue) : inputValue"
                            @blur="handleBlur"
                            :disabled="disabled"
                            class="wh-full opacity-0 overflow-hidden peer pointer-events-none"/>

                        <!-- DISPLAY VALUE -->
                        <div class="absolute w-full bg-transparent overflow-x-auto whitespace-nowrap scrollbar-none">
                            {{ displayValue }}
                        </div>
                    </div>

                    <!-- EXPAND ICON -->
                    <div class="flex-center text-2xl rotate-90 transition-all"
                        :class="slim ? '-mr-2 scale-75' : 'scale-100'">
                        <Icon name="tabler:chevron-left" class="transition-scale cursor-pointer"
                            :class="show ? '-scale-100 text-UI-primary-light dark:text-UI-primary-dark' : ''"/>
                    </div>
                </div>
            </template>
        </InputsHelpersInputWrapper>

        <!-- DROPDOWN -->
        <Teleport to="body">
            <div class="fixed flex z-10" :class="isBelow ? '' : 'items-end'" :style="dropdownStyles">

                <!-- mousedown.prevent keeps focus on the input, so focusout only fires on a real blur -->
                <div @mousedown.prevent
                    :style="[
                        show
                            ? 'opacity: 100%; height: ' + dropdownHeightCalculated + 'px'
                            : 'height: 0px; opacity: 0%;',
                    ]"
                    :class="[
                        isOverflowVisible ? 'overflow-y-auto' : '',
                        themeStore.isDarkMode ? 'dark' : '',
                        isBelow ? 'mt-2' : 'mb-2',
                    ]"
                    class="w-full backdrop-blur-sm drop-shadow-lg rounded overflow-hidden transition-height_opacity 
                        absolute z-50 ring-1 ring-UI-text-dark/10">

                    <ul v-if="listRendered" :id="`${name}-list`" role="listbox" :aria-multiselectable="multiselect"
                        class="z-50 w-full text-left" 
                        :class="[
                            listClass,

                            // disabled state opacity
                            { 'opacity-25' : disabled }, 

                            // readonly visual state
                            { 'opacity-50' : readonly && !disabled },

                            // disable cursor for all children when disabled
                            { 'cursor-not-allowed *:cursor-not-allowed' : disabled && !readonly },
                        ]">

                        <!-- DROPDOWN ITEMS -->
                        <li v-for="(v, id) in list" :key="id"
                            role="option" :aria-selected="isSelected(v)"
                            @click="selectItem(v)"
                            :style="{ height: rowHeight + 'px' }"
                            class="flex items-center cursor-pointer z-50 whitespace-nowrap transition-100"
                            :class="[
                                itemClass,
                                slim ? 'px-2 text-xs' : 'px-5 text-sm',

                                isSelected(v) && showSelectedHighlight
                                    ? [
                                        `bg-UI-primary-light dark:bg-UI-primary-dark font-bold
                                        text-UI-text-light dark:text-UI-text-dark`,

                                        { 'cursor-default!': !multiselect && !deselectable },

                                        multiselect || deselectable
                                            ? `hover:bg-UI-primary-light/75 dark:hover:bg-UI-primary-dark/75`
                                            : '',
                                    ]
                                    : disabled || readonly
                                        ? `bg-UI-bg-light/60 dark:bg-UI-bg-dark/60
                                        text-UI-text-dark/75 dark:text-UI-text-light/75 pointer-events-none`
                                        : `bg-UI-bg-light/60 dark:bg-UI-bg-dark/60
                                        hover:bg-UI-primary-light/60 dark:hover:bg-UI-primary-dark/60
                                        text-UI-text-dark/75 dark:text-UI-text-light/75
                                        hover:text-UI-text-light dark:hover:text-UI-text-dark`,
                            ]">

                            <!-- CUSTOM ITEM SLOT -->
                            <slot name="item" :item="v" :id="id"
                                :selected="isSelected(v)"/>

                            <!-- DEFAULT ITEM LABEL -->
                            <span v-if="!hideDefaultItemLabel" :class="{ 'min-w-0 truncate': multiselect }">
                                {{ labelName && typeof v === 'object' ? v[labelName as keyof typeof v] : v }}
                            </span>

                            <!-- SELECTED CHECK: multiselect only (aria-selected already says it) -->
                            <Icon v-if="multiselect && isSelected(v)" name="tabler:check" aria-hidden="true"
                                class="shrink-0 ml-auto" :class="slim ? 'text-base' : 'text-xl'"/>

                        </li>

                    </ul>
                </div>
            </div>
        </Teleport>
    </div>
</template>