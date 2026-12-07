<script>
  import { fly, fade, draw, scale, crossfade } from 'svelte/transition';
  import { quintOut, backOut, cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import { shop, product } from '../../lib/shop.svelte.js';
  import { euro } from '../../lib/data.js';

  /**
   * Kasse (nur Demo, es wird nichts gesendet und nichts bezahlt).
   * fly:       Die Schritte gleiten nach links (weiter) oder rechts (zurück).
   * Tween:     Fortschrittsbalken und Gesamtsumme.
   * crossfade: Die Markierung wandert zwischen den Versand-Arten.
   * draw:      Am Ende zeichnet sich ein Häkchen.
   * @type {{ step: number, subtotal: number }}
   */
  let { step = $bindable(), subtotal } = $props();

  const STEPS = ['Lieferung', 'Versand', 'Übersicht'];
  const OPTIONS = $derived([
    { id: 'standard', label: 'Standard', time: '3 bis 5 Tage', price: subtotal >= 40 ? 0 : 4.9 },
    { id: 'express', label: 'Express', time: '1 bis 2 Tage', price: 9.9 }
  ]);

  let dir = $state(1);
  let name = $state('');
  let city = $state('');
  let shipping = $state('standard');
  let tried = $state(false);

  const [sendMark, receiveMark] = crossfade({ duration: 500, easing: quintOut });

  const ship = $derived(/** @type {typeof OPTIONS[number]} */ (OPTIONS.find((o) => o.id === shipping)).price);
  const total = new Tween(0, { duration: 600, easing: quintOut });
  let first = true;
  $effect(() => {
    // Beim ersten Mal ohne Animation, danach gleitet die Summe
    total.set(subtotal + ship, { duration: first ? 0 : 600 });
    first = false;
  });

  const progress = new Tween(1 / 3, { duration: 700, easing: quintOut });
  $effect(() => {
    progress.target = Math.min(step, 3) / 3;
  });

  /** @param {number} next */
  function go(next) {
    dir = next > step ? 1 : -1;
    step = next;
  }

  function next() {
    if (step === 1 && (!name.trim() || !city.trim())) {
      tried = true;
      return;
    }
    go(step + 1);
  }

  function finish() {
    shop.items = [];
    shop.cartOpen = false;
  }
</script>

<div class="flex min-h-0 flex-1 flex-col">
  <!-- Fortschritt -->
  {#if step < 4}
    <div class="px-7 pb-6">
      <ol class="flex justify-between text-[13px] font-semibold">
        {#each STEPS as label, i (label)}
          <li class={['transition-colors duration-500', step >= i + 1 ? 'text-ink' : 'text-ink-soft']}>{i + 1}. {label}</li>
        {/each}
      </ol>
      <div class="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
        <div class="h-full origin-left rounded-full bg-terra" style="transform: scaleX({progress.current})"></div>
      </div>
    </div>
  {/if}

  <div class="relative flex-1 overflow-x-hidden overflow-y-auto border-t border-ink/10">
    {#key step}
      <div class="absolute inset-0 overflow-y-auto px-7 py-7" in:fly={{ x: 60 * dir, duration: 600, delay: 120, easing: quintOut }} out:fly={{ x: -60 * dir, duration: 300, easing: quintOut }}>
        {#if step === 1}
          <p class="display text-[30px]">Wohin soll es gehen?</p>
          <label class="mt-6 block">
            <span class="text-[13px] font-semibold text-ink-soft">Name</span>
            <input bind:value={name} autocomplete="name" class={['mt-2 h-12 w-full rounded-full border bg-cream px-5 text-[16px] outline-none focus:border-ink', tried && !name.trim() ? 'border-terra' : 'border-ink/25']} />
          </label>
          <label class="mt-4 block">
            <span class="text-[13px] font-semibold text-ink-soft">Stadt</span>
            <input bind:value={city} autocomplete="address-level2" class={['mt-2 h-12 w-full rounded-full border bg-cream px-5 text-[16px] outline-none focus:border-ink', tried && !city.trim() ? 'border-terra' : 'border-ink/25']} />
          </label>
          {#if tried && (!name.trim() || !city.trim())}
            <p class="mt-3 text-[14px] font-semibold text-terra" in:fly={{ y: 8, duration: 300 }}>Bitte fülle beide Felder aus.</p>
          {/if}
          <p class="mt-6 text-[13px] text-ink-soft">Demo: Die Daten bleiben in deinem Browser und werden nirgends hingeschickt.</p>
        {:else if step === 2}
          <p class="display text-[30px]">Wie schnell?</p>
          <div class="mt-6 grid gap-3" role="radiogroup" aria-label="Versand">
            {#each OPTIONS as option (option.id)}
              <button class="relative flex items-center justify-between rounded-[22px] border border-ink/20 px-5 py-4 text-left" role="radio" aria-checked={shipping === option.id} onclick={() => (shipping = option.id)}>
                {#if shipping === option.id}
                  <span class="absolute inset-0 rounded-[22px] border-2 border-ink bg-cream-2" in:receiveMark={{ key: 'mark' }} out:sendMark={{ key: 'mark' }}></span>
                {/if}
                <span class="relative">
                  <span class="block text-[17px] font-bold">{option.label}</span>
                  <span class="text-[14px] text-ink-soft">{option.time}</span>
                </span>
                <span class="relative font-semibold tabular-nums">{option.price === 0 ? 'kostenlos' : euro(option.price)}</span>
              </button>
            {/each}
          </div>
        {:else if step === 3}
          <p class="display text-[30px]">Alles richtig?</p>
          <ul class="mt-5 grid gap-2 text-[15px]">
            {#each shop.items as item (item.id)}
              <li class="flex justify-between"><span>{item.qty} × {product(item.id).name}</span><span class="tabular-nums">{euro(product(item.id).price * item.qty)}</span></li>
            {/each}
            <li class="flex justify-between text-ink-soft"><span>Versand</span><span class="tabular-nums">{ship === 0 ? 'kostenlos' : euro(ship)}</span></li>
          </ul>
          <p class="mt-5 border-t border-ink/15 pt-4 text-[15px] text-ink-soft">An {name}, {city}</p>
        {:else}
          <!-- Fertig: Häkchen zeichnet sich -->
          <div class="flex flex-col items-center pt-8 text-center">
            <svg viewBox="0 0 120 120" class="h-32 w-32" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-olive)" stroke-width="3" in:draw={{ duration: 900, easing: cubicOut }} />
              <path d="M38 62 L54 77 L84 45" fill="none" stroke="var(--color-olive)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" in:draw={{ duration: 600, delay: 800, easing: cubicOut }} />
            </svg>
            <p class="display mt-6 text-[40px]" in:fly={{ y: 20, duration: 700, delay: 1100, easing: quintOut }}>Danke, {name}!</p>
            <p class="mt-3 max-w-[300px] text-[15px] text-ink-soft" in:fade={{ duration: 600, delay: 1300 }}>
              Das war eine Demo. Livadhi ist ein Schulprojekt. Es wurde nichts gesendet und nichts bezahlt.
            </p>
          </div>
        {/if}
      </div>
    {/key}
  </div>

  <div class="border-t border-ink/15 px-7 py-6">
    {#if step < 4}
      <div class="mb-5 flex items-baseline justify-between">
        <span class="text-[15px] text-ink-soft">Gesamt</span>
        <span class="display text-[36px] tabular-nums">{euro(total.current)}</span>
      </div>
      <div class="flex gap-3">
        <button class="btn-ghost justify-center px-5" onclick={() => go(step - 1)}>Zurück</button>
        {#if step < 3}
          <button class="btn-primary flex-1 justify-center" onclick={next}>Weiter</button>
        {:else}
          <button class="btn-primary flex-1 justify-center" onclick={() => go(4)}>Bestellen (Demo)</button>
        {/if}
      </div>
    {:else}
      <button class="btn-primary w-full justify-center" onclick={finish} in:scale={{ start: 0.9, duration: 500, delay: 1400, easing: backOut }}>Fertig</button>
    {/if}
  </div>
</div>
