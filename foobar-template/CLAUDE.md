# FooBar UI: instructions for coding agents

This is a themeable Vue component library and docs site. These rules are condensed from the guideline pages in
`app/pages/components/guidelines/` (`code.vue`, `ui.vue`). Follow them for every new or changed component, page or store.
Translations and i18n are out of scope for this file.

## Stack

- Nuxt 4 in SPA mode (`ssr: false`), file-based routing, auto-imports.
- Vue 3 with `<script setup lang="ts">` in every component.
- Tailwind CSS 4 with CSS-first config in `app/assets/css/main.css` (`@theme`, `@utility`, `@custom-variant`). There is no Tailwind JS config.
- Pinia setup stores, persisted to localStorage with pinia-plugin-persistedstate.
- VeeValidate + yup: every form input uses `useField`.
- @nuxt/icon with Tabler only: `<Icon name="tabler:…"/>`. Icons are bundled from a source scan, so write icon names as literal `'tabler:…'` strings, never build them from parts.
- VueUse is auto-imported.

## Project structure

```
app/
├─ app.vue                 app shell: quick actions, settings, tooltip, popups, pages
├─ assets/css/main.css     Tailwind config, theme tokens, custom utilities
├─ components/
│  ├─ app/                 app shell pieces: single files flat (Tooltip, Runner, Background…), features with parts in
│  │                       their own folder (context-menu/, debugger/, popups/, report-bug/, settings/ with theme/)
│  ├─ buttons/             Button, ToggleButton, CollapseButton, Tabs
│  ├─ inputs/              form controls (Text, Number, Dropdown, CheckBox, Color…)
│  │  └─ helpers/          building blocks for inputs (Label, Hint, ErrorMessage, Messages, InputWrapper)
│  ├─ text/                inline text elements (Mark, Line)
│  ├─ containers/          Block, Card, ResizableDiv, BGEffect, ImagePreview…
│  └─ docs/                the documentation site (shell, article, components)
├─ composables/            shared reactive helpers (useTooltip, usePopups…)
├─ pages/                  routes; docs pages live in pages/components/…
├─ plugins/                third-party registration, directives (v-tip)
├─ stores/                 Pinia stores (themeStore, globalStore)
├─ types/                  global .d.ts types (declare global)
└─ utils/                  pure helpers, grouped in folders (themes/, effects/, messages/, docs/, inputs/…)
scripts/docs_generator.py  GUI that generates a first docs page for a component
```

Put a file where its kind lives. Group components by what they are, not by the page that uses them. Helpers that only exist to build other components go into a `helpers/` subfolder.

A feature made of several components gets its own kebab-case folder. Its root file is named like the folder and its parts start with the folder name, so Nuxt does not repeat it: `app/popups/Popups.vue` ⇒ `<AppPopups>`, `app/popups/PopupsItem.vue` ⇒ `<AppPopupsItem>`. A feature that is a single file stays flat.

## Auto-imports: do not import these manually

- **Components**: the name is the folder path plus the file name in PascalCase, so `components/inputs/helpers/Label.vue` becomes `<InputsHelpersLabel>`. If a file name starts with its folder name, that part is not repeated.
- **Docs components**: `components/docs/components/*` get the `Docs` prefix without the path, for example `<DocsPanel>` and `<DocsPropsTable>`.
- **Composables and utils**: every export of `composables/**/*.ts` and `utils/**/*.ts` is global, at any depth. Export names must be unique across the project. Exported types are global too.
- **Stores**: `useThemeStore()` and the other stores are available everywhere.
- **Types**: global types are declared in `types/*.d.ts` inside `declare global`.
- Import only from libraries, and for types. The exception is `defineProps`, which is hoisted, so values spread into it must be imported explicitly (for example `inputBaseProps`).
- Moving a component to another folder changes its name. Update every usage and its docs page.
- After adding or removing files in `utils/` or `composables/`, run `npx nuxi prepare` so the generated types pick them up.

## Naming

