<template>
    <header class="sticky top-4 z-50 w-full shrink-0">
        <ContainersBlock no-padding class="w-full px-4 py-2">
            <!-- the Block lays its content out in a scrolling column, so the row lives here -->
            <div class="flex items-center justify-between gap-4">

            <NuxtLink to="/" class="flex items-center gap-3 transition-300 hover:opacity-85">
                <Logo class="size-11"/>
                <div>
                    <p class="opacity-60">Docs</p>
                    <p class="text-xl font-bold leading-4">FooBar</p>
                </div>
            </NuxtLink>

            <p class="opacity-75 text-xs!">FooBar UI Components</p>
            </div>
        </ContainersBlock>
    </header>
</template>