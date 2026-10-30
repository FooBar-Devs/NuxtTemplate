export interface DocsNavItem {
    title: string;
    description: string;
    path?: string;
    status: 'ready' | 'planned' | 'needs-review' | 'in-progress';
}

export interface DocsNavSection {
    title: string;
    items: DocsNavItem[];
}

export const docsSections: DocsNavSection[] = [
    {
        title: 'Getting Started',
        items: [
            {
                title: 'Overview',
                description: 'Browse the component docs, examples, and testing pages.',
                path: '/components',
                status: 'ready',
            },
            {
                title: 'Background Effect',
                description: 'Theme-backed background layer for positioned content containers.',
                path: '/components/text/bgeffect',
                status: 'ready',
            }
        ],
    },
    {
        title: 'Inputs',
        items: [
            {
                title: 'Text Input',
                description: 'Single-line input with vee-validate integration.',
                path: '/components/inputs/text',
                status: 'ready',
            },
            {
                title: 'Text Area Input',
                description: 'Multi-line input with auto-resizing, max length, and vee-validate integration.',
                path: '/components/inputs/textarea',
                status: 'ready',
            },
            {
                title: 'Number Input',
                description: 'Single-line input with increment/decrement buttons, wheel support & vee-validate integration.',
                path: '/components/inputs/number',
                status: 'ready',
            },
            {
                title: 'Checkbox Input',
                description: 'Single-line checkbox input with vee-validate integration.',
                path: '/components/inputs/checkbox',
                status: 'ready',
            },
            {
                title: 'Dropdown Input',
                description: 'Selection list patterns, examples, and behavior notes.',
                path: '/components/inputs/dropdown',
                status: 'ready',
            },
            {
                title: 'Color Input',
                description: 'Color picker trigger used by theme editing surfaces.',
                path: '/components/inputs/color',
                status: 'ready',
            },
        ],
    },
    {
        title: 'Input Helpers',
        items: [
            {
                title: 'Label',
                description: 'Reusable field label with description and required marker.',
                path: '/components/inputs/label',
                status: 'ready',
            },
            {
                title: 'Error Message',
                description: 'Animated validation feedback component.',
                path: '/components/inputs/errormessage',
                status: 'ready',
            },
            {
                title: 'Input Wrapper',
                description: 'Shared field wrapper for label, input, and error.',
                path: '/components/inputs/wrapper',
                status: 'ready',
            },
        ],
    },
    {
        title: 'Buttons',
        items: [
            {
                title: 'Button',
                description: 'Action variants, states, and usage guidance.',
                path: '/components/buttons',
                status: 'ready',
            },
            {
                title: 'Toggle Button',
                description: 'Compact binary switch with icon animations.',
                path: '/components/buttons/toggle',
                status: 'ready',
            },
            {
                title: 'Collapse Button',
                description: 'Directional compact trigger for collapsible UI panels.',
                path: '/components/buttons/collapse',
                status: 'ready',
            },
        ]
    }, 
    {
        title: 'Images',
        items: [

            {
                title: 'Image Preview',
                description: 'Square image preview with pixel-art detection.',
                path: '/components/images/preview',
                status: 'ready',
            },
        ]
    },
    {
        title: 'Text',
        items: [
            {
                title: 'Mark',
                description: 'Inline text highlight with color variants.',
                path: '/components/text/mark',
                status: 'ready',
            },
            {
                title: 'Line',
                description: 'Horizontal and vertical line with color variants.',
                path: '/components/text/line',
                status: 'ready',
            },
            {
                title: 'Resizable Div',
                description: 'Resizable container with configurable edges, corners, and constraints.',
                path: '/components/text/resizablediv',
                status: 'ready',
            },
            {
                title: 'BG Effect',
                description: 'Background effect with color variants.',
                path: '/components/text/bgeffect',
                status: 'ready',
            },
        ]
    }
];

export const docsReadyItems = docsSections.flatMap((section) =>
    section.items.filter((item) => item.status === 'ready')
);