| What | Rule | Example |
|---|---|---|
| Component files | PascalCase in lowercase folders | `containers/ResizableDiv.vue` |
| Pages | lowercase, one word per route segment | `pages/components/inputs/textarea.vue` |
| Composables | `useCamelCase.ts` | `composables/useTooltip.ts` |
| Stores | `camelCaseStore.ts` exporting `useXStore` | `stores/themeStore.ts` ⇒ `useThemeStore` |
| Variables, functions | camelCase; functions start with a verb | `selectedTheme`, `applyColorsToRoot()` |
| Constants | UPPER_SNAKE_CASE at the top of the script | `MAX_IMAGES`, `SNAP_DISTANCE` |
| Message keys | `WHAT_HAPPENED__TYPE` inside a `*_MSGS` object | `THEME_NAME_ALREADY_EXISTS__WARNING` |
| Global types | PascalCase; shared message types use the `T_` prefix | `ColorTheme`, `T_Message` |
| Props, emits | camelCase in script, kebab-case in templates | `errorPosition` ⇒ `:error-position` |
| Custom utilities | kebab-case, named by what they do | `flex-center`, `input-bg`, `transition-300` |

## Component anatomy

A single-file component is ordered script, then template, then style. Inside `<script setup>`, keep this order and skip the sections a component does not need:

1. Imports and local types (only what is not auto-imported).
2. Props, then models and emits.
3. Stores and composables.
4. Constants.
5. State (refs) and template refs.
6. Computed values.
7. Functions, each with a one-line comment above it.
8. Watchers.
9. Lifecycle. Always clean up what you add.
10. `defineExpose`.

Use `<style scoped>` only for transitions, keyframes or third-party overrides.

## Props

- Use the runtime object syntax `{ type, default, required }` for every prop, and write `required: false` out.
- Group props under a short comment and give each prop an inline comment. Align the columns.
- Use `PropType` for unions and literal types.
- Boolean props describe the non-default look or behaviour: `slim`, `vertical`, `disabled`.
- Props that override classes end with `Class`: `inputClass`, `expandedClass`.
- Form inputs spread `inputBaseProps` from `utils/inputs/props.ts` (disabled, readonly, required, label, description, hint, error*, slim) instead of copying them. Override a single prop after the spread when its default differs.
- Typed `defineProps<{…}>()` with `withDefaults` is fine for internal docs components.
- Every prop appears in the component's docs page.

```ts
import { inputBaseProps } from '~/utils/inputs/props';

const props = defineProps({
    ...inputBaseProps,

    // line orientation
    vertical:  { type: Boolean, default: false, required: false },

    // line thickness in pixels
    thickness: { type: Number,  default: 4,     required: false },
});
```

## Events and v-model

Emits are typed. A component with a value implements `v-model` through `modelValue` + `update:modelValue`. Route every change through one `update()` function, watch `modelValue` for outside changes, and expose `update`. Use `defineModel` for simple two-way state such as `v-model:open`.

```ts
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

// Central update function (syncs local + parent state)
const update = (value: string) => {
    emit('update:modelValue', value);
    inputValue.value = value;
};

// Keep internal value in sync if parent changes modelValue externally
watch(() => props.modelValue, (newValue) => inputValue.value = newValue);

defineExpose({ update });
```

## Templates

- Mark each part of a template with an UPPERCASE comment: `<!-- HEADER -->`.
- Put static classes in `class`. Put conditional ones in a `:class` array, with a comment per group.
- Keep light/dark pairs next to each other.
- Class order: layout, position, size, spacing, typography, color, effects, transition.
- Prefer the shortcut utilities (`flex-center`, `wh-full`…) over their long equivalents.
- Use the important suffix (`h-9!`) only to override a child component's defaults.
- Keep logic out of templates. Anything longer than a short expression goes into a computed or a function.
- Floating elements (lists, pickers, modals) use `<Teleport to="body">`.

## Scripts

