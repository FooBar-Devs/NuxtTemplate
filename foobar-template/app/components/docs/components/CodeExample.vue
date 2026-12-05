<script setup lang="ts">
    import hljs from 'highlight.js/lib/core';
    import javascript from 'highlight.js/lib/languages/javascript';
    import typescript from 'highlight.js/lib/languages/typescript';
    import xml from 'highlight.js/lib/languages/xml';
    import { nextTick, onMounted, onUpdated, ref } from 'vue';

    if (!hljs.getLanguage('javascript')) {
        hljs.registerLanguage('javascript', javascript);
    }
    if (!hljs.getLanguage('xml')) {
        hljs.registerLanguage('xml', xml);
    }
    if (!hljs.getLanguage('html')) {
        hljs.registerLanguage('html', xml);
    }
    if (!hljs.getLanguage('vue')) {
        hljs.registerLanguage('vue', xml);
    }
    if (!hljs.getLanguage('typescript')) {
        hljs.registerLanguage('typescript', typescript);
    }

    const props = defineProps({
        // content props
        eyebrow:     { type: String, default: "", required: false },
        title:       { type: String, default: "", required: true },
        description: { type: String, default: "", required: false },

        // behavior props
        sticky:   { type: Boolean, default: false, required: false },
        language: { type: String,  default: "vue",    required: false },
    });

    const codeElement = ref<HTMLElement | null>(null);

    const highlightCode = async () => {
        await nextTick();

        const element = codeElement.value;
        if (!element) {
            return;
        }

        const source = element.innerText.trim();
        if (!source) {
            return;
        }

        element.textContent = source;
        hljs.highlightElement(element);
    };

    onMounted(highlightCode);
    onUpdated(highlightCode);
</script>

<template>
    <DocsPanel :eyebrow="eyebrow" :title="title" tone="primary" :sticky="sticky" body-class="p-0!">
        <template #header-right>
            <div class="flex items-center gap-3 text-[11px] opacity-70">
                <span class="size-3 ring-1 ring-UI-bg-light dark:ring-UI-bg-dark  rounded-full bg-UI-error-light dark:bg-UI-error-dark"/>
                <span class="size-3 ring-1 ring-UI-bg-light dark:ring-UI-bg-dark rounded-full bg-UI-warning-light dark:bg-UI-warning-dark"/>
                <span class="size-3 ring-1 ring-UI-bg-light dark:ring-UI-bg-dark rounded-full bg-UI-confirm-light dark:bg-UI-confirm-dark"/>
            </div>
        </template>

        <div class="border-b border-UI-bg-dark/10 bg-UI-bg-light/90 px-4 py-3 text-xs leading-5 text-UI-text-dark dark:border-UI-bg-light/10 dark:bg-UI-bg-dark/90 dark:text-UI-text-light">
            {{ description }}
        </div>

<pre class="overflow-x-auto bg-UI-bg-light/50 px-4 py-3 text-xs my-0! leading-6 text-UI-text-dark dark:bg-UI-bg-dark/50 dark:text-UI-text-light">
<code ref="codeElement" :class="`language-${props.language}`"><slot/></code>
</pre>

    </DocsPanel>
</template>