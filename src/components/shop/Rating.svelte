<script>
  import { scale, fly } from 'svelte/transition';
  import { backOut, quintOut } from 'svelte/easing';
  import { Spring } from 'svelte/motion';
  import { shop, rate, notify } from '../../lib/shop.svelte.js';

  /**
   * Eigene Sterne-Bewertung (nur im Browser gespeichert, keine echten Kundenstimmen).
   * Spring: Jeder Stern hat eine eigene Feder. Beim Zeigen wachsen die Sterne bis zur Maus,
   *         beim Klicken hüpfen sie nacheinander.
   * scale:  Die gefüllten Sterne springen mit backOut herein.
   * @type {{ id: string, name: string }}
   */
  let { id, name } = $props();

  const LABELS = ['', 'Nicht meins', 'Geht so', 'Gut', 'Sehr gut', 'Lieblingskraut'];
  const stars = [1, 2, 3, 4, 5].map(() => new Spring(1, { stiffness: 0.18, damping: 0.35 }));

  let hover = $state(0);
  const value = $derived(shop.ratings[id] ?? 0);
  const shown = $derived(hover || value);

  /** @param {number} n */
  function enter(n) {
    hover = n;
    stars.forEach((s, i) => (s.target = i < n ? 1.18 : 1));
  }

  function leave() {
    hover = 0;
    stars.forEach((s) => (s.target = 1));
  }

  /** @param {number} n */
  function pick(n) {
    rate(id, n);
    // Kleiner Sprung, Stern für Stern
    stars.forEach((s, i) => {
      if (i >= n) return;
      setTimeout(() => {
        s.set(1.5, { instant: true });
        s.target = 1;
      }, i * 60);
    });
    notify(`Danke! ${name}: ${n} von 5 Sternen`);
  }
</script>

<div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
  <p class="text-[12px] font-semibold tracking-[0.12em] text-ink-soft uppercase">Deine Bewertung</p>
  <div class="flex" role="radiogroup" aria-label="Bewertung für {name}" tabindex="-1" onpointerleave={leave}>
    {#each stars as star, i (i)}
      <button
        class="relative grid h-10 w-10 place-items-center"
        role="radio"
        aria-checked={value === i + 1}
        aria-label="{i + 1} von 5 Sternen"
        onpointerenter={() => enter(i + 1)}
        onfocus={() => enter(i + 1)}
        onblur={leave}
        onclick={() => pick(i + 1)}
      >
        <svg viewBox="0 0 24 24" class="h-7 w-7" style="transform: scale({star.current})">
          <path d="M12 3.2 L14.6 8.6 L20.5 9.3 L16.1 13.4 L17.3 19.3 L12 16.4 L6.7 19.3 L7.9 13.4 L3.5 9.3 L9.4 8.6 Z" fill="none" stroke="var(--color-ink)" stroke-opacity="0.35" stroke-width="1.4" stroke-linejoin="round" />
          {#if i < shown}
            <path d="M12 3.2 L14.6 8.6 L20.5 9.3 L16.1 13.4 L17.3 19.3 L12 16.4 L6.7 19.3 L7.9 13.4 L3.5 9.3 L9.4 8.6 Z" fill="var(--color-honey)" stroke="var(--color-honey)" stroke-width="1.4" stroke-linejoin="round" class="origin-center [transform-box:fill-box]" in:scale={{ start: 0.2, duration: 400, easing: backOut }} />
          {/if}
        </svg>
      </button>
    {/each}
  </div>
  <span class="relative h-6 min-w-[120px] overflow-hidden text-[15px] font-semibold">
    {#key shown}
      <span class="absolute inset-0" in:fly={{ y: 18, duration: 350, easing: quintOut }} out:fly={{ y: -18, duration: 300, easing: quintOut }}>{LABELS[shown]}</span>
    {/key}
  </span>
</div>
