<script>
  import { onMount } from 'svelte';
  import { scale, draw } from 'svelte/transition';
  import { backOut, cubicOut } from 'svelte/easing';
  import { Spring } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import { sendProduct, receiveProduct, sendToken } from '../../lib/crossfades.js';
  import { blurUp } from '../../lib/transitions.js';
  import { shop, addToCart, toggleFavorite, toggleCompare } from '../../lib/shop.svelte.js';
  import { euro } from '../../lib/data.js';
  import { photos } from '../../lib/photos.js';
  import { magnetic, reveal } from '../../lib/scroll.js';

  /**
   * appear: Verzögerung für das Scroll-Reveal. null = kein Reveal
   * (z. B. wenn die Karte später durch einen Filter dazukommt).
   * @type {{ product: import('../../lib/data.js').Product, appear?: number | null }}
   */
  let { product, appear = null } = $props();

  // Nur wenn das Fenster von dieser Karte aus geöffnet wurde, gibt sie Bild und Name ab
  const open = $derived(shop.selected === product.id && shop.from === 'card');
  const tokenHere = $derived(shop.token?.id === product.id && shop.token.source === 'card' && shop.token.phase === 'from');
  const favorite = $derived(shop.favorites.includes(product.id));
  const comparing = $derived(shop.compare.includes(product.id));
  const photo = $derived(photos(product.id)[0]);

  // --- 3D-Neigung, Lichtreflex und Foto-Lupe (nur mit Maus) -------------------
  // Spring aus svelte/motion: Die Karte folgt der Maus mit etwas Trägheit.
  const tilt = new Spring({ x: 0, y: 0 }, { stiffness: 0.1, damping: 0.5 });
  // Foto-Kreis: erscheint nur beim Hover, wächst unter dem Zeiger auf und folgt ihm (Spring).
  // Beim Verlassen schrumpft er wieder weg.
  const CENTER = { x: 50, y: 46 };
  const lens = new Spring(0, { stiffness: 0.09, damping: 0.62 });
  const pos = new Spring(CENTER, { stiffness: 0.12, damping: 0.6 });
  const px = $derived(pos.current.x);
  const py = $derived(pos.current.y);
  let width = $state(320);
  let fine = false;

  onMount(() => {
    fine = matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  /** @param {PointerEvent} event */
  function move(event) {
    // Nur mit Maus oder Stift: Auf dem Handy gibt es kein Hover
    if (event.pointerType === 'touch') return;
    const rect = /** @type {HTMLElement} */ (event.currentTarget).getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    // Beim ersten Hover springt der Kreis direkt unter die Maus und wächst dort auf
    pos.set({ x: x * 100, y: y * 100 }, { instant: lens.current < 0.05 });
    lens.target = 1;
    if (fine) tilt.target = { x: (0.5 - y) * 7, y: (x - 0.5) * 9 };
  }

  function leave() {
    tilt.target = { x: 0, y: 0 };
    lens.target = 0;
  }

  function openProduct() {
    leave();
    tilt.set({ x: 0, y: 0 }, { instant: true });
    shop.from = 'card';
    shop.selected = product.id;
  }

  // --- Merkliste mit kleinem Funken-Effekt -------------------------------------
  let burst = $state(0);
  function heart() {
    if (toggleFavorite(product.id)) burst += 1;
  }

  /**
   * Ein Funke fliegt in eine Richtung und verblasst.
   * Der Endzustand (opacity 0) ist auch der normale Stil: Nach der Animation ist er unsichtbar.
   * @param {Element} node
   * @param {{ angle: number }} params
   */
  function spark(node, { angle }) {
    const rad = (angle * Math.PI) / 180;
    return {
      duration: 650,
      easing: cubicOut,
      css: (/** @type {number} */ t) =>
        `opacity: ${1 - t}; transform: translate(${(Math.cos(rad) * 24 * t).toFixed(1)}px, ${(Math.sin(rad) * 24 * t).toFixed(1)}px) scale(${1 - t * 0.6});`
    };
  }

  const radius = $derived(width * 0.34 * lens.current);
</script>

<article class="group" {@attach appear !== null && reveal(blurUp, { delay: appear, duration: 1000, y: 40 })}>
  <div class="relative aspect-[4/5] [perspective:1100px]" bind:clientWidth={width} onpointermove={move} onpointerleave={leave} role="presentation">
    <div class="absolute inset-0" style="transform: rotateX({tilt.current.x}deg) rotateY({tilt.current.y}deg); transform-style: preserve-3d;">
      <button class="absolute inset-0 block w-full text-left" onclick={openProduct} aria-label="{product.name} ansehen">
        <!-- Bild-Kachel: per crossfade mit dem Detail-Fenster verbunden -->
        {#if !open}
          <div
            class="arch absolute inset-0 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_0_0_1px_rgba(42,38,32,0.06)] transition-shadow duration-700 group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_0_0_1px_rgba(42,38,32,0.06),0_44px_70px_-42px_rgba(42,38,32,0.55)]"
            style="background: linear-gradient(160deg, color-mix(in oklab, {product.tint} 70%, white) 0%, {product.tint} 55%, color-mix(in oklab, {product.tint} 88%, #2A2620) 100%);"
            in:receiveProduct={{ key: `tile-${product.id}` }}
            out:sendProduct={{ key: `tile-${product.id}` }}
          >
            <Sprig kind={product.kind} seed={product.id} class="absolute inset-[8%] h-[84%] w-[84%] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05] group-hover:-rotate-2" />

            <!-- Foto-Kreis: nur beim Hover, zeigt das echte Foto und folgt der Maus -->
            {#if photo && radius > 1}
              <img
                src={photo}
                alt=""
                class="pointer-events-none absolute inset-0 h-full w-full scale-[1.06] object-cover"
                style="clip-path: circle({radius}px at {px}% {py}%);"
                decoding="async"
              />
              <span
                class="pointer-events-none absolute rounded-full border border-paper/80 shadow-[0_0_0_1px_rgba(42,38,32,0.12),0_18px_40px_-12px_rgba(42,38,32,0.5)]"
                style="width:{radius * 2}px; height:{radius * 2}px; left: calc({px}% - {radius}px); top: calc({py}% - {radius}px);"
              ></span>
            {/if}

            <!-- Lichtreflex folgt der Maus -->
            <span
              class="pointer-events-none absolute inset-0 mix-blend-soft-light"
              style="background: radial-gradient(circle at {px}% {py}%, rgba(255,255,255,{0.7 * lens.current}), transparent 55%);"
            ></span>

            <span class="absolute bottom-4 left-4 rounded-full bg-cream/80 px-3 py-1.5 text-[12px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-sm">{product.altitude.toLocaleString('de-AT')} m</span>
          </div>
        {/if}
      </button>
    </div>

    <!-- Merkliste: außerhalb der 3D-Ebene und mit z-10, damit der Klick in jedem Browser (auch Safari) beim Herz ankommt.
         Die gleiche Drehung wie die Karte, darum kippt das Herz trotzdem mit. -->
    <div class="pointer-events-none absolute inset-0 z-10" style="transform: rotateX({tilt.current.x}deg) rotateY({tilt.current.y}deg);">
      {#if !open}
        <button
          class={['pointer-events-auto absolute right-4 bottom-4 grid h-11 w-11 place-items-center rounded-full backdrop-blur-md transition-colors duration-300', favorite ? 'bg-terra text-cream' : 'bg-cream/70 text-ink hover:bg-cream']}
          onclick={heart}
          aria-pressed={favorite}
          aria-label={favorite ? `${product.name} von der Merkliste nehmen` : `${product.name} merken`}
        >
          {#key favorite}
            <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill={favorite ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.6" in:scale={{ start: 0.3, duration: 550, easing: backOut }}>
              <path d="M12 20.5 C12 20.5 3.5 15.2 3.5 9.2 C3.5 6.4 5.6 4.5 8 4.5 C9.7 4.5 11.2 5.5 12 6.9 C12.8 5.5 14.3 4.5 16 4.5 C18.4 4.5 20.5 6.4 20.5 9.2 C20.5 15.2 12 20.5 12 20.5Z" stroke-linejoin="round" />
            </svg>
          {/key}
          {#key burst}
            {#if burst > 0}
              {#each Array(8) as _, i (i)}
                <span class="pointer-events-none absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-clay opacity-0" in:spark|global={{ angle: i * 45 }}></span>
              {/each}
            {/if}
          {/key}
        </button>
      {/if}
    </div>
  </div>

  <div class="mt-5 flex items-start justify-between gap-4">
    <div class="min-w-0">
      {#if !open}
        <h3 class="display inline-block origin-left text-[32px]" in:receiveProduct={{ key: `name-${product.id}` }} out:sendProduct={{ key: `name-${product.id}` }}>{product.name}</h3>
      {:else}
        <h3 class="display text-[32px] opacity-0">{product.name}</h3>
      {/if}
      <p class="mt-1 text-[14px] text-ink-soft italic">{product.latin}</p>
      <p class="eyebrow mt-3 text-olive">{product.category}</p>
      <p class="mt-1 flex gap-3 text-[15px] font-bold">{euro(product.price)} <span class="font-normal text-ink-soft">{product.size}</span></p>
      <!-- Zum Vergleich hinzufügen: Häkchen zeichnet sich mit draw -->
      <button class="mt-3 -ml-1 inline-flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-[13px] font-semibold text-ink-soft transition-colors hover:text-ink" onclick={() => toggleCompare(product.id)} aria-pressed={comparing}>
        <span class={['grid h-5 w-5 place-items-center rounded-md border transition-colors duration-300', comparing ? 'border-olive bg-olive text-cream' : 'border-ink/30']}>
          {#if comparing}
            <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 L6.5 12 L13 4.5" in:draw={{ duration: 350 }} /></svg>
          {/if}
        </span>
        Vergleichen
      </button>
    </div>

    <button
      class="group/add relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-ink/25 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-cream"
      onclick={() => addToCart(product.id, 1, 'card')}
      aria-label="{product.name} in den Korb"
      {@attach magnetic(0.4)}
    >
      <svg viewBox="0 0 16 16" class="h-4 w-4 transition-transform duration-500 group-hover/add:rotate-90" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2 V14 M2 8 H14" /></svg>
      <!-- Startpunkt des Kreises, der in den Korb fliegt -->
      {#if tokenHere}
        <span class="absolute inset-0 rounded-full bg-clay" out:sendToken={{ key: `token-${shop.token?.n}` }}></span>
      {/if}
    </button>
  </div>
</article>
