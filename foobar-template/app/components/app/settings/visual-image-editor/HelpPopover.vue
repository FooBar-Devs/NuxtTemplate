<!-- @version-of AppSettings (versioned with its parent, see utils/componentVersions.ts) -->
<script setup lang="ts">
    // Help popover with instructions and shortcuts, in its own ContainersBlock (outside the header Block, which clips its content).
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        infoOpen,
        infoPopoverRef,
    } = useVisualImageEditor();

    // sections of the help, in order (texts: editor.helpItems.<item> in the locale files)
    const HELP_ITEMS = ['select', 'move', 'size', 'rotate', 'snap', 'view', 'layers', 'history', 'theme'] as const;
</script>

<template>
    <!-- help popover (outside the Block, which clips its content) -->
    <Transition enter-from-class="opacity-0 -translate-y-1" leave-to-class="opacity-0 -translate-y-1"
        enter-active-class="transition-300" leave-active-class="transition-300">
        <ContainersBlock v-if="infoOpen" ref="infoPopoverRef"
            class="absolute! left-108 top-14 z-30 w-120 max-h-[72vh] p-0! text-xs bg-UI-bg-light/75 dark:bg-UI-bg-dark/75">
            <div class="flex-col-full gap-8">
                
                <!-- scroll area (the Block itself clips its content) -->
                <div class="relative w-full overflow-y-auto p-4">
                    <p class="font-bold text-sm mb-3">{{ $t('editor.help') }}</p>
                    <dl class="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 leading-relaxed
                        [&_kbd]:px-1 [&_kbd]:py-px [&_kbd]:rounded [&_kbd]:font-mono [&_kbd]:text-2xs
                        [&_kbd]:bg-UI-bg-dark/10 dark:[&_kbd]:bg-UI-bg-light/10">
                        <template v-for="item in HELP_ITEMS" :key="item">
                            <dt class="font-semibold">{{ $t(`editor.helpItems.${item}.title`) }}</dt>
                            <!-- the texts carry <kbd> markup; sanitizeHtml keeps only safe tags -->
                            <dd v-html="sanitizeHtml($t(`editor.helpItems.${item}.text`))"/>
                        </template>
                    </dl>
                </div>
            </div>
        </ContainersBlock>
    </Transition>
</template>
