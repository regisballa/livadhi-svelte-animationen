<script>
  import { fly, fade, scale } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut, backOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import { shop, product, toggleCompare, addToCart, openProduct } from '../../lib/shop.svelte.js';
  import { euro } from '../../lib/data.js';

  /**
   * Kräuter vergleichen.
   * Leiste unten rechts: Mini-Bilder kommen mit scale, rücken mit animate:flip nach.
   * Vergleichs-Fenster: Spalten gleiten mit animate:flip, die Höhen-Balken wachsen mit Tween.
   */
  const items = $derived(shop.compare.map(product));
  const showBar = $derived(shop.compare.length > 0 && !shop.compareOpen && !shop.selected);

  // Balken wachsen beim Öffnen von 0 auf ihre Höhe
  const grow = new Tween(0, { duration: 1100, easing: quintOut });
  $effect(() => {
    if (shop.compareOpen) {
      grow.set(0, { duration: 0 });
      grow.target = 1;
      document.documentElement.style.overflow = 'hidden';
    } else if (!shop.selected) {
      document.documentElement.style.overflow = '';
    }
  });

  const MAX_ALT = 2000;

  function close() {
    shop.compareOpen = false;
  }

  /** @param {string} id */
  function view(id) {
    shop.compareOpen = false;
    openProduct(id);
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape' && shop.compareOpen) close();
  }

  // Was haben die Kräuter gemeinsam? Niedrigster Preis und höchste Sammelstelle markieren
  const cheapest = $derived(items.length ? Math.min(...items.map((p) => p.price)) : 0);
  const highest = $derived(items.length ? Math.max(...items.map((p) => p.altitude)) : 0);
</script>

<svelte:window onkeydown={onKey} />

<!-- Leiste -->
{#if showBar}
  <div class="fixed right-3 bottom-24 z-[77] flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-3 text-cream shadow-[0_24px_50px_-20px_rgba(42,38,32,0.7)] sm:right-5 sm:bottom-6" transition:fly={{ y: 90, duration: 700, easing: quintOut }}>
    <ul class="flex -space-x-2">
      {#each items as p (p.id)}
        <li class="h-10 w-10 overflow-hidden rounded-full border-2 border-ink" style="background:{p.tint}" animate:flip={{ duration: 500, easing: quintOut }} in:scale={{ start: 0.3, duration: 500, easing: backOut }} out:scale={{ start: 0.3, duration: 250 }}>
          <Sprig kind={p.kind} seed={p.id} class="h-full w-full p-0.5" />
        </li>
      {/each}
    </ul>
    <button class="rounded-full bg-cream px-5 py-2.5 text-[14px] font-bold text-ink transition-opacity disabled:opacity-50" disabled={items.length < 2} onclick={() => (shop.compareOpen = true)}>
      {items.length < 2 ? 'Noch eins wählen' : `${items.length} vergleichen`}
    </button>
    <button class="grid h-9 w-9 place-items-center rounded-full hover:bg-cream/15" onclick={() => (shop.compare = [])} aria-label="Vergleich leeren">
      <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
    </button>
  </div>
{/if}

<!-- Vergleichs-Fenster -->
{#if shop.compareOpen}
  <div class="fixed inset-0 z-[63] overflow-y-auto bg-cream" role="dialog" aria-modal="true" aria-label="Kräuter vergleichen" transition:fly={{ y: 60, duration: 700, easing: quintOut }}>
    <div class="mx-auto max-w-[1200px] px-5 pt-28 pb-16 md:px-10">
      <div class="mb-10 flex items-end justify-between gap-6">
        <h2 class="display text-[clamp(44px,6vw,88px)]">Im <span class="text-terra italic">Vergleich</span></h2>
        <button class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-cream transition-transform duration-500 hover:rotate-90" onclick={close} aria-label="Vergleich schließen">
          <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
        </button>
      </div>

      <div class="grid gap-5" style="grid-template-columns: repeat({Math.max(items.length, 1)}, minmax(0, 1fr))">
        {#each items as p, i (p.id)}
          <article class="flex min-w-0 flex-col rounded-[28px] border border-ink/15 bg-cream-2/60 p-4 sm:p-6" animate:flip={{ duration: 600, easing: quintOut }} in:fly|global={{ y: 40, duration: 700, delay: 150 + i * 90, easing: quintOut }} out:fly={{ y: 40, duration: 300 }}>
            <div class="arch relative aspect-[4/5] overflow-hidden" style="background:{p.tint}">
              <Sprig kind={p.kind} seed={p.id} class="absolute inset-[8%] h-[84%] w-[84%]" />
            </div>
            <p class="display mt-5 text-[clamp(26px,3vw,40px)] leading-none">{p.name}</p>
            <p class="eyebrow mt-2 text-olive">{p.category}</p>

            <dl class="mt-5 grid gap-4 text-[15px]">
              <div>
                <dt class="text-[12px] font-semibold tracking-[0.1em] text-ink-soft uppercase">Höhe</dt>
                <dd class="mt-1 flex items-center gap-2 font-semibold tabular-nums">
                  {p.altitude.toLocaleString('de-AT')} m
                  {#if p.altitude === highest && items.length > 1}<span class="rounded-full bg-olive px-2 py-0.5 text-[11px] text-cream">am höchsten</span>{/if}
                </dd>
                <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <div class="h-full origin-left rounded-full bg-olive" style="transform: scaleX({(p.altitude / MAX_ALT) * grow.current})"></div>
                </div>
              </div>
              <div>
                <dt class="text-[12px] font-semibold tracking-[0.1em] text-ink-soft uppercase">Geschmack</dt>
                <dd class="mt-1">{p.taste}</dd>
              </div>
              <div>
                <dt class="text-[12px] font-semibold tracking-[0.1em] text-ink-soft uppercase">Herkunft</dt>
                <dd class="mt-1">{p.origin}</dd>
              </div>
              <div>
                <dt class="text-[12px] font-semibold tracking-[0.1em] text-ink-soft uppercase">Preis</dt>
                <dd class="mt-1 flex flex-wrap items-center gap-2 font-semibold tabular-nums">
                  {euro(p.price)} <span class="font-normal text-ink-soft">{p.size}</span>
                  {#if p.price === cheapest && items.length > 1}<span class="rounded-full bg-terra px-2 py-0.5 text-[11px] text-cream">günstigster</span>{/if}
                </dd>
              </div>
            </dl>

            <div class="mt-auto grid gap-2 pt-6">
              <button class="btn-primary justify-center px-4 text-[14px]" onclick={() => addToCart(p.id, 1, 'modal')}>In den Korb</button>
              <div class="flex justify-between text-[14px] font-semibold">
                <button class="underline-offset-4 hover:underline" onclick={() => view(p.id)}>Ansehen</button>
                <button class="text-ink-soft underline-offset-4 hover:underline" onclick={() => toggleCompare(p.id)}>Entfernen</button>
              </div>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </div>
{/if}
