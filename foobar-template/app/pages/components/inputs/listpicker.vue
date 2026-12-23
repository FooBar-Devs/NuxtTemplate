<script lang="ts" setup>
    import * as Yup from 'yup';

    type Question = { id: string; title: string; tasks: { id: string; text: string }[] };

    // #region EXAMPLES

        const newQuestion = (): Question => ({ id: crypto.randomUUID(), title: '', tasks: [{ id: crypto.randomUUID(), text: '' }] });

        // basic
        const basicList = ref<Question[]>([newQuestion(), newQuestion(), newQuestion()]);
        const basicSelected = ref(0);
        const basicCurrent = computed(() => basicList.value[basicSelected.value]);

        // extra controls (the exam editor use case)
        const groups = ref<Question[]>([newQuestion(), newQuestion(), newQuestion(), newQuestion()]);
        const groupSelected = ref(0);
        const shuffleGroups = ref(false);
        const shown = ref(2);

        // custom chips
        const slides = ref([
            { id: 's1', title: 'Intro', color: 'primary' },
            { id: 's2', title: 'Agenda', color: 'secondary' },
            { id: 's3', title: 'Demo', color: 'confirm' },
        ]);
        const slideSelected = ref(0);

        // menu and duplicate
        const menuList = ref([
            { id: 'm1', title: 'Intro' },
            { id: 'm2', title: 'Demo' },
        ]);
        const menuSelected = ref(0);
        const slideMenu = (item: Record<string, unknown>, index: number, defaults: ContextMenuItem[]): ContextMenuItem[] => [
            { label: 'Rename', icon: 'tabler:pencil', action: async () => {
                const title = await promptDialog({ title: 'Rename slide', label: 'Title', defaultValue: String(item.title) });
                if (title) menuList.value = menuList.value.map((slide, i) => i === index ? { ...slide, title } : slide);
            } },
            { type: 'separator' },
            ...defaults,
        ];
        const newSlide = { title: 'New', color: 'primary' };

        // scrolling row and warnings: a question without a title gets a warning
        const longList = ref<Question[]>(Array.from({ length: 24 }, (_, i) => ({ ...newQuestion(), title: i % 5 === 3 ? '' : `Question ${i + 1}` })));
        const longSelected = ref(0);
        const longCurrent = computed(() => longList.value[longSelected.value]);
        const titleWarning = (item: Question) => item.title.trim() ? '' : 'No title yet';

        // validation
        const validationList = ref<Question[]>([]);
        const validationSchema = Yup.object({
            questionsPreview: Yup.array().min(2, 'Add at least two questions.'),
        });
        const onSubmit = () => pushPopup({ type: 'success', message: `Form submitted with [${validationList.value.length}] questions` });
        const onInvalidSubmit = () => pushPopup({ type: 'error', message: 'Form has validation errors.' });

    // #endregion

    // #region PLAYGROUND

        const playList = ref<Question[]>([newQuestion(), newQuestion(), newQuestion()]);
        const playSelected = ref(0);
        const label = ref('Questions');
        const description = ref('Select a question to edit it.');
        const hint = ref('Drag to reorder.');
        const min = ref(1);
        const max = ref(8);
        const sortable = ref(true);
        const removable = ref(true);
        const addable = ref(true);
        const required = ref(false);
        const disabled = ref(false);
        const readonly = ref(false);
        const slim = ref(true);
        const scroll = ref(false);
        const errorPosition = ref<ErrorPosition>('right');
        const playSchema = Yup.object({
            listPlayground: Yup.array().min(1, 'Add at least one question.'),
        });
        const lastEvent = ref('');

    // #endregion

    // #region CODE

        const basicExample =
`<script setup lang="ts">
    const questions = ref<Question[]>([...]);
    const selected = ref(0);
    const newQuestion = () => ({ id: crypto.randomUUID(), title: '', tasks: [] });
<\/script>

<template>
    <InputsListPicker v-model="questions" v-model:selected="selected" name="questions"
        label="Questions" :new-item="newQuestion" :min="1" slim/>

    <!-- edit the selected item -->
    <InputsText v-model="questions[selected].title" name="question-title" label="Title"/>
</template>`;

        const beforeExample =