- Functions are `const` arrow functions with a one-line comment above them.
- Use `ref` for state and `computed` for anything derived. Don't store values you can compute.
- No `any` in new code. Type template refs: `ref<HTMLElement | null>(null)`.
- Use early returns instead of nested ifs.
- Use pointer events (`pointerdown/move/up`) for dragging, and throttle move handlers with `requestAnimationFrame`.
- Every listener, timer, observer and animation frame you add is removed in `onBeforeUnmount`.
- Use template refs instead of `document.querySelector`. Reach for the DOM only to measure.
- Deep copies use `JSONIFY()`, comparisons use `STRINGIFY()`, delays use `await wait(seconds)`.
- Watchers that save to stores use `debouncedWatch(getter, callback, key)`.

## State and stores

- Global state lives in Pinia setup stores: refs for state, computed for getters, functions for actions, and an explicit return object.
- Persisted stores use `persist: { storage: localStorage }`. Persist only user choices, not temporary state.
- Components change store state through actions when more than one field changes.
- Copy objects with `JSONIFY` when moving them between store fields (for example the selected theme and the default theme).
- Long-running actions set `updating` and reset it with `pushPopup(msg, { unlock: updating })`.

## Forms and validation

Every input registers with VeeValidate through `useField`, keyed by its `name`. Names must be unique on a page. Validation rules come from yup schemas on the form. The input only shows `errorMessage`, through `InputsHelpersInputWrapper`.

```ts
const name = toRef(props, 'name');
const { value: inputValue, errorMessage, handleBlur, handleChange } = useField(name, undefined, {
    initialValue: props.modelValue,
});
```

## Feedback: tooltips, popups, dialogs

- Tooltips use the app tooltip: `v-tip="text"`, or `setTooltip(text)` / `setTooltip()` on mouseenter/mouseleave. Never use the native `title` attribute.
- Icon-only buttons always get a tooltip and an `aria-label`.
- Results and errors use popups: `pushPopup(getMessage(...))`. Message constants live in `app/utils/messages/*_msgs.ts`, one file per area, typed with `satisfies Record<string, T_MessageType>`. Dynamic messages are functions.
- Questions use `confirmDialog` (yes/no), `promptDialog` (a text), `choiceDialog` (one of several answers) or `formDialog` (several fields: text, choice cards or any v-model component, imported from `#components`; `size` widens the panel). Never use `alert()`, `confirm()` or `prompt()`. Options: `color` (any button colour, default `primary`; `'error'` is the destructive variant, there is no `danger` option), `closeOnBackdrop: false` for answers a stray click must not cancel, `checks` (a `required` confirmation or a `model` ref), and `remember: 'id'` for "Don't ask again" (`forgetDialog(id)` clears it).
- Destructive actions that cannot be undone ask for confirmation (`confirmDialog({ ..., color: 'error' })`).
- Inside a popup, highlight a value with square brackets: `Tema [Ime] je spremljena`.

## UI design rules

### Principles

- **Theme first.** Every colour comes from a theme token, so a user theme can restyle every screen without code changes.
- **Light and dark, always.** Write every colour class as a light/dark pair. A screen is done only when it looks right in both modes.
- **Compact and calm.** Prefer slim controls, small type and grouping. Separate content with spacing, not borders.
- **Glass surfaces.** Panels sit on the gradient background as translucent, blurred glass that follows the user's card opacity and blur settings.
- **Visible feedback.** Every interactive element has hover, focus and disabled states.
- **Reuse before you build.** Use the existing components and utilities. A new pattern becomes a component with a docs page, not code copied between screens.

### Colour tokens

- Colours are CSS variables set by the active theme: `--color-UI-*`. Each token has a `-light` and a `-dark` value. Always write both: `bg-UI-primary-light dark:bg-UI-primary-dark`.
- Tokens:
  - **primary**: main actions, selection, focus rings, active tabs.
  - **secondary**: secondary emphasis, links, snap guides.
  - **confirm**: success.
  - **warning**: reversible but disruptive actions such as Reset.
  - **error**: errors, validation, destructive actions.
  - **bg**: solid surfaces, input fills, dropdown lists.
- Text on a background: `text-UI-text-dark dark:text-UI-text-light`. Text on primary or another fill: `text-UI-text-light dark:text-UI-text-dark`. `text-dark` and `text-light` swap roles between modes, so never use one alone.
- Never use raw hex/rgb or Tailwind palette colours. The only exception is black/white for overlays (`bg-black/50`).
- For transparency use the `/opacity` modifier or `color-mix()`. Opacity scale:
  - `/5`–`/10`: subtle fills (hover, tab tracks, selected rows).
  - `/10`–`/25`: hairline borders, dividers, glass tint.
  - `/50`: input backgrounds, muted icons.
  - `/60`–`/80`: hover and secondary text or rings.
