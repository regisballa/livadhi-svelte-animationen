<script>
  import { fade, fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Gallery from './Gallery.svelte';
  import BrewTimer from './BrewTimer.svelte';
  import Rating from './Rating.svelte';
  import Sprig from '../ui/Sprig.svelte';
  import { sendProduct, receiveProduct, sendToken } from '../../lib/crossfades.js';
  import { shop, product as getProduct, addToCart, openProduct } from '../../lib/shop.svelte.js';
  import { euro, related } from '../../lib/data.js';
  import { blurUp } from '../../lib/transitions.js';
  import { magnetic } from '../../lib/scroll.js';

  // Liste mit 0 oder 1 Produkt. Ein keyed each behält beim Schließen den letzten Wert,
  // so greifen die out:-Transitions nicht auf null zu.
  const open = $derived(shop.selected ? [getProduct(shop.selected)] : []);

  let qty = $state(1);
  const total = new Tween(0, { duration: 500, easing: quintOut });

  $effect(() => {
    const current = open[0];
    if (current) total.target = current.price * qty;
  });

  // Beim Öffnen Menge zurücksetzen und Seite sperren
  $effect(() => {
    if (shop.selected) {
      qty = 1;
      total.set(getProduct(shop.selected).price, { duration: 0 });
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
    }
  });

  function close() {
    shop.selected = null;
  }

  /** @param {string} id */
  function openRelated(id) {
    openProduct(id);
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape' && shop.selected) close();
  }

  const tokenHere = $derived(shop.token?.source === 'modal' && shop.token.phase === 'from');
</script>

<svelte:window onkeydown={onKey} />

<!-- Hintergrund und Schließen-Knopf bleiben stehen, wenn man zu einem anderen Kraut wechselt -->
{#if shop.selected}
  <!-- Volle Creme-Fläche: Der Text ist immer gut lesbar, egal was dahinter liegt -->
  <button class="fixed inset-0 z-[60] bg-cream bg-[radial-gradient(ellipse_at_25%_20%,var(--color-cream-2),transparent_55%),radial-gradient(ellipse_at_85%_90%,rgba(217,164,65,0.12),transparent_50%)]" aria-label="Schließen" onclick={close} transition:fade={{ duration: 400 }}></button>
  <button class="fixed top-24 right-5 z-[62] grid h-12 w-12 place-items-center rounded-full bg-ink text-cream shadow-[0_14px_30px_-14px_rgba(42,38,32,0.7)] transition-transform duration-500 hover:rotate-90 md:right-10" onclick={close} aria-label="Fenster schließen" in:fade={{ duration: 300 }} out:fade={{ duration: 150 }}>
    <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
  </button>
{/if}

{#each open as p (p.id)}
  <!-- Klick auf freie Fläche schließt das Fenster (Tastatur: Esc) -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="fixed inset-0 z-[61] overflow-y-auto" role="dialog" aria-modal="true" aria-label={p.name} tabindex="-1" onclick={(e) => e.target === e.currentTarget && close()}>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div onclick={(e) => e.target === e.currentTarget && close()} class="relative mx-auto grid min-h-full max-w-[1200px] items-center gap-8 px-5 pt-24 pb-10 md:px-10 lg:grid-cols-2 lg:gap-14">
      <!-- Bild-Slider: Die erste Folie fliegt per crossfade aus der Karte heraus -->
      <Gallery product={p} />

      <!--
        Beim Schließen blendet die ganze rechte Spalte schnell aus (150 ms, ohne Verzögerung).
        Die Kinder haben nur in:-Transitions. Sonst würden ihre Verzögerungen auch beim
        Schließen gelten und Text würde noch über der Seite stehen.
      -->
      <div class="w-full max-w-[640px] justify-self-center lg:max-w-none" out:fade={{ duration: 150 }}>
        <p class="eyebrow mb-4 flex gap-5 text-olive" in:fly={{ y: 16, duration: 600, delay: 150, easing: quintOut }}><span>{p.category}</span><span>{p.size}</span></p>
        <h2 class="display inline-block origin-left text-[clamp(56px,7vw,104px)]" in:receiveProduct={{ key: `name-${p.id}` }} out:sendProduct={{ key: `name-${p.id}` }}>{p.name}</h2>
        <p class="mt-2 text-[18px] text-ink-soft italic" in:fade={{ duration: 400, delay: 200 }}>{p.latin}</p>

        <dl class="mt-10 grid border-t border-ink/15">
          {#each [['Geschmack', p.taste], ['Zubereitung', p.prepare], ['Herkunft', p.origin]] as [term, text], i (term)}
            <div class="grid grid-cols-[130px_1fr] gap-4 border-b border-ink/15 py-4" in:blurUp|global={{ delay: 300 + i * 90, duration: 700, y: 14 }}>
              <dt class="text-[13px] font-semibold tracking-[0.1em] text-ink-soft uppercase">{term}</dt>
              <dd class="text-[16px]">{text}</dd>
            </div>
          {/each}
        </dl>

        {#if p.category === 'Tee'}
          <div in:fly={{ y: 20, duration: 700, delay: 450, easing: quintOut }}>
            <BrewTimer product={p} />
          </div>
        {/if}

        <div in:fly={{ y: 20, duration: 700, delay: 480, easing: quintOut }}>
          <Rating id={p.id} name={p.name} />
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-4" in:fly={{ y: 24, duration: 700, delay: 500, easing: quintOut }}>
          <div class="flex items-center rounded-full border border-ink/25">
            <button class="grid h-12 w-12 place-items-center text-[20px]" onclick={() => (qty = Math.max(1, qty - 1))} aria-label="Weniger">−</button>
            <span class="relative h-6 w-8 overflow-hidden text-center text-[16px] font-semibold tabular-nums">
              {#key qty}
                <span class="absolute inset-0" in:fly={{ y: 18, duration: 400, easing: quintOut }} out:fly={{ y: -18, duration: 400, easing: quintOut }}>{qty}</span>
              {/key}
            </span>
            <button class="grid h-12 w-12 place-items-center text-[20px]" onclick={() => (qty += 1)} aria-label="Mehr">+</button>
          </div>
          <button class="btn-primary relative" onclick={() => addToCart(p.id, qty, 'modal')} {@attach magnetic(0.2)}>
            In den Korb
            <span class="border-l border-cream/30 pl-3 tabular-nums">{euro(total.current)}</span>
            {#if tokenHere}
              <span class="absolute top-1/2 right-3 h-8 w-8 -translate-y-1/2 rounded-full bg-clay" out:sendToken={{ key: `token-${shop.token?.n}` }}></span>
            {/if}
          </button>
        </div>

        <!-- Passende Kräuter: Klick wechselt direkt im Fenster -->
        <div class="mt-10" in:fly={{ y: 20, duration: 700, delay: 600, easing: quintOut }}>
          <p class="mb-3 text-[12px] font-semibold tracking-[0.12em] text-ink-soft uppercase">Passt auch dazu</p>
          <div class="flex flex-wrap gap-2">
            {#each related(p) as r (r.id)}
              <button class="group/rel flex items-center gap-3 rounded-full border border-ink/15 bg-cream py-1.5 pr-4 pl-1.5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink" onclick={() => openRelated(r.id)}>
                <span class="h-9 w-9 overflow-hidden rounded-full" style="background:{r.tint}"><Sprig kind={r.kind} seed={r.id} class="h-full w-full transition-transform duration-700 group-hover/rel:scale-110" /></span>
                <span class="text-[14px] font-semibold">{r.name}</span>
                <span class="text-[13px] text-ink-soft">{euro(r.price)}</span>
              </button>
            {/each}
          </div>
        </div>
      </div>

    </div>
  </div>
{/each}
