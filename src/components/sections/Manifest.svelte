<script>
  import { fly } from 'svelte/transition';
  import { scrollProgress, reveal } from '../../lib/scroll.js';

  /**
   * Text, der sich beim Scrollen Wort für Wort "einfärbt".
   * Der Fortschritt kommt aus dem scrollProgress-Attachment.
   */
  const TEXT =
    'Wir sammeln nur, was der *Berg* uns gibt. Von *Hand,* am frühen Morgen, auf Hängen, die kein Traktor erreicht. Getrocknet im Schatten, verpackt ohne Plastik. So schmeckt eine Tasse Tee wieder nach dem *Ort,* an dem sie gewachsen ist.';

  const WORDS = TEXT.split(' ').map((raw) => ({ text: raw.replaceAll('*', ''), em: raw.includes('*') }));

  let progress = $state(0);

  /**
   * Deckkraft eines Wortes abhängig vom Fortschritt.
   * @param {number} index
   */
  function alpha(index) {
    const p = Math.min(1, Math.max(0, (progress - 0.18) / 0.5)) * WORDS.length;
    return 0.14 + Math.min(1, Math.max(0, p - index)) * 0.86;
  }
</script>

<section id="versprechen" class="relative mx-auto max-w-[1400px] px-5 py-[18vh] md:px-10" {@attach scrollProgress((p) => (progress = p))}>
  <div class="grid gap-12 md:grid-cols-[200px_1fr]">
    <div class="flex items-start justify-between md:flex-col md:gap-10">
      <p class="eyebrow text-olive" {@attach reveal(fly, { y: 20, duration: 800 })}>Unser Versprechen</p>
      <!-- Kreisförmiger Text dreht sich mit dem Scroll-Fortschritt -->
      <svg viewBox="0 0 120 120" class="h-28 w-28 md:h-36 md:w-36" style="transform: rotate({progress * 360}deg)" aria-hidden="true">
        <defs><path id="circle" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" /></defs>
        <text class="fill-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase">
          <textPath href="#circle">Handgepflückt, wild gesammelt, Albanien,</textPath>
        </text>
        <circle cx="60" cy="60" r="16" class="fill-clay" />
      </svg>
    </div>
    <p class="display text-[clamp(34px,5.2vw,78px)] leading-[1.06]">
      {#each WORDS as word, i (i)}
        <span class={['transition-opacity duration-150', word.em && 'text-terra italic']} style="opacity:{alpha(i)}">{word.text}</span>{' '}
      {/each}
    </p>
  </div>
</section>
