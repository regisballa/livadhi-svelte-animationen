<script>
  import { crossfade, fly, fade, scale } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut, backOut, bounceOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import { MIX_HERBS, NOTES, euro } from '../../lib/data.js';
  import { shop, product, notify } from '../../lib/shop.svelte.js';
  import { averageHex, interpolateHex } from '../../lib/color.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';
  import { reveal } from '../../lib/scroll.js';

  /**
   * Eigene Teemischung (höchstens drei Kräuter).
   * crossfade:    Das runde Bild fliegt von der Auswahl in die Rezept-Liste und zurück.
   * animate:flip: Die Rezept-Liste rückt nach, wenn ein Kraut herausgenommen wird.
   * Tween:        Füllstand, Farbe des Tees und die Geschmacks-Balken gleiten weich.
   * fly:          Ein Blatt fällt in die Tasse (mit bounceOut).
   */
  const MAX = 3;
  /** @type {string[]} */
  let mix = $state([]);

  const [send, receive] = crossfade({ duration: 700, easing: quintOut });

  const herbs = MIX_HERBS.map((h) => ({ ...h, p: product(h.id) }));
  const byId = new Map(herbs.map((h) => [h.id, h]));

  /** @param {string} id */
  function toggle(id) {
    if (mix.includes(id)) {
      mix = mix.filter((m) => m !== id);
    } else if (mix.length >= MAX) {
      notify('Höchstens drei Kräuter pro Mischung');
    } else {
      mix = [...mix, id];
    }
  }

  // Geschmack: Durchschnitt der Kräuter, 0 bis 3
  const notes = $derived.by(() => {
    /** @type {Record<string, number>} */
    const sum = { frisch: 0, blumig: 0, wuerzig: 0, herb: 0 };
    for (const id of mix) {
      const h = /** @type {typeof herbs[number]} */ (byId.get(id));
      for (const key in sum) sum[key] += h.notes[/** @type {keyof typeof h.notes} */ (key)];
    }
    for (const key in sum) sum[key] = mix.length ? sum[key] / mix.length / 3 : 0;
    return sum;
  });

  // Name der Mischung: nach dem stärksten Geschmack
  const name = $derived.by(() => {
    if (mix.length === 0) return '';
    const top = NOTES.toSorted((a, b) => notes[b.id] - notes[a.id])[0];
    return top.name;
  });

  const price = $derived(mix.reduce((sum, id) => sum + product(id).price, 0));

  // --- Tweens --------------------------------------------------------------
  const fill = new Tween(0, { duration: 1100, easing: quintOut });
  // Eigene interpolate-Funktion: Tween mischt Farben Kanal für Kanal
  const tea = new Tween('#E9DFC6', { duration: 1100, easing: quintOut, interpolate: interpolateHex });
  const bars = new Tween({ frisch: 0, blumig: 0, wuerzig: 0, herb: 0 }, { duration: 900, easing: quintOut });

  $effect(() => {
    fill.target = mix.length / MAX;
    tea.target = averageHex(mix.map((id) => /** @type {typeof herbs[number]} */ (byId.get(id)).color));
    bars.target = notes;
  });

  function addMix() {
    for (const id of mix) {
      const existing = shop.items.find((item) => item.id === id);
      if (existing) existing.qty += 1;
      else shop.items.push({ id, qty: 1 });
    }
    notify(`Mischung „${name}“ liegt im Warenkorb`);
    mix = [];
  }

  // Tasse: Innenraum von y = 70 bis 250
  const TOP = 70;
  const BOTTOM = 250;
  const level = $derived(BOTTOM - fill.current * (BOTTOM - TOP - 22));
</script>