- Inline `:style` colours must use variables: `var(--color-UI-primary-light)` or `color-mix(in srgb, var(--color-UI-primary-light) 50%, transparent)`.
- Tailwind only generates classes it can find literally in the source. Never build class names from parts; list full class names, including in computed maps.
- New theme tokens are added to `@theme` as `--color-UI-*-light` / `-dark` and to every theme's colour lists in `utils/themes/`.

### Surfaces and elevation

- The page sits on the theme gradient (`--color-UI-bg-gradient-light/-dark`).
- Use `ContainersCard`, `ContainersBlock` or `DocsPanel` for surfaces. A hand-built surface is `relative isolate overflow-hidden` with `<ContainersBGEffect/>` inside.
- Shadows: `shadow-dark dark:shadow-light` for surfaces, `shadow-inner-dark dark:shadow-inner-light` for pressed controls. Never stack another shadow level on top of a glass surface.
- Borders: `border-UI-bg-dark/10 dark:border-UI-bg-light/10`.
- Radius:
  - `rounded-sm`: tiny elements.
  - `rounded-md`: inputs and buttons.
  - `rounded-lg`: panels, rows, tabs, popovers.
  - `rounded-2xl`: blocks.
  - `rounded-full`: pills and round icon buttons.

  Radii scale with the user's radius setting, so don't use arbitrary values.

### Typography

- Users choose the font and the text size in the settings. Never hard-code a font family or a px font size. Use the `text-*` scale, which follows the chosen size, and inherit the font.
- Scale:
  - `text-2xs`: eyebrows and table headers, usually `uppercase tracking-ultrawide`.
  - `text-xs`: labels, slim controls, tooltips.
  - `text-sm`: body text.
  - `text-base`: panel titles.
  - `text-lg`: section headings.
  - `text-3xl`: the one page title.
- Show hierarchy with weight and opacity before size. Muted helper text is `opacity-60`–`opacity-70`.
- Labels in toolbars, tabs and headers use `whitespace-nowrap`.

### Spacing, layout and density

- Use the 4px Tailwind scale. Put `gap` on flex/grid parents instead of margins on children.
  - `gap-1`–`gap-2` inside a control group.
  - `gap-3`–`gap-4` between groups.
  - `p-3`–`p-4` inside panels, `p-8` for Blocks.
  - The docs page is fluid up to `max-w-400` (100rem). Grids inside a `DocsArticle` stack by the article's width with container queries (`grid-cols-1 @3xl/article:grid-cols-2`), not viewport breakpoints. Below `lg` the docs navigation moves to a drawer, below `xl` On This Page moves to a header menu (`DocsShellPageMenu`, fed by `DocsOnThisPage` through shared state).
- Layout shortcuts in main.css: `flex-center`, `flex-col-center`, `flex-col-full`, `flex-center-full`, `wh-full`, `absolute-center`, `translate-center`, `tl-0`/`tr-0`/`bl-0`/`br-0`, `px-window`.
- Most components have a normal and a `slim` size. Use normal for primary forms and landing content, and slim for panels, toolbars, settings and editors. Don't mix sizes in one row.

  | Element | Normal | Slim |
  |---|---|---|
  | Input | h-12, text-sm, icon text-2xl | h-7, text-xs, icon text-xl |
  | Button | h-12 px-6 text-sm | h-7 px-3 text-xs |
  | Icon in a button | text-xl | text-base–text-lg |
  | Icon-only button | size-8–size-9 | size-6–size-7 |

### Choosing components

