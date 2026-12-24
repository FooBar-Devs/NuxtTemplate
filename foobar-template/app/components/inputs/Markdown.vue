<!-- @version 1.1.1 (InputsMarkdown, see utils/componentVersions.ts) -->
<script lang="ts" setup>
    import { marked } from 'marked';
    import { gfmHeadingId } from "marked-gfm-heading-id";
    import type { ComponentPublicInstance } from 'vue';

    const props = defineProps({
        content: {
            type: String,
            required: true
        },
        showSettings: { type: Boolean, default: false },
        blend: { type: Boolean, default: true },
    });

    marked.use(gfmHeadingId());
    marked.setOptions({
        gfm: true,
        silent: true
    });

    const markdown = ref<HTMLElement | null>(null);
    const scrollContainer = ref<HTMLElement | null>(null);

    async function highlightContent(): Promise<void> {   
        await wait(0)     
        const content = props.content;

        // always sanitized: Markdown may contain HTML, and it is shown to other users (exams, courses, scripts)
        const htmlContent = sanitizeRichHtml(marked(content) as string);
        await wait(0)

        const markdownElement = markdown.value;
        if (!markdown.value) return;

        if (markdownElement) markdownElement.innerHTML = htmlContent;

        highlight(markdown.value);
        
        emit('highlight');
    }

    watch(() => props.content,
        () => {
            applyHighligth();
        }
    );
    
    const emit = defineEmits<{
        (e: 'highlight'): void;
        (e: 'scroll', position: { top: number; left: number }): void;
    }>();

    onMounted(async () => { 
        await applyHighligth();
    });

    async function applyHighligth() {
        await highlightContent();
        await applyCopyCode();
    }

    const themeStore = useThemeStore();
    const settingsOpen = ref(false);
    const settingsButton = ref<ComponentPublicInstance | null>(null);
    // the settings button's element, where the popover opens
    const settingsAnchor = computed(() => (settingsButton.value?.$el as HTMLElement | undefined) ?? null);
    // Writable computed refs retain Sandbox's exposed per-panel restore contract.
    // Every write goes through the shared, browser-persisted store.
    const readingPreferences = computed({
        get: () => themeStore.readingPreferences,
        set: (value: ReadingPreferences) => { themeStore.readingPreferences = value; },
    });
    function readerField<K extends keyof ReadingPreferences>(key: K) {
        return computed({
            get: () => readingPreferences.value[key],
            set: (value: ReadingPreferences[K]) => {
                readingPreferences.value = { ...readingPreferences.value, [key]: value };
            },
        });
    }
    const mdFontSize = readerField('fontSize');
    const mdLineHeight = readerField('lineHeight');
    const mdLetterSpacing = readerField('letterSpacing');
    const mdFontFamily = readerField('fontFamily');

    defineExpose({
        markdown,
        scrollContainer,
        applyHighligth,
        mdFontSize,
        mdLineHeight,
        mdLetterSpacing,
        mdFontFamily,
    })

    function handleScroll(event: Event) {
        const el = event.target as HTMLElement;
        emit('scroll', { top: el.scrollTop, left: el.scrollLeft });
    }

    function handleScaleChange(event: WheelEvent) {
        if (event.ctrlKey) {
            event.preventDefault();
            const delta = event.deltaY > 0 ? -1 : 1;
            mdFontSize.value = Math.max(8, Math.min(40, mdFontSize.value + delta));
        }
    }
</script>

<template>
    <div class="relative wh-full" :class="{ 'markdown-blend': blend }">

        <!-- SETTINGS (as in the code editor) -->
        <template v-if="showSettings">
            <div class="absolute top-1 right-4 z-20 flex">
                <ButtonsButton ref="settingsButton" icon slim outline aria-haspopup="dialog" :aria-expanded="settingsOpen"
                    :aria-label="$t('ui.markdown.settings')" v-tip="$t('ui.markdown.settings')" @click="settingsOpen = !settingsOpen">
                    <Icon name="tabler:settings" class="text-base" aria-hidden="true"/>
                </ButtonsButton>
            </div>
            <InputsMarkdownSettings v-model:open="settingsOpen" v-model:settings="readingPreferences" :anchor="settingsAnchor"/>
        </template>

        <div ref="scrollContainer" class="wh-full overflow-auto" @scroll="handleScroll">
            <div ref="markdown" @wheel="handleScaleChange"
                :style="{ fontSize: `${mdFontSize}px`, lineHeight: mdLineHeight, letterSpacing: `${mdLetterSpacing}px`, fontFamily: readingFontCss(mdFontFamily) }"
                class="md mdSize text-left p-4 h-fit w-fit overflow-auto text-UI-text-dark dark:text-UI-text-light"/>
        </div>
    </div>