<section id="mischung" class="mx-auto max-w-[1400px] px-5 py-[14vh] md:px-10">
  <div class="mb-14 flex flex-wrap items-end justify-between gap-10">
    <div>
      <p class="eyebrow mb-5 text-olive" {@attach reveal(fly, { y: 20, duration: 800 })}>Deine Teemischung</p>
      <h2 class="display text-[clamp(44px,6vw,96px)]">
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Misch</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 90 })}>dir</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 180 })}>deinen</span></span>
        <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 270 })}>Berg.</span></span>
      </h2>
    </div>
    <p class="max-w-[380px] text-[17px] leading-relaxed text-ink-soft" {@attach reveal(blurUp, { delay: 300 })}>
      Wähle bis zu drei Kräuter. Die Tasse füllt sich und zeigt dir Farbe und Geschmack deiner Mischung.
    </p>
  </div>

  <div class="grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,420px)_1fr] lg:gap-10">
    <!-- 1. Auswahl -->
    <ul class="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-6 lg:grid-cols-2">
      {#each herbs as h (h.id)}
        {@const chosen = mix.includes(h.id)}
        <li>
          <button class="group flex w-full flex-col items-center gap-3 text-center" onclick={() => toggle(h.id)} aria-pressed={chosen}>
            <span class="relative grid aspect-square w-full max-w-[112px] place-items-center rounded-full border border-dashed border-ink/25">
              {#if !chosen}
                <span class="absolute inset-0 overflow-hidden rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] transition-transform duration-500 group-hover:scale-105" style="background:{h.p.tint}" in:receive={{ key: h.id }} out:send={{ key: h.id }}>
                  <Sprig kind={h.p.kind} seed={h.id} class="h-full w-full p-2" />
                </span>
              {:else}
                <span class="text-[12px] font-semibold text-ink-soft" in:fade={{ delay: 300 }}>in der Tasse</span>
              {/if}
            </span>
            <span class="text-[15px] font-semibold">{h.p.name}</span>
          </button>
        </li>
      {/each}
    </ul>

    <!-- 2. Tasse -->
    <div class="relative mx-auto w-full max-w-[420px]">
      <svg viewBox="0 0 320 300" class="w-full" role="img" aria-label={mix.length ? `Tasse mit ${mix.length} Kräutern` : 'Leere Tasse'}>
        <defs>
          <clipPath id="cup-inside">
            <path d="M52 70 L268 70 C268 170 230 250 160 250 C90 250 52 170 52 70 Z" />
          </clipPath>
        </defs>

        <!-- Dampf: erscheint, sobald Tee in der Tasse ist -->
        {#if mix.length}
          <g transition:fade={{ duration: 600 }} stroke="var(--color-ink-soft)" stroke-width="2" fill="none" stroke-linecap="round">
            <path class="steam" d="M130 52 C120 38 140 30 130 14" />
            <path class="steam" style="animation-delay:-1.2s" d="M162 52 C152 36 172 28 162 10" />
            <path class="steam" style="animation-delay:-2.4s" d="M194 52 C184 38 204 30 194 14" />
          </g>
        {/if}

        <!-- Untertasse -->
        <ellipse cx="160" cy="268" rx="138" ry="18" fill="var(--color-cream-2)" stroke="var(--color-ink)" stroke-opacity="0.25" />

        <!-- Henkel -->
        <path d="M262 100 C312 96 312 176 248 186" fill="none" stroke="var(--color-ink)" stroke-width="14" stroke-linecap="round" opacity="0.12" />
        <path d="M262 100 C304 98 304 170 248 180" fill="none" stroke="var(--color-ink)" stroke-width="2" />

        <!-- Innen: Tee mit Welle -->
        <g clip-path="url(#cup-inside)">
          <rect x="40" y="60" width="240" height="200" fill="var(--color-cream)" />
          <g style="transform: translateY({level - TOP}px)">
            <path class="wave" d="M0 {TOP} Q 30 {TOP - 7} 60 {TOP} T 120 {TOP} T 180 {TOP} T 240 {TOP} T 300 {TOP} T 360 {TOP} T 420 {TOP} T 480 {TOP} T 540 {TOP} T 600 {TOP} V 320 H 0 Z" fill={tea.current} />
          </g>
          <!-- Blätter fallen hinein (fly mit bounceOut) und schwimmen dann -->
          {#each mix as id, i (id)}
            {@const h = byId.get(id)}
            <g style="transform: translate({120 + i * 40}px, {Math.max(level + 22, 120)}px)">
              <g in:fly={{ y: -220, duration: 1100, easing: bounceOut }} out:fade={{ duration: 300 }}>
                <path class="bob" style="animation-delay:{i * -0.8}s" d="M-16 0 C-8 -10 8 -10 16 0 C8 10 -8 10 -16 0Z" fill={h?.p.tint} stroke="var(--color-line)" stroke-width="1" />
              </g>
            </g>
          {/each}
        </g>

        <!-- Rand der Tasse -->
        <path d="M52 70 L268 70 C268 170 230 250 160 250 C90 250 52 170 52 70 Z" fill="none" stroke="var(--color-ink)" stroke-width="2" />
        <ellipse cx="160" cy="70" rx="108" ry="10" fill="none" stroke="var(--color-ink)" stroke-width="2" />
      </svg>

      <!-- Füllstand -->
      <div class="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
        {#each { length: MAX } as _, i (i)}
          <span class={['h-1.5 w-10 rounded-full transition-colors duration-500', i < mix.length ? 'bg-terra' : 'bg-ink/15']}></span>
        {/each}
      </div>
    </div>

    <!-- 3. Rezept -->
    <div class="rounded-[28px] border border-ink/15 bg-cream-2/60 p-7">
      <p class="eyebrow text-olive">Dein Rezept</p>
      <div class="relative mt-2 h-[52px] overflow-hidden">
        {#key name}
          <p class="display absolute inset-0 text-[40px] leading-[1.25] italic" in:fly={{ y: 52, duration: 700, easing: quintOut }} out:fly={{ y: -52, duration: 500, easing: quintOut }}>
            {name ? `„${name}“` : 'Noch leer'}
          </p>
        {/key}
      </div>

      <ul class="relative mt-5 grid min-h-[176px] content-start gap-2">
        {#each mix as id (id)}
          {@const h = byId.get(id)}
          <li class="flex items-center gap-3 rounded-full bg-cream py-1.5 pr-2 pl-1.5" animate:flip={{ duration: 600, easing: quintOut }} in:fade={{ duration: 200 }} out:fade={{ duration: 200 }}>
            <span class="h-11 w-11 shrink-0 overflow-hidden rounded-full" style="background:{h?.p.tint}" in:receive={{ key: id }} out:send={{ key: id }}>
              <Sprig kind={h?.p.kind ?? 'tiny'} seed={id} class="h-full w-full p-0.5" />
            </span>
            <span class="flex-1 text-[15px] font-semibold">{h?.p.name}</span>
            <span class="text-[13px] text-ink-soft tabular-nums">{euro(product(id).price)}</span>
            <button class="grid h-8 w-8 place-items-center rounded-full hover:bg-ink hover:text-cream" onclick={() => toggle(id)} aria-label="{h?.p.name} herausnehmen">
              <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
            </button>
          </li>
        {:else}
          <li class="py-6 text-[15px] text-ink-soft" in:fade={{ delay: 400 }}>Tippe links auf ein Kraut. Es fliegt in dein Rezept.</li>
        {/each}
      </ul>

      <!-- Geschmack -->
      <dl class="mt-6 grid gap-3">
        {#each NOTES as note (note.id)}
          <div class="grid grid-cols-[72px_1fr] items-center gap-3">
            <dt class="text-[13px] font-semibold text-ink-soft">{note.label}</dt>
            <dd class="h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div class="h-full origin-left rounded-full bg-olive" style="transform: scaleX({bars.current[/** @type {keyof typeof bars.current} */ (note.id)]})"></div>
            </dd>
          </div>
        {/each}
      </dl>

      <button class="btn-primary mt-7 w-full justify-center" disabled={mix.length === 0} onclick={addMix}>
        Mischung in den Korb
        {#if mix.length}<span class="border-l border-cream/30 pl-3 tabular-nums" in:scale={{ start: 0.6, easing: backOut }}>{euro(price)}</span>{/if}
      </button>
    </div>
  </div>
</section>

<style>
  .wave {
    animation: wave 4s linear infinite;
  }
  @keyframes wave {
    to {
      transform: translateX(-120px);
    }
  }
  .bob {
    animation: bob 3.2s ease-in-out infinite;
  }
  @keyframes bob {
    50% {
      transform: translateY(-5px) rotate(12deg);
    }
  }
  .steam {
    animation: steam 3.6s ease-in-out infinite;
    opacity: 0;
  }
  @keyframes steam {
    0% {
      opacity: 0;
      transform: translateY(8px);
    }
    40% {
      opacity: 0.6;
    }
    100% {
      opacity: 0;
      transform: translateY(-16px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .wave,
    .bob,
    .steam {
      animation: none;
    }
    .steam {
      opacity: 0.4;
    }
  }
</style>
