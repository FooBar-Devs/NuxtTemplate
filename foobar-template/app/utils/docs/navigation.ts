export interface DocsNavItem {
    title: string;
    description: string;
    path?: string;
    icon: string;
}

export interface DocsNavSection {
    title: string;
    icon?: string;          // shown in the docs navigation next to the section title
    description?: string;   // what the section groups (tooltip in the navigation)
    items: DocsNavItem[];
}

// The docs navigation, in reading order: guidelines first, then the components (inputs ⇒ helpers ⇒ buttons ⇒ text ⇒
// containers ⇒ feedback), then the app-wide features (theming, app tools). New pages go into the section that fits.
export const docsSections: DocsNavSection[] = [
    {
        title: '',
        items: [
            {
                title: 'FooBar UI - Overview',
                description: `FooBar UI is a collection of reusable components and patterns for building web applications with a consistent look and feel.
                    It's main goal is theme customization utilizing Tailwind CSS.`,
                path: '/components',
                icon: 'tabler:layout-dashboard',
            },
        ],
    },
    {
        title: 'Guidelines',
        icon: 'tabler:book',
        description: 'How to design and write code for the project',
        items: [
            {
                title: 'UI Guidelines',
                description: 'Colors, surfaces, typography, spacing, states, motion and layering rules for building screens.',
                path: '/components/guidelines/ui',
                icon: 'tabler:brush',
            },
            {
                title: 'Code Guidelines',
                description: 'Project structure, naming, component anatomy and coding conventions.',
                path: '/components/guidelines/code',
                icon: 'tabler:code',
            },
            {
                title: 'Languages (i18n)',
                description: 'Croatian and English: message files, translate(), plurals, adding keys and languages, the check script.',
                path: '/components/guidelines/i18n',
                icon: 'tabler:language',
            },
        ],
    },
    {
        title: 'Inputs',
        icon: 'tabler:forms',
        description: 'Form fields with validation',
        items: [
            {
                title: 'Text Input',
                description: 'Single-line input with vee-validate integration.',
                path: '/components/inputs/text',
                icon: 'tabler:forms',
            },
            {
                title: 'Text Area Input',
                description: 'Multi-line input with auto-resizing, max length, and vee-validate integration.',
                path: '/components/inputs/textarea',
                icon: 'tabler:align-left',
            },
            {
                title: 'Number Input',
                description: 'Single-line input with increment/decrement buttons, wheel support & vee-validate integration.',
                path: '/components/inputs/number',
                icon: 'tabler:number-123',
            },
            {
                title: 'Checkbox Input',
                description: 'Single-line checkbox input with vee-validate integration.',
                path: '/components/inputs/checkbox',
                icon: 'tabler:checkbox',
            },
            {
                title: 'Radio Group',
                description: 'One choice out of several: radio options in a column, a row or cards, with vee-validate integration.',
                path: '/components/inputs/radiogroup',
                icon: 'tabler:circle-dot',
            },
            {
                title: 'Dropdown Input',
                description: 'Selection list patterns, examples, and behavior notes.',
                path: '/components/inputs/dropdown',
                icon: 'tabler:selector',
            },
            {
                title: 'Color Input',
                description: 'Color picker trigger used by theme editing surfaces.',
                path: '/components/inputs/color',
                icon: 'tabler:palette',
            },
        ],
    },
    {
        title: 'Input Helpers',
        icon: 'tabler:tool',
        description: 'The parts every field is built from',
        items: [
            {
                title: 'Input Wrapper',
                description: 'Shared field wrapper for label, input, hint, and error.',
                path: '/components/inputs/helpers/wrapper',
                icon: 'tabler:box-margin',
            },
            {
                title: 'Label',
                description: 'Reusable field label with description and required marker.',
                path: '/components/inputs/helpers/label',
                icon: 'tabler:tag',
            },
            {
                title: 'Messages',
                description: 'Hint and error message on one line under an input.',
                path: '/components/inputs/helpers/messages',
                icon: 'tabler:layout-bottombar',
            },
            {
                title: 'Hint',
                description: 'Helper text under an input, styled like the error message.',
                path: '/components/inputs/helpers/hint',
                icon: 'tabler:info-circle',
            },
            {
                title: 'Error Message',
                description: 'Animated validation feedback component.',
                path: '/components/inputs/helpers/errormessage',
                icon: 'tabler:alert-circle',
            },
        ],
    },
    {
        title: 'Buttons',
        icon: 'tabler:click',
        description: 'Actions, toggles and tabs',
        items: [
            {
                title: 'Button',
                description: 'Action variants, states, and usage guidance.',
                path: '/components/buttons',
                icon: 'tabler:click',
            },
            {
                title: 'Toggle Button',
                description: 'Compact binary switch with icon animations.',
                path: '/components/buttons/toggle',
                icon: 'tabler:toggle-right',
            },
            {
                title: 'Tabs',
                description: 'Tab bar with sliding highlight, optional panels and keyboard navigation.',
                path: '/components/buttons/tabs',
                icon: 'tabler:layout-navbar',
            },
            {
                title: 'Collapse Button',
                description: 'Directional compact trigger for collapsible UI panels.',
                path: '/components/buttons/collapse',
                icon: 'tabler:layout-sidebar-left-collapse',
            },
        ],
    },
    {
        title: 'Text',
        icon: 'tabler:typography',
        description: 'Inline text helpers',
        items: [
            {
                title: 'Mark',
                description: 'Inline text highlight with color variants.',
                path: '/components/text/mark',
                icon: 'tabler:highlight',
            },
            {
                title: 'Line',
                description: 'Horizontal and vertical line with color variants.',
                path: '/components/text/line',
                icon: 'tabler:separator',
            },
        ],
    },
    {
        title: 'Containers',
        icon: 'tabler:box',
        description: 'Surfaces, layout and images',
        items: [
            {
                title: 'Block',
                description: 'Themed content container with optional horizontal or vertical collapsing.',
                path: '/components/containers/block',
                icon: 'tabler:square-rounded',
            },
            {
                title: 'Card',
                description: 'Small info card: eyebrow, icon, title and text on a field, glass or solid surface.',
                path: '/components/containers/card',
                icon: 'tabler:id',
            },
            {
                title: 'BG Effect',
                description: 'Background effect with color variants.',
                path: '/components/containers/bgeffect',
                icon: 'tabler:background',
            },
            {
                title: 'Resizable Div',
                description: 'Resizable container with configurable edges, corners, and constraints.',
                path: '/components/containers/resizablediv',
                icon: 'tabler:arrows-diagonal',
            },
            {
                title: 'Panels',
                description: 'Dockable panels like VS Code and Blender: tab groups that split, merge, move, resize, fold and maximize.',
                path: '/components/containers/panels',
                icon: 'tabler:layout-board-split',
            },
            {
                title: 'Image Preview',
                description: 'Image box with fit, zoom, lens, comparison slider and fullscreen.',
                path: '/components/containers/imagepreview',
                icon: 'tabler:photo',
            },
            {
                title: 'Image Lightbox',
                description: 'Fullscreen image viewer with zoom, gallery and tools.',
                path: '/components/containers/imagelightbox',
                icon: 'tabler:arrows-maximize',
            },
        ],
    },
    {
        title: 'Feedback',
        icon: 'tabler:message',
        description: 'Telling the user what happened',
        items: [
            {
                title: 'Popups',
                description: 'Short self-closing messages after an action, with highlights, pause on hover and screen-reader support.',
                path: '/components/feedback/popups',
                icon: 'tabler:message-2',
            },
            {
                title: 'Dialogs',
                description: 'Confirm and prompt dialogs that return a promise, with destructive mode, validation and a queue.',
                path: '/components/feedback/dialogs',
                icon: 'tabler:message-question',
            },
            {
                title: 'Tooltip',
                description: 'Hover hint that follows the pointer, added with the v-tip directive.',
                path: '/components/feedback/tooltip',
                icon: 'tabler:message-circle',
            },
            {
                title: 'Context Menu',
                description: 'Right-click and "⋯" menus with icons, shortcuts, checkbox and radio items, submenus and full keyboard support.',
                path: '/components/feedback/contextmenu',
                icon: 'tabler:menu-2',
            },
            {
                title: 'Tutorial',
                description: 'Guided tours that highlight elements step by step, with keyboard control and an app intro tour.',
                path: '/components/feedback/tutorial',
                icon: 'tabler:route',
            },
        ],
    },
    {
        title: 'Theming',
        icon: 'tabler:palette',
        description: 'Look of the whole app',
        items: [
            {
                title: 'Themes',
                description: 'Colour themes with light and dark variants, animated switching, custom themes and import / export.',
                path: '/components/app/themes',
                icon: 'tabler:palette',
            },
            {
                title: 'Background & Effects',
                description: 'Decorative theme images behind the page, their visual editor, and the animated effect of each theme.',
                path: '/components/app/fun',
                icon: 'tabler:photo',
            },
            {
                title: 'Settings',
                description: 'Floating settings window: language, quick actions, glass, radius, font, effect, themes, colours and images.',
                path: '/components/app/settings',
                icon: 'tabler:settings',
            },
        ],
    },
    {
        title: 'App',
        icon: 'tabler:app-window',
        description: 'App-wide tools around the pages',
        items: [
            {
                title: 'Quick Actions',
                description: 'Top-right strip of toggle buttons: theme, images, dark mode, bug report, settings and version.',
                path: '/components/app/quickactions',
                icon: 'tabler:layout-grid',
            },
            {
                title: 'Search (Runner)',
                description: 'Ctrl+K search for actions, themes and pages, with a calculator (Spotlight / KRunner style).',
                path: '/components/app/runner',
                icon: 'tabler:search',
            },
            {
                title: 'Report Bug',
                description: 'Bug report with screenshot, e-mail preview and EmailJS sending.',
                path: '/components/app/reportbug',
                icon: 'tabler:bug',
            },
            {
                title: 'Version History',
                description: 'Release notes dialog and the single source of the app version.',
                path: '/components/app/versionhistory',
                icon: 'tabler:history',
            },
            {
                title: 'Debugger',
                description: 'Development-only store editor, command console and popup history.',
                path: '/components/app/debugger',
                icon: 'tabler:terminal-2',
            },
        ],
    },
];

export const docsItems = docsSections.flatMap((section) => section.items);

// Finds the nav item for a given route path
export const findDocsItem = (path: string) => docsItems.find((item) => item.path === path);