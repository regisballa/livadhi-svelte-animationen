<script>
  import { fade, fly } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import Checkout from './Checkout.svelte';
  import { shop, product, changeQty, removeItem } from '../../lib/shop.svelte.js';
  import { euro } from '../../lib/data.js';

  const FREE_SHIPPING = 40;

  const subtotal = $derived(shop.items.reduce((sum, item) => sum + product(item.id).price * item.qty, 0));

  // Tween: Zahlen und Balken gleiten zum neuen Wert
  const shownTotal = new Tween(0, { duration: 600, easing: quintOut });
  const bar = new Tween(0, { duration: 900, easing: quintOut });

  $effect(() => {
    shownTotal.target = subtotal;
    bar.target = Math.min(1, subtotal / FREE_SHIPPING);
  });

  const missing = $derived(Math.max(0, FREE_SHIPPING - subtotal));

  // 0 = Warenkorb, 1 bis 3 = Schritte der Kasse, 4 = fertig
  let checkout = $state(0);
  $effect(() => {
    if (!shop.cartOpen) checkout = 0;
  });

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape') shop.cartOpen = false;
  }
</script>

<svelte:window onkeydown={onKey} />

{#if shop.cartOpen}
  <button class="fixed inset-0 z-[74] bg-ink/30 backdrop-blur-[3px]" aria-label="Warenkorb schließen" onclick={() => (shop.cartOpen = false)} transition:fade={{ duration: 400 }}></button>

  <aside class="fixed top-0 right-0 bottom-0 z-[75] flex w-full max-w-[460px] flex-col bg-cream" transition:fly={{ x: '100%', duration: 800, easing: quintOut, opacity: 1 }} aria-label="Warenkorb">
    <div class="flex items-center justify-between px-7 pt-7 pb-5">
      <h2 class="relative h-[50px] min-w-[220px] overflow-hidden">
        {#key checkout === 0}
          <span class="display absolute inset-0 text-[44px] leading-[1.1]" in:fly={{ y: 50, duration: 600, easing: quintOut }} out:fly={{ y: -50, duration: 400, easing: quintOut }}>{checkout === 0 ? 'Dein Korb' : 'Kasse'}</span>
        {/key}
      </h2>
      <button class="grid h-11 w-11 place-items-center rounded-full border border-ink/25 hover:bg-ink hover:text-cream" onclick={() => (shop.cartOpen = false)} aria-label="Schließen">
        <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
      </button>
    </div>

    {#if checkout === 0}
      <div class="flex min-h-0 flex-1 flex-col" in:fly={{ x: -60, duration: 500, easing: quintOut }}>
    <!-- Versand-Balken -->
    <div class="px-7 pb-6">
      <p class="text-[14px] text-ink-soft">
        {#if missing > 0}Noch <strong class="text-ink">{euro(missing)}</strong> bis zum kostenlosen Versand{:else}Der Versand ist <strong class="text-ink">kostenlos</strong>{/if}
      </p>
      <div class="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
        <div class="h-full origin-left rounded-full bg-olive" style="transform: scaleX({bar.current})"></div>
      </div>
    </div>

    <ul class="relative flex-1 overflow-y-auto border-t border-ink/10 px-7">
      {#each shop.items as item (item.id)}
        {@const p = product(item.id)}
        <li class="flex items-center gap-4 border-b border-ink/10 bg-cream py-5" animate:flip={{ duration: 500, easing: quintOut }} in:fly={{ x: 60, duration: 600, easing: quintOut }} out:fly={{ x: 60, duration: 400 }}>
          <div class="arch h-20 w-16 shrink-0 overflow-hidden" style="background:{p.tint}">
            <Sprig kind={p.kind} seed={p.id} class="h-full w-full p-1" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="display text-[24px] leading-none">{p.name}</p>
            <p class="mt-1 flex gap-3 text-[13px] text-ink-soft"><span>{p.size}</span><span>{euro(p.price)}</span></p>
            <div class="mt-2 flex items-center gap-3 text-[14px]">
              <button class="grid h-7 w-7 place-items-center rounded-full border border-ink/25" onclick={() => changeQty(item.id, -1)} aria-label="Weniger">−</button>
              <span class="relative h-5 w-5 overflow-hidden text-center font-semibold tabular-nums">{#key item.qty}<span class="absolute inset-0" in:fly={{ y: 14, duration: 350, easing: quintOut }} out:fly={{ y: -14, duration: 350, easing: quintOut }}>{item.qty}</span>{/key}</span>
              <button class="grid h-7 w-7 place-items-center rounded-full border border-ink/25" onclick={() => changeQty(item.id, 1)} aria-label="Mehr">+</button>
            </div>
          </div>
          <div class="flex flex-col items-end gap-2">
            <span class="font-semibold tabular-nums">{euro(p.price * item.qty)}</span>
            <button class="text-[13px] text-ink-soft underline-offset-4 hover:underline" onclick={() => removeItem(item.id)}>Entfernen</button>
          </div>
        </li>
      {:else}
        <li class="flex flex-col items-center py-16 text-center" in:fade={{ duration: 400 }}>
          <Sprig kind="lance" seed="empty" animate stroke="var(--color-ink)" class="h-40 w-28" />
          <p class="display mt-4 text-[30px]">Noch leer.</p>
          <p class="mt-2 max-w-[260px] text-[15px] text-ink-soft">Der Berg wartet. Leg ein Kraut in deinen Korb.</p>
        </li>
      {/each}
    </ul>

    <div class="border-t border-ink/15 px-7 py-6">
      <div class="mb-5 flex items-baseline justify-between">
        <span class="text-[15px] text-ink-soft">Zwischensumme</span>
        <span class="display text-[36px] tabular-nums">{euro(shownTotal.current)}</span>
      </div>
      <button class="btn-primary w-full justify-center" disabled={shop.items.length === 0} onclick={() => (checkout = 1)}>
        Zur Kasse
      </button>
    </div>
      </div>
    {:else}
      <div class="flex min-h-0 flex-1 flex-col" in:fly={{ x: 60, duration: 500, easing: quintOut }}>
        <Checkout bind:step={checkout} {subtotal} />
      </div>
    {/if}
  </aside>
{/if}
