<script>
  import { onMount } from 'svelte';
  import { crossfade, fly, scale, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut, backOut } from 'svelte/easing';
  import ProductCard from '../shop/ProductCard.svelte';
  import Sprig from '../ui/Sprig.svelte';
  import { PRODUCTS, CATEGORIES, SORTS, matches } from '../../lib/data.js';
  import { shop } from '../../lib/shop.svelte.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';
  import { reveal } from '../../lib/scroll.js';

  let sort = $state('rank');

  // Eigenes crossfade-Paar nur für die Hintergrund-Pille der Filter
  const [sendPill, receivePill] = crossfade({ duration: 600, easing: quintOut });

  // Filter: Kategorie oder Merkliste, dazu die Live-Suche
  const FILTERS = [...CATEGORIES, 'Merkliste'];
  const LABELS = /** @type {Record<string, string>} */ ({ Gewürz: 'Gewürze', Öl: 'Öle' });

  const visible = $derived.by(() => {
    const list = PRODUCTS.filter(
      (p) =>
        (shop.category === 'Alle' || p.category === shop.category || (shop.category === 'Merkliste' && shop.favorites.includes(p.id))) &&
        matches(p, shop.query)
    );
    if (sort === 'price-asc') return list.toSorted((a, b) => a.price - b.price);
    if (sort === 'price-desc') return list.toSorted((a, b) => b.price - a.price);
    if (sort === 'altitude') return list.toSorted((a, b) => b.altitude - a.altitude);
    return list.toSorted((a, b) => a.rank - b.rank);
  });

  // Nur die Karten beim ersten Rendern bekommen ein Scroll-Reveal.
  // Bewusst kein $state: Die Attachments sollen nicht neu laufen.
  const render = { firstPass: true };
  onMount(() => {
    render.firstPass = false;
  });

  /** @param {string} next */
  function choose(next) {
    shop.category = next;
  }

  function resetFilters() {
    shop.query = '';
    shop.category = 'Alle';
  }

  /** @type {HTMLInputElement | undefined} */
  let search = $state();

  const TITLE = [{ w: 'Neun' }, { w: 'Kräuter.' }, { w: 'Ein', em: true }, { w: 'Berg.' }];
</script>

