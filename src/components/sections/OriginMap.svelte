<script>
  import { draw, fade, scale, fly, crossfade } from 'svelte/transition';
  import { quintOut, backOut, cubicInOut } from 'svelte/easing';
  import { ORIGINS, euro } from '../../lib/data.js';
  import { REGIONS, project, VIEW } from '../../lib/albania.js';
  import { product, openProduct } from '../../lib/shop.svelte.js';
  import { photos } from '../../lib/photos.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';
  import { reveal, inview } from '../../lib/scroll.js';

  /**
   * Karte von Albanien (Umrisse: simplemaps.com).
   * draw:      Die 12 Regionen zeichnen sich nacheinander, von Norden nach Süden.
   * scale:     Danach springen die Punkte der Kräuter auf (backOut, gestaffelt).
   * crossfade: Der Ring um den aktiven Punkt wandert von Punkt zu Punkt.
   * Die Region des aktiven Krauts färbt sich weich ein (CSS-Übergang auf fill-opacity).
   */

  // Regionen von Norden nach Süden sortieren: So läuft das Zeichnen wie ein Blick über das Land
  const regions = REGIONS.map((r) => ({ ...r, top: Number(r.d.match(/^M[\d.]+ ([\d.]+)/)?.[1] ?? 0) })).toSorted((a, b) => a.top - b.top);

  /** Punkt der Karte in Prozent des Ausschnitts (für die HTML-Knöpfe) */
  const pins = Object.entries(ORIGINS).map(([id, o]) => {
    const [x, y] = project(o.lat, o.lon);
    return { id, region: o.region, x: ((x - VIEW.x) / VIEW.w) * 100, y: ((y - VIEW.y) / VIEW.h) * 100, p: product(id) };
  });

  const [tirX, tirY] = project(41.33, 19.82);

  let seen = $state(false);
  let active = $state('bergtee');
  const current = $derived(product(active));
  const photo = $derived(photos(active)[0]);
  const activeRegion = $derived(ORIGINS[active].region);
  const regionName = $derived(REGIONS.find((r) => r.id === activeRegion)?.name ?? '');

  const [sendRing, receiveRing] = crossfade({ duration: 600, easing: quintOut });

  // Zeit, bis alle Regionen gezeichnet sind: danach kommen die Punkte
  const PIN_DELAY = regions.length * 110 + 900;

  // Der Ring um den aktiven Punkt kommt erst, wenn die Punkte da sind
  let pinsReady = $state(false);
  $effect(() => {
    if (!seen) return;
    const timer = setTimeout(() => (pinsReady = true), PIN_DELAY + 400);
    return () => clearTimeout(timer);
  });
</script>