| Need | Use |
|---|---|
| Text, number, multi-line or colour input | `InputsText`, `InputsNumber`, `InputsTextArea`, `InputsColor` |
| Pick one or many from a list | `InputsDropdown` (multiselect for many) |
| Yes/no option in a form | `InputsCheckBox` |
| Binary mode switch with an icon | `ButtonsToggleButton` |
| Expand/collapse a panel edge | `ButtonsCollapseButton` or a collapsable `ContainersBlock` |
| Switch between a few options | `ButtonsTabs` |
| An action | `ButtonsButton` |
| A status, tag or category | `TextMark` |
| Separate groups of content | `TextLine` (`slim` for subtle) |
| A content group or collapsible sidebar | `ContainersBlock`, `ContainersCard` |
| A user-resizable area | `ContainersResizableDiv` |
| Glass background in a custom surface | `ContainersBGEffect` |
| A custom form control | `InputsHelpersInputWrapper` (+ Label, Messages = Hint + ErrorMessage) |

Button colours carry meaning:

- **primary**: the main action.
- **secondary**: an alternative main action.
- **confirm**: positive or completing.
- **warning**: reversible but disruptive.
- **error**: destructive.
- **neutral**: low-emphasis utility.

Use one filled primary button per view. Other actions are outline buttons.

### Interaction states

- **Hover**: raise opacity (60–70 % ⇒ 100 %), add a `/5`–`/10` fill, or use the hover ring/text of the `input-*` utilities.
- **Focus**: `focus-within-input-ring` / `-text`, a 2px primary ring. Never remove focus without a replacement. Use `focus-visible` rings on custom buttons and links.
- **Selected / active**: primary border + `primary/10` background, or a filled primary tab with text-on-primary.
- **Disabled**: `opacity-25 cursor-not-allowed`. Explain why in the tooltip.
- **Read-only**: `opacity-50` with a text cursor. The value stays selectable.
- **Error**: the `input-*-error` utilities, with the error under the field through `InputsHelpersMessages`.
- **Loading**: set the store's `updating` flag. Buttons are disabled while it is true. The spinner is `tabler:loader-2` with `animate-spin`.

### Icons

- Use Tabler only. The outline set is the default. Use `tabler:*-filled` for a selected state next to its outline icon.
- Check that an icon name exists before using it.
- Size icons with text classes and colour them with the surrounding text colour.

### Motion

- Use the transition utilities:
  - `transition-150`: micro feedback.
  - `transition-300`: the default for hover, colour and opacity.
  - `transition-500`: layout changes, panels, theme switches.
  - `transition-1000`: large background changes only.
- Animate opacity, colour, transform and size, not layout-heavy properties on large lists. Movement uses `ease-out`.
- Respect reduced motion. Animated effects show a still frame instead.

### Layering (z-index)

- The app root is a fixed element and its own stacking context. Floating UI is teleported to `body`.
- The order from bottom to top:
  1. Local content (`z-1`…`z-50`).
  2. Full-screen modals (below `z-10`, so lists and pickers opened inside them still show).
  3. Dropdown lists and pickers (`z-10`).
  4. Quick actions and settings.
  5. Tutorial.
  6. Dialogs (confirm/prompt above the others).
  7. Runner (Ctrl+K).
  8. Debugger (dev only).
  9. Popups (`z-10000`).
  10. Tooltip (`z-20000`).
- The values in the layering table in `ui.vue` have drifted from the code (for example, quick actions are `z-5000` and settings `z-5500` in the components). Before picking a z-index, check the components the new layer must sit above or below.

### Theming and dark mode

