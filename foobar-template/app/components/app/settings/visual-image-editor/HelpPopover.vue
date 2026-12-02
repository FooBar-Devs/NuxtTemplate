<script setup lang="ts">
    // Help popover with instructions and shortcuts, in its own ContainersBlock (outside the header Block, which clips its content).
    import { useVisualImageEditor } from '~/composables/useVisualImageEditor';

    const {
        infoOpen,
        infoPopoverRef,
    } = useVisualImageEditor();
</script>

<template>
    <!-- help popover (outside the Block, which clips its content) -->
    <Transition enter-from-class="opacity-0 -translate-y-1" leave-to-class="opacity-0 -translate-y-1"
        enter-active-class="transition-300" leave-active-class="transition-300">
        <ContainersBlock v-if="infoOpen" ref="infoPopoverRef"
            class="absolute! left-108 top-14 z-30 w-120 max-h-[72vh] p-0! text-xs bg-TBD-bg-light/75 dark:bg-TBD-bg-dark/75">
                
            <!-- scroll area (the Block itself clips its content) -->
            <div class="relative w-full overflow-y-auto p-4">
                <p class="font-bold text-sm mb-3">Upute i prečaci</p>
                <dl class="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 leading-relaxed
                    [&_kbd]:px-1 [&_kbd]:py-px [&_kbd]:rounded [&_kbd]:font-mono [&_kbd]:text-2xs
                    [&_kbd]:bg-TBD-bg-dark/10 dark:[&_kbd]:bg-TBD-bg-light/10">
                    <dt class="font-semibold">Odabir</dt>
                    <dd>Klik na sliku je odabire. Kad se slike preklapaju, klik zadržava već odabranu.
                        Klik na prazno ili <kbd>Esc</kbd> poništava odabir (drugi <kbd>Esc</kbd> zatvara uređivač).</dd>

                    <dt class="font-semibold">Pomicanje</dt>
                    <dd>Povuci sliku. Strelice pomiču za 0,1 % zaslona, uz <kbd>Shift</kbd> za 1 %.</dd>

                    <dt class="font-semibold">Veličina</dt>
                    <dd>Ručke na rubovima i kutovima. Lokot uz širinu/visinu zadržava omjer,
                        <kbd>Shift</kbd> to privremeno mijenja.</dd>

                    <dt class="font-semibold">Rotacija</dt>
                    <dd>Kružić iznad slike, uz <kbd>Shift</kbd> u koracima od 15°.</dd>

                    <dt class="font-semibold">Poravnanje</dt>
                    <dd>Rubovi i sredine se privlače na canvas i druge slike, i pri pomicanju i pri promjeni veličine.
                        Gumb "Privlačenje" ga uključuje i isključuje, <kbd>Alt</kbd> ga privremeno isključuje.</dd>

                    <dt class="font-semibold">Pogled</dt>
                    <dd>Kotačić ili dva prsta pomiču pogled, kao i povlačenje praznog prostora,
                        <kbd>Razmak</kbd> + povlačenje ili srednja tipka miša.
                        <kbd>Ctrl</kbd> + kotačić zumira, <kbd>+</kbd> / <kbd>−</kbd> zumiraju, <kbd>0</kbd> prilagođava prikaz.</dd>

                    <dt class="font-semibold">Slojevi</dt>
                    <dd>Povuci sliku u popisu za promjenu redoslijeda. Iznad "Sadržaj aplikacije" slike su ispred sadržaja (z-index &gt; 0),
                        ispod su iza njega (z-index &lt; 0). Oko skriva sliku, lokot je zaključava na canvasu.
                        Bočne ploče se sklapaju tipkom na njihovom rubu.</dd>

                    <dt class="font-semibold">Povijest</dt>
                    <dd><kbd>Ctrl</kbd> + <kbd>Z</kbd> poništava, <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>
                        ili <kbd>Ctrl</kbd> + <kbd>Y</kbd> ponavlja (samo za slike). "Odustani" odbacuje nespremljene promjene slika, boja i naziva.</dd>

                <dt class="font-semibold">Tema</dt>
                <dd>Kartica "Tema" u lijevoj ploči: naziv, spremanje, nova tema, resetiranje i boje
                    trenutne varijante (svijetla/tamna) s pregledom kako izgledaju na komponentama i u prozirnostima.</dd>
                </dl>
            </div>
        </ContainersBlock>
    </Transition>
</template>