`<InputsListPicker v-model="groups" v-model:selected="selected" name="groups" label="Groups"
    :new-item="newGroup" :min="1" :sortable="!shuffle" slim>
    <template #before>
        <InputsCheckBox v-model="shuffle" name="shuffle" label="Shuffle groups" slim/>
        <InputsNumber v-if="shuffle" v-model="shown" name="shown" label="Groups shown to a participant"
            :min="1" :max="groups.length" slim/>
    </template>
</InputsListPicker>`;

        const slotExample =
`<!-- chip text from the item; Add copies the template and gives it a new id -->
<InputsListPicker v-model="slides" v-model:selected="selected" name="slides" label="Slides"
    :new-item="{ title: 'New', color: 'primary' }" :item-label="(slide) => slide.title" :max="6">
    <template #item="{ item, selected }">
        <span class="size-2 rounded-full" :class="dotClass(item.color)"/>
        <span class="px-1">{{ item.title }}</span>
    </template>
</InputsListPicker>`;

        const menuExample =
`<script setup lang="ts">
    // the defaults come last; a Rename action is added on top
    const slideMenu = (item, index, defaults) => [
        { label: 'Rename', icon: 'tabler:pencil', action: () => rename(index) },
        { type: 'separator' },
        ...defaults,
    ];
<\/script>

<template>
    <InputsListPicker v-model="slides" name="slides" label="Slides" :new-item="newSlide"
        :item-label="(slide) => slide.title" :min="1" :menu="slideMenu" slim>
        <template #after>
            <ButtonsButton slim outline color="neutral" @click="slides = slides.slice(0, 1)">Keep first</ButtonsButton>
        </template>
    </InputsListPicker>
</template>`;

        const scrollExample =
`<script setup>
    // '' = nothing wrong; any other text turns the chip orange and is read with its label
    const titleWarning = (item) => item.title.trim() ? '' : 'No title yet';
<\/script>

<template>
    <InputsListPicker v-model="questions" v-model:selected="selected" name="questions" label="Questions"
        :new-item="newQuestion" :item-warning="titleWarning" scroll slim/>
</template>`;

        const validationExample =