<section id="karte" class="mx-auto max-w-[1400px] px-5 py-[14vh] md:px-10">
  <div class="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
    <!-- Karte -->
    <div class="relative order-2 mx-auto w-full max-w-[300px] sm:max-w-[400px] lg:order-1" style="aspect-ratio: {VIEW.w} / {VIEW.h}" {@attach inview(() => (seen = true), 0.3)}>
      {#if seen}
        <svg viewBox="{VIEW.x} {VIEW.y} {VIEW.w} {VIEW.h}" class="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <!-- Meer: feine Wellenlinien -->
          <g in:fade={{ duration: 1200, delay: 200 }} stroke="var(--color-ink)" stroke-opacity="0.14" fill="none" stroke-width="1.5">
            {#each [260, 420, 580, 740] as y, i (y)}
              <path d="M{238 + (i % 2) * 14} {y} q 9 -6 18 0 t 18 0 t 18 0" />
            {/each}
          </g>

          <!-- Regionen: Fläche erscheint, Linie zeichnet sich (draw) -->
          {#each regions as region, i (region.id)}
            <path
              d={region.d}
              class="transition-[fill-opacity] duration-700"
              fill={region.id === activeRegion ? 'var(--color-olive)' : 'var(--color-cream-2)'}
              fill-opacity={region.id === activeRegion ? 0.22 : 1}
              in:fade={{ duration: 900, delay: 600 + i * 110 }}
            />
          {/each}
          {#each regions as region, i (region.id)}
            <path d={region.d} fill="none" stroke="var(--color-ink)" stroke-opacity="0.75" stroke-width="1.6" stroke-linejoin="round" in:draw={{ duration: 1400, delay: i * 110, easing: cubicInOut }} />
          {/each}

          <!-- Hauptstadt -->
          <g in:fade={{ duration: 600, delay: PIN_DELAY - 300 }}>
            <circle cx={tirX} cy={tirY} r="5" fill="var(--color-cream)" stroke="var(--color-ink)" stroke-width="1.5" />
            <text x={tirX - 11} y={tirY + 5} text-anchor="end" class="fill-ink-soft text-[15px] font-semibold">Tirana</text>
          </g>
          <text x="262" y="520" class="fill-ink-soft text-[14px] tracking-[0.35em] uppercase italic" transform="rotate(-78 262 520)" in:fade={{ duration: 800, delay: 1200 }}>Adria</text>
        </svg>

        <!-- Punkte sind echte Knöpfe (Tastatur, Screenreader) -->
        {#each pins as pin, i (pin.id)}
          <button
            class="group absolute z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center"
            style="left:{pin.x}%; top:{pin.y}%"
            onclick={() => (active = pin.id)}
            aria-label="{pin.p.name}: {pin.p.origin}"
            aria-pressed={active === pin.id}
          >
            {#if active === pin.id && pinsReady}
              <span class="absolute inset-0 rounded-full border-2 border-terra" in:receiveRing={{ key: 'ring' }} out:sendRing={{ key: 'ring' }}></span>
              <span class="absolute inset-1 animate-ping rounded-full bg-terra/30"></span>
            {/if}
            <span
              class={['relative h-3.5 w-3.5 rounded-full border-2 border-cream shadow-[0_2px_6px_rgba(42,38,32,0.35)] transition-transform duration-300 group-hover:scale-125', active === pin.id ? 'bg-terra' : 'bg-olive']}
              in:scale|global={{ duration: 600, delay: PIN_DELAY + i * 110, start: 0, easing: backOut }}
            ></span>
            <!-- Name beim Zeigen -->
            <span class="pointer-events-none absolute top-1/2 left-full ml-1 -translate-y-1/2 rounded-full bg-ink px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">{pin.p.name}</span>
          </button>
        {/each}
      {/if}
    </div>

    <!-- Text und Detail -->
    <div class="order-1 lg:order-2">
      <p class="eyebrow mb-5 text-olive" {@attach reveal(fly, { y: 20, duration: 800 })}>Die Karte</p>
      <h2 class="display text-[clamp(44px,6vw,96px)]">
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Wo</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 90 })}>es</span></span>
        <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 180 })}>wächst.</span></span>
      </h2>
      <p class="mt-6 max-w-[440px] text-[17px] leading-relaxed text-ink-soft" {@attach reveal(blurUp, { delay: 200 })}>
        Neun Kräuter, neun Orte. Tippe auf einen Punkt und sieh, welches Kraut dort wächst.
      </p>

      <div class="relative mt-10 min-h-[200px]">
        {#key active}
          <div class="absolute inset-x-0 top-0 flex gap-6 rounded-[28px] border border-ink/15 bg-cream-2/60 p-5" in:blurUp={{ duration: 700, y: 16 }} out:fade={{ duration: 150 }}>
            <div class="h-36 w-28 shrink-0 overflow-hidden rounded-[56px_56px_20px_20px]" style="background:{current.tint}">
              {#if photo}<img src={photo} alt={current.name} class="h-full w-full object-cover" loading="lazy" />{/if}
            </div>
            <div class="min-w-0 py-1">
              <p class="eyebrow text-olive">{current.category}, Region {regionName}</p>
              <p class="display mt-2 text-[36px] leading-none">{current.name}</p>
              <p class="mt-2 text-[15px] text-ink-soft">{current.origin}, {current.altitude.toLocaleString('de-AT')} m</p>
              <button class="mt-4 inline-flex items-center gap-2 text-[15px] font-bold text-terra underline-offset-4 hover:underline" onclick={() => openProduct(active)}>
                Ansehen <span aria-hidden="true">→</span> <span class="font-normal text-ink-soft">{euro(current.price)}</span>
              </button>
            </div>
          </div>
        {/key}
      </div>
    </div>
  </div>
</section>
