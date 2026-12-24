export interface DocsNavItem {
    title: string;
    description: string;
    path?: string;
    icon: string;
    component?: VersionedComponent; // shows its version (utils/componentVersions.ts) in the navigation and on the page
    guide?: VersionedGuide;         // same for a guide page (guideVersions)
}

// Version entry of a docs page (component or guide), if it has one
export const docsItemVersion = (item?: DocsNavItem): ComponentVersion | undefined =>
    item?.component ? componentVersions[item.component]
        : item?.guide ? guideVersions[item.guide]
        : undefined;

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
                guide: 'GuideUI',
                icon: 'tabler:brush',
            },
            {
                title: 'Code Guidelines',
                description: 'Project structure, naming, component anatomy and coding conventions.',
                path: '/components/guidelines/code',
                guide: 'GuideCode',
                icon: 'tabler:code',
            },
            {
                title: 'Languages (i18n)',
                description: 'Croatian and English: message files, translate(), plurals, adding keys and languages, the check script.',
                path: '/components/guidelines/i18n',
                guide: 'GuideI18n',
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
                component: 'InputsText',
                icon: 'tabler:forms',
            },
            {
                title: 'Text Area Input',
                description: 'Multi-line input with auto-resizing, max length, and vee-validate integration.',
                path: '/components/inputs/textarea',
                component: 'InputsTextArea',
                icon: 'tabler:align-left',
            },
            {
                title: 'Number Input',
                description: 'Single-line input with increment/decrement buttons, wheel support & vee-validate integration.',
                path: '/components/inputs/number',
                component: 'InputsNumber',
                icon: 'tabler:number-123',
            },
            {
                title: 'Checkbox Input',
                description: 'Single-line checkbox input with vee-validate integration.',
                path: '/components/inputs/checkbox',
                component: 'InputsCheckBox',
                icon: 'tabler:checkbox',
            },
            {
                title: 'Radio Group',
                description: 'One choice out of several: radio options in a column, a row or cards, with vee-validate integration.',
                path: '/components/inputs/radiogroup',
                component: 'InputsRadioGroup',
                icon: 'tabler:circle-dot',
            },
            {
                title: 'Dropdown Input',
                description: 'Selection list patterns, examples, and behavior notes.',
                path: '/components/inputs/dropdown',
                component: 'InputsDropdown',
                icon: 'tabler:selector',
            },
            {
                title: 'Color Input',
                description: 'Color picker trigger used by theme editing surfaces.',
                path: '/components/inputs/color',
                component: 'InputsColor',
                icon: 'tabler:palette',
            },
            {
                title: 'File Input',
                description: 'Dropzone and file picker with type, size and count limits and a list of chosen files.',
                path: '/components/inputs/file',
                component: 'InputsFile',
                icon: 'tabler:file-upload',
            },
            {
                title: 'List Picker',
                description: 'Numbered chips to select, add, remove and drag-reorder the items of a list (questions, groups, slides).',
                path: '/components/inputs/listpicker',
                component: 'InputsListPicker',
                icon: 'tabler:list-numbers',
            },
            {
                title: 'Markdown Editor',
                description: 'Markdown field with Visual, Code and Preview panels, embedded images and a length limit.',
                path: '/components/inputs/markdowneditor',
                component: 'InputsMarkdownEditor',
                icon: 'tabler:markdown',
            },
            {
                title: 'Markdown',
                description: 'Rendered, sanitized Markdown with highlighted code and reader settings (size, spacing, font).',
                path: '/components/inputs/markdown',
                component: 'InputsMarkdown',
                icon: 'tabler:file-text',
            },
            {
                title: 'Code Editor',
                description: 'Monaco code editor with shared settings, a length limit, Ctrl + wheel zoom and closing HTML tags.',
                path: '/components/inputs/monacoeditor',
                component: 'InputsMonacoEditorWrapper',
                icon: 'tabler:code',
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
                component: 'InputsHelpersInputWrapper',
                icon: 'tabler:box-margin',
            },
            {
                title: 'Label',
                description: 'Reusable field label with description and required marker.',
                path: '/components/inputs/helpers/label',
                component: 'InputsHelpersLabel',
                icon: 'tabler:tag',
            },
            {
                title: 'Messages',
                description: 'Hint and error message on one line under an input.',
                path: '/components/inputs/helpers/messages',
                component: 'InputsHelpersMessages',
                icon: 'tabler:layout-bottombar',
            },
            {
                title: 'Hint',
                description: 'Helper text under an input, styled like the error message.',
                path: '/components/inputs/helpers/hint',
                component: 'InputsHelpersHint',
                icon: 'tabler:info-circle',
            },
            {
                title: 'Error Message',
                description: 'Animated validation feedback component.',
                path: '/components/inputs/helpers/errormessage',
                component: 'InputsHelpersErrorMessage',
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
                component: 'ButtonsButton',
                icon: 'tabler:click',
            },
            {
                title: 'Toggle Button',
                description: 'Compact binary switch with icon animations.',
                path: '/components/buttons/toggle',
                component: 'ButtonsToggleButton',
                icon: 'tabler:toggle-right',
            },
            {
                title: 'Tabs',
                description: 'Tab bar with sliding highlight, optional panels and keyboard navigation.',
                path: '/components/buttons/tabs',
                component: 'ButtonsTabs',
                icon: 'tabler:layout-navbar',
            },
            {
                title: 'Collapse Button',
                description: 'Directional compact trigger for collapsible UI panels.',
                path: '/components/buttons/collapse',
                component: 'ButtonsCollapseButton',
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
                component: 'TextMark',
                icon: 'tabler:highlight',
            },
            {
                title: 'Line',
                description: 'Horizontal and vertical line with color variants.',
                path: '/components/text/line',
                component: 'TextLine',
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
                component: 'ContainersBlock',
                icon: 'tabler:square-rounded',
            },
            {
                title: 'Card',
                description: 'Small info card: eyebrow, icon, title and text on a field, glass or solid surface.',
                path: '/components/containers/card',
                component: 'ContainersCard',
                icon: 'tabler:id',
            },
            {
                title: 'BG Effect',
                description: 'Background effect with color variants.',
                path: '/components/containers/bgeffect',
                component: 'ContainersBGEffect',
                icon: 'tabler:background',
            },
            {
                title: 'Resizable Div',
                description: 'Resizable container with configurable edges, corners, and constraints.',
                path: '/components/containers/resizablediv',
                component: 'ContainersResizableDiv',
                icon: 'tabler:arrows-diagonal',
            },
            {
                title: 'Panels',
                description: 'Dockable panels like VS Code and Blender: tab groups that split, merge, move, resize, fold and maximize.',
                path: '/components/containers/panels',
                component: 'ContainersPanels',
                icon: 'tabler:layout-board-split',
            },
            {
                title: 'Image Preview',
                description: 'Image box with fit, zoom, lens, comparison slider and fullscreen.',
                path: '/components/containers/imagepreview',
                component: 'ContainersImagePreview',
                icon: 'tabler:photo',
            },
            {
                title: 'Image Lightbox',
                description: 'Fullscreen image viewer with zoom, gallery and tools.',
                path: '/components/containers/imagelightbox',
                component: 'ContainersImageLightbox',
                icon: 'tabler:arrows-maximize',
            },
            {
                title: 'Video Preview',
                description: 'A live stream or video file in an image-preview frame, with zoom, pan and full screen.',
                path: '/components/containers/videopreview',
                component: 'ContainersVideoPreview',
                icon: 'tabler:video',
            },
            {
                title: 'Settings Popover',
                description: 'Glass panel with settings under its button: title, reset, close and sections.',
                path: '/components/containers/settingspopover',
                component: 'ContainersSettingsPopover',
                icon: 'tabler:adjustments',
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
                component: 'AppPopups',
                icon: 'tabler:message-2',
            },
            {
                title: 'Dialogs',
                description: 'Confirm and prompt dialogs that return a promise, with destructive mode, validation and a queue.',
                path: '/components/feedback/dialogs',
                component: 'AppPromptDialog',
                icon: 'tabler:message-question',
            },
            {
                title: 'Tooltip',
                description: 'Hover hint that follows the pointer, added with the v-tip directive.',
                path: '/components/feedback/tooltip',
                component: 'AppTooltip',
                icon: 'tabler:message-circle',
            },
            {
                title: 'Context Menu',
                description: 'Right-click and "⋯" menus with icons, shortcuts, checkbox and radio items, submenus and full keyboard support.',
                path: '/components/feedback/contextmenu',
                component: 'AppContextMenu',
                icon: 'tabler:menu-2',
            },
            {
                title: 'Tutorial',
                description: 'Guided tours that highlight elements step by step, with keyboard control and an app intro tour.',
                path: '/components/feedback/tutorial',
                component: 'AppTutorial',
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
                guide: 'GuideThemes',
                icon: 'tabler:palette',
            },
            {
                title: 'Theme Contrast',
                description: 'One theme in light and dark mode side by side: live components, WCAG contrast of every text, fill and ring, colour vision simulation.',
                path: '/components/app/themecontrast',
                guide: 'GuideThemeContrast',
                icon: 'tabler:contrast',
            },
            {
                title: 'Background & Effects',
                description: 'Decorative theme images behind the page, their visual editor, and the animated effect of each theme.',
                path: '/components/app/fun',
                component: 'AppBackground',
                icon: 'tabler:photo',
            },
            {
                title: 'Settings',
                description: 'Floating settings window: language, quick actions, glass, radius, font, effect, themes, colours and images.',
                path: '/components/app/settings',
                component: 'AppSettings',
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
                component: 'AppQuickActions',
                icon: 'tabler:layout-grid',
            },
            {
                title: 'Search (Runner)',
                description: 'Ctrl+K search for actions, themes and pages, with a calculator (Spotlight / KRunner style).',
                path: '/components/app/runner',
                component: 'AppRunner',
                icon: 'tabler:search',
            },
            {
                title: 'Report Bug',
                description: 'Bug report with screenshot, e-mail preview and EmailJS sending.',
                path: '/components/app/reportbug',
                component: 'AppReportBugDialog',
                icon: 'tabler:bug',
            },
            {
                title: 'Version History',
                description: 'Release notes dialog and the single source of the app version.',
                path: '/components/app/versionhistory',
                component: 'AppVersionHistoryDialog',
                icon: 'tabler:history',
            },
            {
                title: 'Debugger',
                description: 'Development-only store editor, command console and popup history.',
                path: '/components/app/debugger',
                component: 'AppDebugger',
                icon: 'tabler:terminal-2',
            },
        ],
    },
];

export const docsItems = docsSections.flatMap((section) => section.items);

// Finds the nav item for a given route path
export const findDocsItem = (path: string) => docsItems.find((item) => item.path === path);
// A section's own page (all its pages as cards): /components/section/<slug>, the slug made from the title
// ('Input Helpers' ⇒ 'input-helpers'). The overview section has no title and no page.
export const docsSectionSlug = (section: DocsNavSection) => section.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const docsSectionPath = (section: DocsNavSection) => section.title ? `/components/section/${docsSectionSlug(section)}` : undefined;

// Finds the section for a slug (section pages) or for a section page's route path
export const findDocsSection = (slug: string) => docsSections.find((section) => section.title && docsSectionSlug(section) === slug);
export const findDocsSectionByPath = (path: string) => docsSections.find((section) => docsSectionPath(section) === path);