- Themes live in `themeStore`. Each theme has a `light` and a `dark` colour list and optional background images. Both lists are written to `<html>` as CSS variables (the other mode's first, the active one last, as they share the `text-*` and scrollbar names), so a token of the other mode such as `bg-UI-bg-dark` in light mode is the current theme's too. The `dark` class enables the `dark:` variant. A part of the page can be shown in one mode with a `dark` or `light` class plus that mode's variables (`themeModeVars(theme, mode)`): `.light` inside dark mode turns `dark:` off again (`@custom-variant dark (&:where(.dark, .dark *):not(:where(.light, .light *)))`). Never put `light` on the app root.
- Read the mode from `themeStore.isDarkMode`. Toggle it with `themeStore.toggleTheme()`, passing `{ x, y }` in viewport px for the circle reveal. Set it with `themeStore.setDarkMode(dark)`.
- Teleported elements are outside the app root. Give them the `dark` class from the store when needed.
- Keep decorative theme images behind content.
- Test every new screen with at least two themes and both modes.

### Copy

- Code comments and documentation are in English.
- Buttons are short verbs. Labels are nouns without a trailing colon, and helper text goes in `description`, not the label.
- Errors say what happened and, when possible, how to fix it.

## Documenting components

- Every reusable component has a page in `app/pages/components/…` and an entry with an icon in `app/utils/docs/navigation.ts`.
- Every navigation section gets its own page automatically (`/components/section/<slug>`, the slug made from the title by `docsSectionSlug`), so section titles must stay unique.
- Generate a first version with `python3 scripts/docs_generator.py`, then refine it.
- Page order:
  1. A header: what the component is for, in one or two sentences.
  2. **Basic Usage**: the smallest working template plus the rendered result.
  3. **Live Example**: a Controls panel and a Preview panel.
  4. **Slots**, **Events** and **Methods**, when the component has them.
  5. **Props**: one row per prop, matching the component's comments and defaults.
- Keep the `pageSections` list (On This Page) in sync with the sections.
- User-visible changes get a line in `app/utils/versionHistory.ts` (newest release first). Mark developer-only lines with `dev: true`. There is one release per day with commits (a new feature or an improvement bumps the minor, a day of fixes only the patch; uncommitted work sits in the newest release, dated today). A release lists that day's commits oldest first as `{ hash, date: 'YYYY-MM-DD', message }` taken from git (`git show -s --format='%h %ad %s' --date=short <hash>`).
- Every component has its own semver in `app/utils/componentVersions.ts` (major: renamed/moved or a removed/renamed prop, slot or event; minor: new capability; patch: any other change, a fix or a small visual tweak). When you change a component, bump it there and in the `<!-- @version x.y.z -->` comment on the first line of its file. Every change bumps, at least the patch, even a one-class style tweak. Changes made together are one bump (the highest kind wins); a later change bumps again, also within the same app release. Name the new number in the version history line. Child components carry `<!-- @version-of Parent -->`, and a change in them bumps the parent. Guide pages (UI and Code Guidelines, Languages, Themes) are versioned the same way in `guideVersions` (files relative to `app/pages`). The nav entry's `component` (or `guide`) field shows the version in the docs. Check with `npm run versions:check`. Full rules: Code Guidelines ⇒ Component Versions.

## Formatting

- Use 4 spaces of indentation, also inside `<script>` and `<template>` (the script body is indented one level).
- End statements with semicolons, and use trailing commas in multi-line objects and arrays.
- Use single quotes in TypeScript, double quotes for template attributes, and template literals for interpolation.
- Align related declarations in columns when it helps scanning.
- Self-closing components have no space before the slash: `<TextLine slim/>`.
- Wrap long attribute lists and class strings onto indented lines, one concern per line.
- Leave one blank line between logical groups.
- Comments explain why, not syntax. Every function gets a one-line comment.

## Verify before you finish

- Type check: `npm run typecheck` (vue-tsc on .nuxt/tsconfig.app.json; the vue-router/volar "Resolve plugin path failed" line is a harmless warning)
- Component versions: `npm run versions:check`
- Look at UI changes in the running app (`npm run dev`, http://localhost:3000) in light and dark mode.

## Definition of done

- [ ] Colours come only from UI tokens, written as light/dark pairs.
- [ ] Works in light and dark mode and with at least two themes.
- [ ] Respects the slim/normal size; text sizes come from the scale.
- [ ] Hover, focus, disabled (and error) states exist.
- [ ] Tooltips use `v-tip` / `setTooltip` and messages use `pushPopup`. No `title`, `alert` or `confirm`.
- [ ] Props are documented with comments, `required: false` and defaults.
- [ ] Listeners, timers and observers are removed in `onBeforeUnmount`.
- [ ] Floating UI is teleported and layered correctly.
- [ ] The docs page is added or updated, with a navigation entry and an icon.
- [ ] The component's version is bumped (registry and file comment).
- [ ] The type check passes.
