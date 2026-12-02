<script setup lang="ts">
    const year = new Date().getFullYear();
</script>

<template>
    <div class="w-full mt-auto">
        <footer class="flex w-full items-center justify-between rounded-lg border border-TBD-bg-dark/10 bg-TBD-bg-light/35 backdrop-blur-md 
            px-4 py-2.5 text-sm dark:border-TBD-bg-light/10 dark:bg-TBD-bg-dark/25">
            <div class="flex items-center gap-2">
                <Logo class="size-9"/>
                <span class="font-semibold">FooBar</span>
            </div>
            <!-- copyright: plain dots instead of emoji separators (emoji render differently per system) -->
            <p class="flex items-center gap-2 text-xs opacity-60 tabular-nums">
                <span>&copy; {{ year }} </span>
                <span aria-hidden="true" class="size-1 rounded-full bg-current"/> 
                <span>FooBar</span>
                <span aria-hidden="true" class="size-1 rounded-full bg-current"/>
                <span>All rights reserved</span>
            </p>
            <span class="flex items-center gap-1">
                Made with <Icon name="line-md:coffee-half-empty-filled-loop" class="text-xl mb-1"/> by <b>FooBar</b>
            </span>
        </footer>
    </div>
</template>