`<script setup lang="ts">
    import * as Yup from 'yup';

    const schema = Yup.object({
        questions: Yup.array().min(2, 'Add at least two questions.'),
    });
<\/script>

<template>
    <Form :validation-schema="schema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
        <InputsListPicker v-model="questions" name="questions" label="Questions" :new-item="newQuestion" required/>
        <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
    </Form>
</template>`;

    // #endregion

    // #region API TABLES

        const documentedProps = [
            { property: 'v-model / modelValue', description: 'The list. The picker emits new arrays (add, remove, move) and never mutates the one you pass.', type: 'T[]', default: '[]', required: false },
            { property: 'v-model:selected', description: 'Index of the selected item; kept inside the list when it shrinks.', type: 'number', default: '0', required: false },
            { property: 'name', description: 'Field name and id used for form registration and validation (the value is the whole list). Without it a unique id is generated.', type: 'string', default: '', required: false },
            { property: 'newItem', description: 'Template for Add: an object that is deep-copied (Dates, Maps and Files survive), or a factory function. No Add button without it.', type: 'T | (() => T)', default: 'undefined', required: false },
            { property: 'itemKey', description: 'Unique key of an item, used for stable chips while reordering. Add fills it with a new id when the copy has none, Duplicate always gives the copy a new one. Items without a key still get a stable generated chip key.', type: 'string', default: '"id"', required: false },
            { property: 'itemLabel', description: 'Chip text of an item. Default: its position (1, 2, 3…). The #item slot replaces the whole chip content.', type: '(item: T, index: number) => string', default: 'null', required: false },
            { property: 'itemWarning', description: 'What is wrong with an item (\'\' = nothing). Such a chip turns orange with a warning badge, and screen readers read the text after its label. An error on the field still tints every chip red.', type: '(item: T, index: number) => string', default: 'null', required: false },
            { property: 'scroll', description: 'Chips stay in one row that scrolls sideways instead of wrapping: an edge that hides more chips fades out and gets an arrow, the mouse wheel scrolls the row, a dragged chip scrolls it near an edge, and the selected chip is scrolled into view.', type: 'boolean', default: false, required: false },
            { property: 'min', description: 'Fewest items: Remove is disabled at this count.', type: 'number', default: 0, required: false },
            { property: 'max', description: 'Most items: Add is disabled at this count. -1 = no limit.', type: 'number', default: -1, required: false },
            { property: 'sortable', description: 'Chips can be dragged with a mouse, finger or pen (a line shows where it lands, Escape cancels), or moved with Alt + arrows / the menu.', type: 'boolean', default: true, required: false },
            { property: 'removable', description: 'Shows the Remove button, which removes the selected item (Delete key too).', type: 'boolean', default: true, required: false },
            { property: 'duplicable', description: 'Duplicate in the chip menu and Ctrl+D: copies the selected item right after it.', type: 'boolean', default: true, required: false },
            { property: 'menu', description: 'Chip context menu (right click, Menu key, Shift+F10): true = Duplicate, Add, Move left / right / to start / to end, Remove; false = none; or a function (item, index, defaults) that returns the items.', type: 'boolean | ((item, index, defaults) => ContextMenuItem[])', default: true, required: false },
            { property: 'iconAdd', description: 'Add button icon.', type: 'string', default: '"tabler:square-plus"', required: false },
            { property: 'iconRemove', description: 'Remove button icon.', type: 'string', default: '"tabler:trash"', required: false },
            { property: 'label', description: 'Label above the list; also names the listbox.', type: 'string', default: '', required: false },
            { property: 'description', description: 'Helper text under the label.', type: 'string', default: '', required: false },
            { property: 'hint', description: 'Helper text under the field, on the same line as the error message. Custom content: #below slot.', type: 'string', default: '', required: false },
            { property: 'required', description: 'Shows the required marker next to the label (aria-required on the list).', type: 'boolean', default: false, required: false },
            { property: 'disabled', description: 'Disables selecting, adding, removing and reordering.', type: 'boolean', default: false, required: false },
            { property: 'readonly', description: 'Items can be selected but not added, removed or reordered; the buttons are hidden.', type: 'boolean', default: false, required: false },
            { property: 'slim', description: 'Compact sizing (28px chips, like slim buttons).', type: 'boolean', default: false, required: false },
            { property: 'errorAbsolute', description: 'Error overlays below the field instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'hintAbsolute', description: 'Hint overlays below the field instead of pushing the layout.', type: 'boolean', default: false, required: false },
            { property: 'messagesAbsolute', description: 'Hint and error both overlay (same as hintAbsolute + errorAbsolute).', type: 'boolean', default: false, required: false },
            { property: 'errorPosition', description: 'Side of the error message; the hint takes the other side.', type: '"left" | "right"', default: '"right"', required: false },
            { property: 'errorStyle', description: 'Optional style override for the error message container.', type: 'string', default: '', required: false },
        ];

        const documentedEvents = [
            { name: 'update:modelValue', description: 'The list changed (add, remove, move). Payload: T[].' },
            { name: 'update:selected', description: 'The selected index changed. Payload: number.' },
            { name: 'add', description: 'An item was added and selected. Payload: (index, item).' },
            { name: 'duplicate', description: 'The selected item was copied right after itself; the copy is selected. Payload: (from, index, item).' },
            { name: 'remove', description: 'An item was removed. Payload: (index, item).' },
            { name: 'move', description: 'An item was moved by dragging, Alt + arrows or the menu. Payload: (from, to).' },
            { name: 'select', description: 'The user selected an item. Payload: index.' },
            { name: 'enter / leave', description: 'The pointer entered / left a chip, e.g. to preview the item. Payload: index.' },
        ];

        const documentedSlots = [
            { name: 'before', description: 'Extra controls above the chips, for options that belong to the list (shuffle, how many are shown…).' },
            { name: 'after', description: 'Custom buttons next to Add and Remove.' },
            { name: 'item', description: 'Replaces the content of each chip. Props: item (T), index (number), selected (boolean).' },
            { name: 'label', description: 'Custom content rendered after the label text.' },
            { name: 'description', description: 'Custom content rendered after the description text.' },
            { name: 'below', description: 'Custom hint content under the field, on the same line as the error message.' },
        ];

        const documentedMethods = [
            { method: 'add()', description: 'Adds a copy of newItem at the end and selects it.', parameters: [], returns: 'void' },
            { method: 'duplicateSelected()', description: 'Copies the selected item right after it and selects the copy.', parameters: [], returns: 'void' },
            { method: 'removeSelected()', description: 'Removes the selected item and selects its neighbour.', parameters: [], returns: 'void' },
            { method: 'move(from, to)', description: 'Moves an item; the selection follows the selected item.', parameters: [
                { name: 'from', type: 'number', description: 'Current index.', required: true, default: '' },
                { name: 'to', type: 'number', description: 'New index.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'select(index, focus?)', description: 'Selects an item, optionally focusing its chip.', parameters: [
                { name: 'index', type: 'number', description: 'Item index.', required: true, default: '' },
                { name: 'focus', type: 'boolean', description: 'Move focus to the chip.', required: false, default: 'false' },
            ], returns: 'void' },
            { method: 'update(list)', description: 'Sets the list and syncs v-model and the vee-validate field.', parameters: [
                { name: 'list', type: 'T[]', description: 'The new list.', required: true, default: '' },
            ], returns: 'void' },
            { method: 'focus()', description: 'Focuses the selected chip.', parameters: [], returns: 'void' },
        ];

        const pageSections = [
            { id: 'overview', title: 'Overview' },
            { id: 'basic-usage', title: 'Basic Usage' },
            { id: 'live-example', title: 'Live Example' },
            { id: 'extra-controls', title: 'Extra Controls' },
            { id: 'custom-chips', title: 'Custom Chips' },
            { id: 'menu', title: 'Menu & Duplicate' },
            { id: 'scrolling', title: 'Scrolling & Warnings' },
            { id: 'validation', title: 'Validation' },
            { id: 'accessibility', title: 'Accessibility' },
            { id: 'events', title: 'Events' },
            { id: 'slots', title: 'Slots' },
            { id: 'methods', title: 'Methods' },
            { id: 'props', title: 'Props' },
        ];

        const dotColors: Record<string, string> = {
            primary: 'bg-UI-primary-light dark:bg-UI-primary-dark',
            secondary: 'bg-UI-secondary-light dark:bg-UI-secondary-dark',
            confirm: 'bg-UI-confirm-light dark:bg-UI-confirm-dark',
        };

    // #endregion
</script>

<template>
    <div class="flex gap-4">
        <DocsArticle title="InputsListPicker">
            <template #header>
                <b>InputsListPicker</b> manages a list of items edited one at a time, such as exam questions, groups or
                slides. Each item is a numbered chip: click one to select it, drag chips to reorder, and add or remove
                items with the buttons. The selected index is a second <b>v-model</b>, so the rest of the screen can edit
                the selected item. It uses the same base props, <b>v-model</b> and <b>vee-validate</b> as the other inputs.
            </template>

            <!-- BASIC USAGE -->
            <DocsArticleSection id="basic-usage" title="Basic Usage">
                <template #description>
                    Bind the list with <b>v-model</b> and the selected index with <b>v-model:selected</b>. <b>newItem</b>
                    is the template for Add (an object that is copied, or a factory function); <b>min</b> keeps at least
                    that many items.
                </template>

                <DocsCodeExample eyebrow="Example" title="Basic Template" description="Pick a question, then edit it below.">
                    {{ basicExample }}
                </DocsCodeExample>

                <div class="flex flex-col gap-3">
                    <InputsListPicker v-model="basicList" v-model:selected="basicSelected" name="listBasic"
                        label="Questions" :new-item="newQuestion" :min="1" slim/>
                    <InputsText v-if="basicCurrent" v-model="basicCurrent.title" :key="basicCurrent.id" slim
                        name="listBasicTitle" :label="`Question ${basicSelected + 1} title`" placeholder="Type a title…"/>
                </div>
            </DocsArticleSection>

            <!-- LIVE EXAMPLE -->
            <DocsArticleSection id="live-example" title="Live Example">
                <template #description>Change the props below to preview the component. Remove every item and submit to see the error.</template>

                <div class="grid gap-4 grid-cols-1 @3xl/article:grid-cols-2">
                    <DocsPanel icon="tabler:adjustments-horizontal" eyebrow="Playground" title="Controls" body-class="p-4">
                        <div class="grid gap-2 grid-cols-2">
                            <InputsText :maxlength="60" slim label="Label" v-model="label" name="listLabel"/>
                            <InputsText :maxlength="120" slim label="Description" v-model="description" name="listDescription"/>
                            <InputsText :maxlength="120" slim label="Hint" v-model="hint" name="listHint" class="col-span-2"/>
                            <InputsNumber slim label="Min" v-model="min" name="listMin" :min="0" :max="10"/>
                            <InputsNumber slim label="Max (-1 = none)" v-model="max" name="listMax" :min="-1" :max="20"/>
                            <InputsCheckBox slim v-model="addable" label="New item (Add)" name="listAddable"/>
                            <InputsCheckBox slim v-model="removable" label="Removable" name="listRemovable"/>
                            <InputsCheckBox slim v-model="sortable" label="Sortable" name="listSortable"/>
                            <InputsCheckBox slim v-model="required" label="Required" name="listRequired"/>
                            <InputsCheckBox slim v-model="disabled" label="Disabled" name="listDisabled"/>
                            <InputsCheckBox slim v-model="readonly" label="Readonly" name="listReadonly"/>
                            <InputsCheckBox slim v-model="slim" label="Slim" name="listSlim"/>
                            <InputsCheckBox slim v-model="scroll" label="Scroll (one row)" name="listScroll"/>
                            <InputsHelpersInputWrapper slim label="Error Position">
                                <template #input>
                                    <ButtonsTabs v-model="errorPosition" :tabs="[{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }]" slim/>
                                </template>
                            </InputsHelpersInputWrapper>
                        </div>
                    </DocsPanel>

                    <DocsPanel icon="tabler:test-pipe" eyebrow="Preview" title="Rendered Component" body-class="p-4">
                        <Form :validation-schema="playSchema" class="flex flex-col gap-4">
                            <InputsListPicker v-model="playList" v-model:selected="playSelected" name="listPlayground"
                                :label="label" :description="description" :hint="hint"
                                :new-item="addable ? newQuestion : undefined" :min="min" :max="max"
                                :sortable="sortable" :removable="removable" :required="required"
                                :disabled="disabled" :readonly="readonly" :slim="slim" :scroll="scroll" :error-position="errorPosition"
                                @add="(index) => lastEvent = `add(${index})`" @remove="(index) => lastEvent = `remove(${index})`"
                                @move="(from, to) => lastEvent = `move(${from}, ${to})`" @select="(index) => lastEvent = `select(${index})`"/>
                            <div class="flex gap-2">
                                <ButtonsButton slim outline color="neutral" @click="playList = []">Clear</ButtonsButton>
                                <ButtonsButton slim type="submit">Submit</ButtonsButton>
                            </div>
                            <span class="text-xs font-mono opacity-60">
                                items: {{ playList.length }} · selected: {{ playSelected }} · last event: {{ lastEvent || '-' }}
                            </span>
                        </Form>
                    </DocsPanel>
                </div>
            </DocsArticleSection>

            <!-- EXTRA CONTROLS -->
            <DocsArticleSection id="extra-controls" title="Extra Controls">
                <template #description>
                    The <b>#before</b> slot holds options that belong to the list, above the chips. Here groups can be
                    shuffled for each participant; while they are shuffled, their order does not matter, so
                    <b>sortable</b> is turned off.
                </template>

                <DocsCodeExample eyebrow="Example" title="#before" description="An exam editor: shuffle groups and choose how many are shown.">
                    {{ beforeExample }}
                </DocsCodeExample>

                <InputsListPicker v-model="groups" v-model:selected="groupSelected" name="listGroups" label="Groups"
                    :new-item="newQuestion" :min="1" :sortable="!shuffleGroups" slim>
                    <template #before>
                        <div class="flex flex-wrap items-end gap-4">
                            <InputsCheckBox v-model="shuffleGroups" name="listShuffle" label="Shuffle groups" slim/>
                            <InputsNumber v-if="shuffleGroups" v-model="shown" name="listShown" label="Groups shown to a participant"
                                :min="1" :max="groups.length" slim/>
                        </div>
                    </template>
                </InputsListPicker>
            </DocsArticleSection>

            <!-- CUSTOM CHIPS -->
            <DocsArticleSection id="custom-chips" title="Custom Chips">
                <template #description>
                    <b>itemLabel</b> sets the chip text from the item, and the <b>#item</b> slot replaces the chip content
                    entirely. A template object for <b>newItem</b> is deep-copied, and the copy gets a UUID in
                    <b>itemKey</b> (default <b>id</b>).
                </template>

                <DocsCodeExample eyebrow="Example" title="#item, itemLabel" description="Slides with a colour dot and their title.">
                    {{ slotExample }}
                </DocsCodeExample>

                <InputsListPicker v-model="slides" v-model:selected="slideSelected" name="listSlides" label="Slides"
                    :new-item="newSlide" :item-label="(slide) => String(slide.title)" :max="6">
                    <template #item="{ item }">
                        <span class="size-2 rounded-full" :class="dotColors[String(item.color)]"/>
                        <span class="px-1">{{ item.title }}</span>
                    </template>
                </InputsListPicker>
            </DocsArticleSection>

            <!-- MENU & DUPLICATE -->
            <DocsArticleSection id="menu" title="Menu & Duplicate">
                <template #description>
                    Right click a chip (or focus it and press the <b>Menu</b> key or <b>Shift+F10</b>) for Duplicate, Add,
                    Move left / right / to start / to end and Remove. <b>Ctrl+D</b> duplicates the selected item. Pass a
                    function to <b>menu</b> to add or replace actions; it gets the item, its index and the default items.
                    The <b>#after</b> slot adds your own buttons next to Add and Remove.
                </template>

                <DocsCodeExample eyebrow="Example" title="menu, #after" description="An extra Rename action in the menu, and a button that clears the list.">
                    {{ menuExample }}
                </DocsCodeExample>

                <InputsListPicker v-model="menuList" v-model:selected="menuSelected" name="listMenu" label="Slides"
                    :new-item="newSlide" :item-label="(slide) => String(slide.title)" :min="1" :menu="slideMenu" slim>
                    <template #after>
                        <ButtonsButton slim outline color="neutral" @click="menuList = menuList.slice(0, 1)">Keep first</ButtonsButton>
                    </template>
                </InputsListPicker>
            </DocsArticleSection>

            <!-- SCROLLING & WARNINGS -->
            <DocsArticleSection id="scrolling" title="Scrolling & Warnings">
                <template #description>
                    With <b>scroll</b> the chips stay in one row that scrolls sideways, for long lists in narrow places.
                    An edge that hides more chips fades out and gets an arrow; the mouse wheel scrolls the row while there
                    is room, a chip dragged near an edge scrolls it, and the selected chip is always scrolled into view.
                    <b>itemWarning</b> returns what is wrong with an item: its chip turns orange with a badge. Here every
                    question without a title has a warning.
                </template>

                <DocsCodeExample eyebrow="Example" title="scroll, itemWarning" description="24 questions in one row; clear a title to see its warning.">
                    {{ scrollExample }}
                </DocsCodeExample>

                <div class="flex flex-col gap-3">
                    <InputsListPicker v-model="longList" v-model:selected="longSelected" name="listScrolling" label="Questions"
                        :new-item="newQuestion" :item-warning="titleWarning" scroll slim/>
                    <InputsText v-if="longCurrent" v-model="longCurrent.title" :key="longCurrent.id" slim
                        name="listScrollingTitle" :label="`Question ${longSelected + 1} title`" placeholder="Type a title…"/>
                </div>
            </DocsArticleSection>

            <!-- VALIDATION -->
            <DocsArticleSection id="validation" title="Validation">
                <template #description>
                    Like every input, the picker registers with
                    <a class="text-link" href="https://vee-validate.logaretm.com/" target="_blank">VeeValidate</a>
                    by its <b>name</b>; the value is the whole list, so use <b>Yup.array()</b> rules such as
                    <b>min</b> or <b>max</b>.
                </template>

                <DocsCodeExample eyebrow="Example" title="Validation Example" description="At least two questions before submitting.">
                    {{ validationExample }}
                </DocsCodeExample>

                <Form :validation-schema="validationSchema" @submit="onSubmit" @invalid-submit="onInvalidSubmit">
                    <InputsListPicker v-model="validationList" name="questionsPreview" label="Questions" :new-item="newQuestion" required slim/>
                    <ButtonsButton class="mt-3" slim type="submit">Submit</ButtonsButton>
                </Form>
            </DocsArticleSection>

            <!-- ACCESSIBILITY -->
            <DocsArticleSection id="accessibility" title="Accessibility">
                <template #description>What the picker does for keyboard and screen-reader users.</template>
                <ul class="flex flex-col gap-1 text-xs list-disc pl-4">
                    <li>The chips are a <b>listbox</b> named by the label; each chip is an <b>option</b> with <b>aria-selected</b>. Only the selected chip is in the Tab order.</li>
                    <li>Arrow keys, Home and End select; <b>Alt + arrows</b>, <b>Alt + Home / End</b> move the selected item (dragging is never the only way); <b>Delete</b> removes it, <b>Insert</b> / <b>+</b> adds one and <b>Ctrl+D</b> duplicates it.</li>
                    <li>The chip menu opens with right click, the <b>Menu</b> key or <b>Shift+F10</b>; unavailable actions stay visible with the reason.</li>
                    <li>A hidden live region announces what changed ("Item moved from position 2 to 4"), since numbered chips look the same after a move; the changed chip is also highlighted for a moment.</li>
                    <li>An item's warning is part of its chip name ("Item 4: 4, No title yet"), so it is not shown by colour alone. The scroll arrows are not in the Tab order: the arrow keys in the list already scroll the selected chip into view.</li>
                    <li>Dragging works with a mouse, a finger or a pen (pointer events); Escape cancels it. The Add and Remove buttons have names and tooltips with their shortcuts; focus stays on a chip after removing.</li>
                    <li>Validation runs when focus leaves the whole list, not on every arrow key.</li>
                    <li><b>aria-required</b>, <b>aria-invalid</b>, <b>aria-readonly</b>, <b>aria-disabled</b> and <b>aria-describedby</b> (description, hint, error) on the list.</li>
                </ul>
            </DocsArticleSection>

            <!-- EVENTS -->
            <DocsArticleSection id="events" title="Events">
                <DocsSlotsTable :rows="documentedEvents"/>
            </DocsArticleSection>

            <!-- SLOTS -->
            <DocsArticleSection id="slots" title="Slots">
                <DocsSlotsTable :rows="documentedSlots"/>
            </DocsArticleSection>

            <!-- METHODS -->
            <DocsArticleSection id="methods" title="Methods">
                <template #description>Call these methods through a component ref.</template>
                <DocsMethodsTable :rows="documentedMethods"/>
            </DocsArticleSection>

            <!-- PROPS -->
            <DocsArticleSection id="props" title="Props">
                <DocsPropsTable :rows="documentedProps"/>
            </DocsArticleSection>
        </DocsArticle>

        <DocsOnThisPage :sections="pageSections"/>
    </div>
</template>