</template>

<style>
.markdown-blend,
.markdown-blend .mdSize {
    background: transparent;
}
.markdown-blend .mdSize {
    width: 100%;
}
.markdown-blend .mdSize > :first-child {
    margin-top: 0;
}
.markdown-blend .mdSize > :last-child {
    margin-bottom: 0;
}
.markdown-blend .mdSize :is(h1, h2) {
    border-bottom: none;
    padding-bottom: 0;
}
.mdSize {
	code, pre {
		white-space: pre-wrap !important;
	}
    hr, p {
        margin-top: 8px;
        margin-bottom: 8px;
    }
	font-family: sans-serif;
    a:not([href^="#"]) {
		pointer-events: none;
	}
	table {
		margin-top: 16px;
		margin-bottom: 16px;
        code {
            white-space: break-spaces !important;
            word-break: break-all !important;
        }
	}
    
	h3 {
		font-size: 1.1em !important;
        line-height: 1.3 !important;
		margin-top: 16px;
		margin-bottom: 4px;
		padding-bottom: 4px;
		font-weight: bold;
	}
	img {
		max-width: 50em;
		height: auto;
		margin-top: 16px;
		margin-bottom: 16px;
	}
	ul {
		margin-top: 12px;
		margin-bottom: 12px;
		li {
			margin-top: 2px;
			margin-bottom: 2px;
			&::before {
				content: "●"; /* Dot */
				margin-right: 0.5rem;
			}
            p {
                display: inline;
            }
		}
		ul {
			margin-top: 0px !important;
			margin-bottom: 0px !important;
			li {
				&::before {
					content: "⚬"; /* Dash */
					margin-right: 0.5rem;
				}
			}
			ul {
				li {
					&::before {
						content: "▪"; /* Right-pointing Triangle */
						margin-right: 0.5rem;
					}
				}
			}
		}
		li {
			padding-left: 1.5rem;
		}
	}
	ol {
		li {
			margin-top: 8px;
			&::before {
				counter-increment: item;
				font-weight: bold;
			}
			p {
				margin-top: 16px;
				margin-bottom: 1rem;
			}
			ul {
				li {
					margin-top: 4px;
					margin-bottom: 4px;
					&::before {
						content: "-";
					}
				}
			}
		}
	}
}
/* light / dark like Tailwind's dark: variant (a .dark above, unless a nearer .light), so the text follows the classes around it */
.md:is(:not(:where(.dark, .dark *)), :where(.light, .light *)) {
    img {
		max-width: 50em;
		height: auto;
		border-radius: 4px;
		box-shadow: 0 1px 3px 0 rgba(var(--color-UI-bg-dark-rgb), 0.1), 0 1px 2px -1px rgba(var(--color-UI-bg-dark-rgb), 0.1);
	}
	h1 {
		font-size: 2em !important;
        line-height: 1.2 !important;
		margin-bottom: 16px;
		border-bottom: solid 1px rgba(var(--color-UI-bg-dark-rgb), 0.5);
		padding-bottom: 12px;
		font-weight: bold;
		margin-top: 24px;
	}
	h2 {
		font-size: 1.5em !important;
        line-height: 1.3 !important;
		margin-top: 16px;
		margin-bottom: 8px;
		border-bottom: solid 1px rgba(var(--color-UI-bg-dark-rgb), 0.5);
		padding-bottom: 6px;
		font-weight: bold;
	}
    blockquote {
        background: rgba(var(--color-UI-bg-dark-rgb), 0.05);
        align-items: center;
        border-left: 6px solid rgba(var(--color-UI-bg-dark-rgb), 0.1);
        padding: 6px 12px 6px 12px;
        margin-bottom: 8px;
        margin-top: 8px;
    }
	table {
		font-family: Arial, sans-serif;
		border-collapse: collapse;
		width: 100%;
		border-radius: 8px;
		overflow: hidden;

		th,
		td {
			border: 1px solid rgba(var(--color-UI-bg-dark-rgb), 0.05);
			padding: 8px;
			text-align: left;
		}

		th {
			background-color: rgba(var(--color-UI-bg-dark-rgb), 0.1);
		}

		tbody tr:nth-child(even) {
			background-color: rgba(var(--color-UI-bg-dark-rgb), 0.05);
		}

		code {
			background-color: rgba(var(--color-UI-bg-dark-rgb), 0.125);
			padding: 0px 4px;
			border-radius: 4px;
			font-family: monospace;
		}
	}
	a {
		color: rgba(var(--color-UI-primary-light-rgb), 1);
		&:hover {
			text-decoration: underline;
		}
	}
	ol,
	li,
	p {
		code {
			background-color: rgba(var(--color-UI-bg-dark-rgb), 0.125);
			padding: 0px 4px;
			border-radius: 4px;
			font-family: monospace;
		}
	}
	ol {
        margin-left: 12px;
		counter-reset: custom-counter;
        list-style-type: decimal;
		margin-top: 24px;
		li {
			position: relative;
			margin-bottom: 4px;

			&:first-child {
				margin-top: -8px;
			}
			&:last-child {
				margin-bottom: 16px;
			}
		}
	}
}

