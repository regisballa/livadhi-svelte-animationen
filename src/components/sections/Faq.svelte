<script>
  import { slide } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { FAQ } from '../../lib/data.js';
  import { reveal } from '../../lib/scroll.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';

  let open = $state(0);
</script>

<section id="faq" class="mx-auto grid max-w-[1400px] gap-12 px-5 py-[12vh] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:px-10">
  <h2 class="display text-[clamp(44px,5vw,80px)]">
    <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Gute</span></span>
    <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 90 })}>Fragen</span></span>
  </h2>

  <div class="border-t border-ink/20">
    {#each FAQ as item, i (item.q)}
      <div class="border-b border-ink/20" {@attach reveal(blurUp, { delay: i * 100, y: 16 })}>
        <button class="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={open === i} onclick={() => (open = open === i ? -1 : i)}>
          <span class="display text-[clamp(24px,2.4vw,32px)]">{item.q}</span>
          <span class={['relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/25 transition-[transform,background-color,color] duration-500', open === i && 'rotate-45 bg-ink text-cream']}>
            <svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2 V14 M2 8 H14" /></svg>
          </span>
        </button>
        {#if open === i}
          <!-- slide animiert die Höhe: gut für Akkordeons -->
          <div transition:slide={{ duration: 600, easing: quintOut }}>
            <p class="max-w-[60ch] pb-7 text-[17px] leading-relaxed text-ink-soft">{item.a}</p>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</section>