<section id="kraeuter" class="mx-auto max-w-[1400px] px-5 py-[14vh] md:px-10">
  <div class="mb-14 flex flex-wrap items-end justify-between gap-10">
    <div>
      <p class="eyebrow mb-5 text-olive" {@attach reveal(fly, { y: 20, duration: 800 })}>Das Sortiment</p>
      <h2 class="display text-[clamp(48px,7vw,112px)]">
        {#each TITLE as word, i (i)}
          <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom">
            <span class={['inline-block', word.em && 'text-terra italic']} {@attach reveal(maskUp, { delay: i * 90, duration: 1100 })}>{word.w}</span>
          </span>
        {/each}
      </h2>
    </div>
    <p class="max-w-[380px] text-[17px] leading-relaxed text-ink-soft" {@attach reveal(blurUp, { delay: 300 })}>
      Jedes Kraut wächst auf seiner eigenen Höhe. Filtere nach Sorte oder sortiere nach Höhe und Preis.
    </p>
  </div>

  <!-- Suche, Filter und Sortierung -->
  <div class="mb-10 grid gap-4 border-y border-ink/15 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
    <div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Kategorie">
      {#each FILTERS as cat (cat)}
        <button class="relative rounded-full px-5 py-2.5 text-[15px] font-semibold" role="tab" aria-selected={shop.category === cat} onclick={() => choose(cat)}>
          {#if shop.category === cat}
            <span class="absolute inset-0 rounded-full bg-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]" in:receivePill={{ key: 'pill' }} out:sendPill={{ key: 'pill' }}></span>
          {/if}
          <span class={['relative flex items-center gap-2 transition-colors duration-500', shop.category === cat ? 'text-cream' : 'text-ink']}>
            {#if cat === 'Merkliste'}
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill={shop.favorites.length ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.8"><path d="M12 20.5 C12 20.5 3.5 15.2 3.5 9.2 C3.5 6.4 5.6 4.5 8 4.5 C9.7 4.5 11.2 5.5 12 6.9 C12.8 5.5 14.3 4.5 16 4.5 C18.4 4.5 20.5 6.4 20.5 9.2 C20.5 15.2 12 20.5 12 20.5Z" /></svg>
            {/if}
            {LABELS[cat] ?? cat}
            {#if cat === 'Merkliste' && shop.favorites.length}
              <span class={['grid h-5 min-w-5 place-items-center overflow-hidden rounded-full px-1 text-[11px]', shop.category === cat ? 'bg-cream text-ink' : 'bg-ink text-cream']}>
                {#key shop.favorites.length}<span in:fly={{ y: 10, duration: 400, easing: quintOut }}>{shop.favorites.length}</span>{/key}
              </span>
            {/if}
          </span>
        </button>
      {/each}
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <!-- Live-Suche -->
      <label class="group/search relative flex h-11 min-w-0 flex-1 items-center rounded-full border border-ink/25 bg-cream/60 pr-2 pl-4 transition-[border-color,box-shadow] duration-300 focus-within:border-ink focus-within:shadow-[0_0_0_4px_rgba(90,106,46,0.12)] sm:w-[260px] sm:flex-none">
        <svg viewBox="0 0 16 16" class="h-4 w-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5 L14 14" /></svg>
        <span class="sr-only">Kräuter suchen</span>
        <input
          id="suche"
          bind:this={search}
          bind:value={shop.query}
          type="search"
          placeholder="Kraut suchen"
          autocomplete="off"
          class="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] outline-none placeholder:text-ink-soft/60 [&::-webkit-search-cancel-button]:hidden"
        />
        {#if shop.query}
          <button class="grid h-7 w-7 place-items-center rounded-full bg-ink text-cream" onclick={() => { shop.query = ''; search?.focus(); }} aria-label="Suche leeren" transition:scale={{ start: 0.4, duration: 300, easing: backOut }}>
            <svg viewBox="0 0 16 16" class="h-2.5 w-2.5" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
          </button>
        {/if}
      </label>

      <span class="relative hidden h-6 w-[78px] overflow-hidden text-[14px] text-ink-soft tabular-nums sm:block">
        {#key visible.length}
          <span class="absolute inset-0" in:fly={{ y: 20, duration: 500, easing: quintOut }} out:fly={{ y: -20, duration: 500, easing: quintOut }}>{visible.length} {visible.length === 1 ? 'Kraut' : 'Kräuter'}</span>
        {/key}
      </span>
      <label class="relative">
        <span class="sr-only">Sortieren</span>
        <select bind:value={sort} class="h-11 appearance-none rounded-full border border-ink/25 bg-transparent pr-10 pl-5 text-[15px] font-semibold">
          {#each SORTS as option (option.id)}
            <option value={option.id}>{option.label}</option>
          {/each}
        </select>
        <svg viewBox="0 0 16 16" class="pointer-events-none absolute top-1/2 right-4 h-3.5 w-3.5 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6 L8 10 L12 6" /></svg>
      </label>
    </div>
  </div>

  <!--
    Produktraster:
    animate:flip  -> Karten gleiten beim Sortieren und Filtern an ihren neuen Platz
    in:scale      -> neue Karten wachsen herein
    out:fade      -> Svelte nimmt austretende Karten selbst aus dem Fluss (position: absolute)
  -->
  <ul class="relative grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
    {#each visible as product, i (product.id)}
      <li animate:flip={{ duration: 800, easing: quintOut }} in:scale={{ start: 0.85, duration: 700, delay: 150, easing: backOut }} out:fade={{ duration: 250 }}>
        <ProductCard {product} appear={render.firstPass ? (i % 3) * 140 : null} />
      </li>
    {/each}
  </ul>

  <!-- Keine Treffer -->
  {#if visible.length === 0}
    <div class="flex flex-col items-center py-16 text-center" in:blurUp={{ delay: 250, duration: 800 }}>
      <Sprig kind="tiny" seed="leer" animate stroke="var(--color-ink)" class="h-44 w-32" />
      <p class="display mt-6 text-[clamp(32px,4vw,48px)]">
        {#if shop.category === 'Merkliste' && !shop.query}Deine Merkliste ist noch leer.{:else}Dieses Kraut wächst hier nicht.{/if}
      </p>
      <p class="mt-3 max-w-[420px] text-[16px] text-ink-soft">
        {#if shop.category === 'Merkliste' && !shop.query}Tippe auf das Herz einer Karte, um ein Kraut zu merken.{:else}Keine Treffer für „{shop.query}“. Versuch es mit einem anderen Wort, zum Beispiel „Zitrone“ oder „Theth“.{/if}
      </p>
      <button class="btn-ghost mt-8" onclick={resetFilters}>Alle Kräuter zeigen</button>
    </div>
  {/if}
</section>
