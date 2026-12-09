<script setup lang="ts">
    const year = new Date().getFullYear();
</script>

<template>
    <footer class="w-full mt-auto">
        <ContainersBlock no-padding class="w-full px-4 py-2.5 text-sm">
            <!-- the Block lays its content out in a scrolling column, so the row lives here -->
            <div class="flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-2">
            <div class="flex items-center gap-2">
                <Logo class="size-9"/>
                <span class="font-semibold">FooBar</span>
            </div>
            <!-- copyright: plain dots instead of emoji separators (emoji render differently per system) -->
            <p class="flex flex-wrap justify-center items-center gap-2 text-xs opacity-60 tabular-nums">
                <span>&copy; {{ year }} </span>
                <span aria-hidden="true" class="size-1 rounded-full bg-current"/>
                <span>FooBar</span>
                <span aria-hidden="true" class="size-1 rounded-full bg-current"/>
                <span>All rights reserved</span>
            </p>
            <span class="flex items-center gap-1">
                Made with <Icon name="tabler:coffee" class="text-xl mb-1"/> by <b>FooBar</b>
            </span>
            </div>
        </ContainersBlock>
    </footer>
</template>