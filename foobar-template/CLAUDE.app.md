# Instructions for coding agents: apps built on FooBar UI

<!-- Copy this file into an app made from the FooBar UI template (for example foobar-edu-frontend) as CLAUDE.md,
     then fill in the "Project specifics" section. Everything else applies as is. -->

This app is built on **FooBar UI**, a themeable Nuxt component library. The library components are copied into the app
and used everywhere. Build screens from them, follow the same code and UI rules, and keep every screen themeable and
working in light and dark mode.

## Project specifics (fill in per project)

- **Library components**: directly in `app/components/` (`buttons/`, `containers/`, `inputs/`, `text/`, `motion/`, `logos/`), the same folders as the template ⇒ `<ButtonsButton>`, `<InputsText>`, `<ContainersBlock>`.
- **App shell components**: `app/components/app/` (settings, tooltip, popups, dialogs, debugger) ⇒ `<AppSettings>`, `<AppPromptDialog>`.
- **Feature components**: `app/components/EC/pages/<feature>/` ⇒ `<ECPages<Feature>…>`.
- **Commands**:
  - type check: `npm run typecheck`
  - tests: `npm test` (`test:node` for plain `*.test.mjs`, `test:nuxt` for `*.nuxt.test.ts`)
  - dev server: `npm run dev`
- **UI language**: Croatian (`<html lang="hr">`). Code comments and dev docs are in English.

## Stack

- Nuxt 4 in SPA mode (`ssr: false`), file-based routing, auto-imports.
- Vue 3 with `<script setup lang="ts">` in every component.
- Tailwind CSS 4 with CSS-first config in `app/assets/css/main.css` (`@theme`, `@utility`, `@custom-variant`). There is no Tailwind JS config.
- Pinia setup stores, persisted to localStorage with pinia-plugin-persistedstate.
- VeeValidate + yup for forms.
- @nuxt/icon with Tabler only: `<Icon name="tabler:…"/>`.
- VueUse is auto-imported.

Check `nuxt.config.ts` before relying on Nuxt defaults. Apps may switch some Nuxt 4 defaults back (`experimental`) and may limit which folders are auto-imported.

## Where code goes

- **Library components** (the shared folder above) are generic. They know nothing about the app's data, routes or stores, except the theme store.
  - Don't add feature logic or one-off props to them.
  - When a library component is missing something general, extend it carefully. Keep its API backwards compatible and its props documented, because every screen uses it.
  - If the fix belongs in the library itself, say so, so it can also go to the FooBar UI template.
- **Feature components** live in a folder per feature or page. A piece used by two features moves up into a shared folder.
- **Pages** stay thin. They compose feature components and read stores. Data loading, mapping and rules go into stores and utils.
- **Stores** hold app state and the actions that talk to the backend or storage. One store per domain (user, courses, exams…).
- **Utils** hold pure functions grouped by topic (`utils/<topic>.ts` or `utils/<topic>/…`). Pure logic belongs here so it can be tested without the UI.
- **Types**: global types go in `types/*.d.ts` inside `declare global`.
- **Messages**: popup texts are constants in `utils/messages/*_msgs.ts`.
- **Server** (`server/`), if present: Nitro API routes only. Never put secrets in client code or in `public/`.

## Before you build: reuse

- Look for an existing library or app component before writing markup. Never copy a component's markup into a page; use or extend the component.
- Repeated class combinations become an `@utility` in `main.css`, placed in the matching section.
- A pattern that repeats across features becomes a shared component.

### Which component

| Need | Use (library component) |
|---|---|
| Text, number, multi-line, colour input | Inputs Text / Number / TextArea / Color |
| Pick one or many from a list | Inputs Dropdown |
| Yes/no in a form | Inputs CheckBox |
| Switch between a few options | Buttons Tabs |
| Binary mode switch with an icon | Buttons ToggleButton |
| Expand / collapse | Buttons CollapseButton or a collapsable Containers Block |
| An action | Buttons Button |
| Status, tag, category | Text Mark / Badge |
| Separator | Text Line |
| Content group, card, panel | Containers Block / Card |
| Glass background in a custom surface | Containers BGEffect |
| Custom form control | Inputs Helpers InputWrapper (+ Label, Messages) |

The names above are folder + file, so `Buttons Button` is `<ButtonsButton>`. If a project keeps the library in a subfolder, its path becomes a prefix (`components/ui/buttons/Button.vue` ⇒ `<UiButtonsButton>`).

## Code rules

### Auto-imports and names