.md:where(.dark, .dark *):not(:where(.light, .light *)) {
    img {
		max-width: 50em;
		height: auto;
		border-radius: 4px;
		box-shadow: 0 1px 3px 0 rgba(var(--color-UI-bg-light-rgb), 0.1), 0 1px 2px -1px rgba(var(--color-UI-bg-light-rgb), 0.1);
	}
	h1 {
		font-size: 2em !important;
        line-height: 1.2 !important;
		margin-bottom: 16px;
		border-bottom: solid 1px rgba(var(--color-UI-bg-light-rgb), 0.25);
		padding-bottom: 12px;
		font-weight: bold;
		margin-top: 24px;
	}
	h2 {
		font-size: 1.5em !important;
        line-height: 1.3 !important;
		margin-top: 16px;
		margin-bottom: 8px;
		border-bottom: solid 1px rgba(var(--color-UI-bg-light-rgb), 0.25);
		padding-bottom: 6px;
		font-weight: bold;
	}
    blockquote {
        background: rgba(var(--color-UI-bg-light-rgb), 0.025);
        align-items: center;
        border-left: 6px solid rgba(var(--color-UI-bg-light-rgb), 0.05);
        padding: 6px 12px 6px 12px;
        margin-bottom: 8px;
        margin-top: 8px;
    }
	table {
		font-family: Arial, sans-serif;
		width: 100%;
		border-radius: 8px;
		overflow: hidden;

		th,
		td {
			border: 1px solid rgba(var(--color-UI-bg-light-rgb), 0.05);
			padding: 8px;
			text-align: left;
		}

		th {
			background-color: rgba(var(--color-UI-bg-light-rgb), 0.1);
		}

		tbody tr:nth-child(even) {
			background-color: rgba(var(--color-UI-bg-light-rgb), 0.05);
		}

		code {
            white-space: nowrap;
			background-color: rgba(var(--color-UI-bg-light-rgb), 0.1);
			padding: 0px 4px;
			border-radius: 4px;
			font-family: monospace;
		}
	}
	a {
		color: rgba(var(--color-UI-primary-dark-rgb), 0.85);
		&:hover {
			text-decoration: underline;
		}
	}
	ol,
	li,
	p {
		code {
			background-color: rgba(var(--color-UI-bg-light-rgb), 0.1);
			padding: 0px 4px;
			border-radius: 4px;
			font-family: monospace;
		}
	}
	ol {
        margin-left: 12px;
		counter-reset: custom-counter;
        list-style-type: decimal;
		margin-top: 24px;
		li {
			position: relative;
			margin-bottom: 4px;

			&:first-child {
				margin-top: -8px;
			}
			&:last-child {
				margin-bottom: 16px;
			}
		}
	}
}
</style>