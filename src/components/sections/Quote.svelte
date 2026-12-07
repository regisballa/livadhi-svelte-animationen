<script>
  import Sprig from '../ui/Sprig.svelte';
  import { maskUp, unveil } from '../../lib/transitions.js';
  import { reveal, inview, parallax } from '../../lib/scroll.js';

  const WORDS = 'Wir ernten nie mehr, als der Berg im nächsten Jahr wieder wachsen lässt.'.split(' ');
  let seen = $state(false);
</script>

<section class="relative overflow-hidden bg-terra-deep py-[18vh] text-cream">
  <!-- Zwei große Zweige zeichnen sich, sobald die Sektion sichtbar ist -->
  <div class="pointer-events-none absolute -bottom-10 -left-10 h-[70%] w-[30%] opacity-90" {@attach inview(() => (seen = true), 0.2)}>
    <div class="h-full w-full" {@attach parallax(0.1)}>
      {#if seen}<Sprig kind="needle" seed="quote-a" animate stroke="var(--color-cream)" class="h-full w-full" />{/if}
    </div>
  </div>
  <div class="pointer-events-none absolute -top-6 -right-6 hidden h-[60%] w-[26%] rotate-180 md:block">
    {#if seen}<Sprig kind="tiny" seed="quote-b" animate delay={400} stroke="var(--color-cream)" class="h-full w-full" />{/if}
  </div>

  <figure class="relative mx-auto max-w-[1100px] px-5 text-center md:px-10">
    <blockquote class="display text-[clamp(40px,6vw,92px)] leading-[1.02]">
      {#each WORDS as word, i (i)}
        <span class="inline-block overflow-hidden pr-[0.22em] pb-[0.08em] align-bottom">
          <span class={['inline-block', (word === 'nie' || word === 'Berg') && 'text-clay-light italic']} {@attach reveal(maskUp, { delay: i * 70, duration: 1200 })}>{word}</span>
        </span>
      {/each}
    </blockquote>
    <figcaption class="mt-10 text-[14px] font-semibold tracking-[0.14em] uppercase opacity-70" {@attach reveal(unveil, { delay: 800 })}>Grundsatz von Livadhi</figcaption>
  </figure>
</section>