- Components, composables, utils and stores are auto-imported as configured in `nuxt.config.ts`. Don't import them manually. Import only from libraries, and for types.
- A component's name is its folder path plus the file name in PascalCase. Moving a file renames the component, so update every usage.
- Exported names in auto-imported folders must be unique across the project.
- After adding or removing auto-imported files, run `npx nuxi prepare`.

### Naming

| What | Rule |
|---|---|
| Components | PascalCase files in lowercase folders |
| Pages | lowercase route segments |
| Composables | `useCamelCase.ts` |
| Stores | `camelCaseStore.ts` exporting `useXStore` |
| Variables, functions | camelCase; functions start with a verb |
| Constants | UPPER_SNAKE_CASE at the top of the script |
| Message keys | `WHAT_HAPPENED__TYPE` in a `*_MSGS` object |
| Props, emits | camelCase in script, kebab-case in templates |

### Component layout

Order the script as follows, skipping sections the component doesn't need:

1. Imports and local types.
2. Props, models, emits.
3. Stores and composables.
4. Constants.
5. Refs and template refs.
6. Computed values.
7. Functions, each with a one-line comment.
8. Watchers.
9. Lifecycle, with cleanup.
10. `defineExpose`.

The file order is script, template, then style. Use `<style scoped>` only for transitions, keyframes and third-party overrides.

### Props, events, forms

- Props use `{ type, default, required: false }` with an inline comment each, and `PropType` for unions.
- Boolean props describe the non-default behaviour (`slim`, `disabled`). Class-override props end with `Class`.
- A component with a value uses `modelValue` + `update:modelValue` with typed emits. Use `defineModel` for simple two-way state.
- Form inputs register through VeeValidate `useField`, keyed by a unique `name`. Rules come from yup schemas on the form.

### Templates

- Mark each part of a template with an UPPERCASE comment: `<!-- HEADER -->`.
- Put static classes in `class`. Put conditional ones in a `:class` array, with a comment per group.
- Class order: layout, position, size, spacing, typography, colour, effects, transition.
- Keep logic out of templates. Anything longer than a short expression goes into a computed or a function.
- Floating UI (lists, pickers, modals) uses `<Teleport to="body">`.

### Scripts

- Use `ref` for state and `computed` for anything derived. Don't store what you can compute.
- No `any`. Type template refs: `ref<HTMLElement | null>(null)`.
- Use early returns instead of nested ifs.
- Remove every listener, timer, observer and animation frame in `onBeforeUnmount`.
- Use template refs instead of `document.querySelector`. Use the DOM only to measure.
- Use pointer events for dragging, throttled with `requestAnimationFrame`.
- Use the template helpers where they exist: `JSONIFY` for deep copies, `STRINGIFY` for comparisons, `wait(seconds)`, `debouncedWatch` for watchers that save to stores.

### Stores and data

- Stores are setup stores: refs, computed, functions, and an explicit return object.
- Persist only user choices, not temporary state (open panels, element references, loading flags).
- Actions that change more than one field go through the store, not the component.
- Long-running actions set the store's `updating` flag and reset it when done. Buttons are disabled while it is set.
- Handle errors of every request. Show the user a popup message, and don't fail silently.

## UI rules

### Colour and theme

- Every colour comes from theme tokens (`--color-UI-*`), written as light/dark pairs: `bg-UI-primary-light dark:bg-UI-primary-dark`.
- Text on a background: `text-UI-text-dark dark:text-UI-text-light`. Text on a filled colour: `text-UI-text-light dark:text-UI-text-dark`.
- Never use raw hex/rgb or Tailwind palette colours. The only exception is black/white for overlays (`bg-black/50`).
- For transparency use `/opacity` or `color-mix()`:
  - `/5`–`/10`: hover fills.
  - `/10`–`/25`: borders and dividers.
  - `/50`: input fills and muted icons.
  - `/60`–`/80`: secondary text.
- Inline `:style` colours use variables: `var(--color-UI-primary-light)`.
- Write full class names. Tailwind can't see class names built from parts.
- Token meaning:
  - **primary**: main action, selection, focus.
  - **secondary**: secondary emphasis, links.
  - **confirm**: success.
  - **warning**: reversible but disruptive.
  - **error**: errors and destructive actions.
  - **bg**: solid surfaces and fills.
- Read the mode from `themeStore.isDarkMode`. Teleported elements sit outside the app root, so give them the `dark` class when needed.
- Every screen must look right in light and dark mode and with at least two themes.

### Surfaces, type, spacing

