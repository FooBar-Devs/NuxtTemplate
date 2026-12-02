<!--
    Glass background for a surface (cards, panels, Settings): the user's card opacity and blur (UI settings),
    in light and dark mode. Put it first inside a parent with "relative isolate" (isolate keeps the -z-1 layer inside
    the parent) and rounded corners; the layer takes the parent's rounding.
    Opacity and blur come from CSS variables the theme store sets once (--card-opacity, --card-blur), so there is no
    per-instance styling and it also works in the theme editor's preview.
-->
<template>
    <div aria-hidden="true"
        class="absolute inset-0 -z-1 pointer-events-none rounded-[inherit] backdrop-blur-(--card-blur)
            bg-TBD-bg-light/(--card-opacity) dark:bg-TBD-bg-dark/(--card-opacity)"/>
</template>
