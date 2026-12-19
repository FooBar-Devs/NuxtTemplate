import type { Directive } from 'vue';

// shows the tooltip with the element as its owner (AppTooltip hides it when the pointer is no longer on the owner)
const showTip = (el: HTMLElement) => setTooltip(el.dataset.tip, undefined, undefined, undefined, el);

// v-tip="'text'": shows the app tooltip (useTooltip) while hovering the element; hides it on press and unmount
const tip: Directive<HTMLElement, string | undefined> = {
    mounted(el, binding) {
        el.dataset.tip = binding.value ?? '';
        el.addEventListener('mouseenter', () => { if (el.dataset.tip) showTip(el); });
        el.addEventListener('mouseleave', () => setTooltip());
        el.addEventListener('pointerdown', () => setTooltip());
    },
    updated(el, binding) {
        if (el.dataset.tip === (binding.value ?? '')) return;
        el.dataset.tip = binding.value ?? '';
        if (el.matches(':hover')) showTip(el);
    },
    beforeUnmount(el) {
        if (tooltipOwner.value === el) setTooltip();
    },
};

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.directive('tip', tip);
});