- Content sits on glass surfaces. Use the library's Block / Card containers, or `relative isolate overflow-hidden` + BGEffect for a custom one.
- Shadows: `shadow-dark dark:shadow-light`. Borders: `border-UI-bg-dark/10 dark:border-UI-bg-light/10`.
- Radius:
  - `rounded-md`: controls.
  - `rounded-lg`: panels and rows.
  - `rounded-2xl`: blocks.
  - `rounded-full`: pills.

  Radii follow the user's setting, so don't use arbitrary values.
- Never hard-code a font family or a px font size. Use the `text-*` scale:
  - `2xs`: eyebrows.
  - `xs`: labels and slim UI.
  - `sm`: body.
  - `base`: panel titles.
  - `lg`: section headings.
  - `3xl`: the page title.
- Show hierarchy with weight and opacity before size.
- Use the 4px scale, with `gap` on parents instead of margins on children: `gap-1`–`2` inside groups, `gap-3`–`4` between groups, `p-3`–`4` in panels.
- Use the normal size for main forms and content, and `slim` for panels, toolbars and settings. Don't mix sizes in one row.
- Use the layout utilities from `main.css` (`flex-center`, `wh-full`, `flex-col-full`…).

### Interaction and feedback

- Every interactive element has hover, focus (visible primary ring) and disabled states.
  - **Disabled**: `opacity-25 cursor-not-allowed`, with the reason in a tooltip.
  - **Read-only**: `opacity-50`.
- Tooltips use the app tooltip (`v-tip="text"` or `setTooltip(text)` / `setTooltip()`), never `title`. Icon-only buttons always get a tooltip and an `aria-label`.
- Results and errors use popups: `pushPopup(getMessage(...))`. Questions use the app's dialogs (usePrompt): `confirmDialog` for yes/no, `promptDialog` for a text, `choiceDialog` for one of several answers, `formDialog` for several fields (text, choice cards or any v-model component). Never use `alert()`, `confirm()` or `prompt()`.
- Button colours carry meaning: one filled primary per view, other actions outline, destructive actions in error colour. Actions that can't be undone ask for confirmation.
- Errors say what happened and, when possible, how to fix it.
- Loading state: the store's `updating` flag, or `tabler:loader-2` with `animate-spin`.

### Icons, motion, layers

- Icons are Tabler only, written as literal `'tabler:…'` strings (they are bundled from a source scan). Check that a name exists. Size icons with text classes and colour them with the text colour.
- Motion:
  - `transition-150`: micro feedback.
  - `transition-300`: default.
  - `transition-500`: layout and panels.
- Animate opacity, colour and transform. Respect reduced motion.
- Floating UI is teleported to `body`. Before choosing a z-index, check the existing layers (dropdowns, settings, dialogs, popups, tooltip) the new element must sit above or below. A full-screen modal must stay below the dropdown layer so lists inside it still open.

### Accessibility

- Use real buttons and links, labelled inputs, `aria-pressed` / `aria-expanded` on toggles, and focus trapped in dialogs with Escape to close.
- Pinch-zoom stays allowed. Layouts must survive browser zoom and the user's text size setting.

## Copy

- UI text is in the project's UI language. Code comments and dev docs are in English.
- Buttons are short verbs. Labels are nouns without a trailing colon, and helper text goes in the description.
- Inside a popup, highlight a value with square brackets: `Tema [Ime] je spremljena`.

## Formatting

- Use 4 spaces of indentation, also inside `<script>` and `<template>`.
- Use semicolons, trailing commas in multi-line literals, single quotes in TS and double quotes in templates.
- Self-closing components have no space before the slash: `<TextLine slim/>`.
- Wrap long attribute lists and class strings onto indented lines.
- Comments explain why, not what. Every function gets a one-line comment.

## Verify before you finish

- Run the type check and the tests (see Project specifics). Add or update tests for changed logic in utils and stores.
- Look at UI changes in the running app, in light and dark mode, slim and normal sizes, and at a narrow window.
- Report what you could not verify.

## Definition of done

- [ ] Built from library components; no copied markup.
- [ ] Colours come only from UI tokens as light/dark pairs; works in both modes and with two themes.
- [ ] Hover, focus, disabled, loading and error states exist.
- [ ] Tooltips and popups use the app's tooltip and popups; no `title`, `alert` or `confirm`.
- [ ] Listeners, timers and observers are cleaned up.
- [ ] Feature logic is in stores and utils, not in pages or library components.
- [ ] The type check and tests pass.
