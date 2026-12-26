import type { PropType } from "vue";

// Props shared by the form inputs (Text, TextArea, Number, Dropdown, CheckBox, RadioGroup, Color, File).
// Spread them into defineProps so every input has the same names, types, defaults and comments:
//     const props = defineProps({ ...inputBaseProps, ...ownProps });
// Import them explicitly (import { inputBaseProps } from '~/utils/inputs/props'), defineProps is hoisted.

// side of the error message under a field (the hint takes the other side)
export type ErrorPosition = 'left' | 'right';

// InputsCheckBox in a group (v-model is an array): the value one checkbox adds to the array
export type CheckBoxGroupValue = string | number | boolean | Record<string, unknown>;

// InputsRadioGroup: the value of an option, and an option (a plain string / number is shown as its own label)
export type RadioValue = string | number | boolean | Record<string, unknown>;
// which options of an InputsRadioGroup turn red on a validation error
export type RadioErrorHighlight = 'all' | 'selected';
export type RadioOption = {
    value: RadioValue;
    label: string;
    description?: string;   // helper text under the option's label
    icon?: string;          // Tabler icon before the label
    disabled?: boolean;     // this option only
};

// InputsFile: a file that was not added (reject event), and why: not in accept, over maxSize, over maxFiles, or over maxTotalSize
export type FileRejection = { file: File; reason: 'type' | 'size' | 'count' | 'total' };

// interaction state
export const inputStateProps = {
    disabled: { type: Boolean, default: false, required: false }, // disables input interaction
    readonly: { type: Boolean, default: false, required: false }, // read-only mode (visible, not changeable)
} as const;

// label area (see InputsHelpersLabel)
export const inputFieldProps = {
    required:    { type: Boolean, default: false, required: false }, // marks field as required (* + aria-required)
    label:       { type: String,  default: "",    required: false }, // label text
    description: { type: String,  default: "",    required: false }, // helper text under the label
    hint:        { type: String,  default: "",    required: false }, // helper text under the input, same line as the error (or #below slot)
    hintAbsolute: { type: Boolean, default: false, required: false }, // hint overlays below the input instead of pushing layout
} as const;

// error message (see InputsHelpersErrorMessage)
export const inputErrorProps = {
    errorAbsolute: { type: Boolean, default: false, required: false },                       // error overlays below the input instead of pushing layout
    messagesAbsolute: { type: Boolean, default: false, required: false },                    // hint and error both overlay (= hintAbsolute + errorAbsolute)
    errorPosition: { type: String as PropType<ErrorPosition>, default: "right", required: false }, // side of the error message
    errorStyle:    { type: String,  default: "",    required: false },                       // optional style override for the error container
} as const;

// compact variant
export const inputSlimProp = {
    slim: { type: Boolean, default: false, required: false }, // compact style
} as const;

// everything above
export const inputBaseProps = {
    ...inputStateProps,
    ...inputFieldProps,
    ...inputErrorProps,
    ...inputSlimProp,
} as const;
