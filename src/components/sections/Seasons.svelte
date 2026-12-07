<script>
  import { crossfade, scale, fade, fly } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut, backOut } from 'svelte/easing';
  import { Spring } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import { SEASONS } from '../../lib/data.js';
  import { shop, product, openProduct } from '../../lib/shop.svelte.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';
  import { reveal } from '../../lib/scroll.js';

  // Start bei der aktuellen Jahreszeit (Monat 0 = Jänner)
  const month = new Date().getMonth();
  const NOW = month >= 2 && month <= 4 ? 0 : month >= 5 && month <= 7 ? 1 : month >= 8 && month <= 10 ? 2 : 3;

  let index = $state(NOW);
  const season = $derived(SEASONS[index]);

  // Zeiger der Jahresuhr: Feder mit leichtem Nachschwingen
  const angle = new Spring(SEASONS[NOW].angle, { stiffness: 0.06, damping: 0.45 });

  /**
   * Punkt auf einem Kreis. 0° = oben, im Uhrzeigersinn.
   * @param {number} deg
   * @param {number} r
   */
  const at = (deg, r) => {
    const rad = (deg * Math.PI) / 180;
    return `${(200 + r * Math.sin(rad)).toFixed(2)} ${(200 - r * Math.cos(rad)).toFixed(2)}`;
  };

  /** Ring-Segment für eine Jahreszeit (klickbar) */
  /** @param {number} center */
  const sector = (center) =>
    `M${at(center - 45, 192)} A192 192 0 0 1 ${at(center + 45, 192)} L${at(center + 45, 150)} A150 150 0 0 0 ${at(center - 45, 150)} Z`;

  /** @param {KeyboardEvent} event */
  function onTabKey(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = (index + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
    select(next);
    /** @type {HTMLElement | null} */ (document.querySelector(`[data-season="${next}"]`))?.focus();
  }

  /** @param {number} i */
  function select(i) {
    // Immer im Uhrzeigersinn weiterdrehen
    const target = SEASONS[i].angle;
    let next = target;
    while (next < angle.target - 1) next += 360;
    angle.target = next;
    index = i;
  }

  const [sendTab, receiveTab] = crossfade({ duration: 550, easing: quintOut });

  const MONTHS = ['Jän', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
</script>

<section id="ernte" class="mx-auto max-w-[1400px] px-5 py-[14vh] md:px-10">
  <div class="mb-14">
    <p class="eyebrow mb-4 text-olive" {@attach reveal(fly, { y: 20 })}>Erntekalender</p>
    <h2 class="display text-[clamp(44px,6vw,96px)]">
      <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Jede</span></span>
      <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 90 })}>Zeit</span></span>
      <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 180 })}>hat ihr Kraut.</span></span>
    </h2>
  </div>

  <div class="grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
    <!-- Jahresuhr -->
    <div class="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg viewBox="0 0 400 400" class="h-full w-full overflow-visible">
        <!-- Klickbare Ring-Segmente: eine Jahreszeit pro Viertel -->
        {#each SEASONS as s, i (s.id)}
          <path
            d={sector(s.angle)}
            role="button"
            tabindex="-1"
            aria-label={s.name}
            class={['cursor-pointer outline-none transition-[fill] duration-500', index === i ? 'fill-clay/30' : 'fill-transparent hover:fill-ink/[0.06]']}
            onclick={() => select(i)}
            onkeydown={(e) => e.key === 'Enter' && select(i)}
          />
        {/each}
        <circle cx="200" cy="200" r="190" fill="none" stroke="var(--color-ink)" stroke-opacity="0.15" pointer-events="none" />
        <circle cx="200" cy="200" r="150" fill="var(--color-cream-2)" pointer-events="none" />
        <!-- April steht oben (0°), Juli rechts, Oktober unten, Jänner links -->
        {#each MONTHS as month, i (month)}
          {@const deg = (i - 3) * 30}
          {@const rad = ((deg - 90) * Math.PI) / 180}
          <line x1="200" y1="12" x2="200" y2="24" stroke="var(--color-ink)" stroke-opacity="0.35" transform="rotate({deg + 15} 200 200)" />
          <text x={200 + 168 * Math.cos(rad)} y={204 + 168 * Math.sin(rad)} text-anchor="middle" class="fill-ink text-[11px] font-semibold opacity-60">{month}</text>
        {/each}
        <!-- Zeiger dreht sich mit der Feder -->
        <circle cx="200" cy="200" r="62" fill="none" stroke="var(--color-ink)" stroke-opacity="0.2" stroke-dasharray="2 5" />
        <!-- Zeiger beginnt außerhalb der Mitte, damit der Name lesbar bleibt -->
        <g transform="rotate({angle.current} 200 200)">
          <path d="M200 138 L200 92" stroke="var(--color-ink)" stroke-width="1.5" />
          <circle cx="200" cy="80" r="12" fill="var(--color-honey)" stroke="var(--color-cream)" stroke-width="3" />
        </g>
      </svg>
      <div class="pointer-events-none absolute inset-[30%] grid place-items-center">
        {#key season.id}
          <span class="display text-center text-[clamp(28px,3.2vw,40px)] italic" in:blurUp={{ duration: 700 }} out:fade={{ duration: 150 }}>{season.name}</span>
        {/key}
      </div>
    </div>

    <div>
      <div class="mb-10 flex flex-wrap gap-1" role="tablist" aria-label="Jahreszeit" tabindex="-1" onkeydown={onTabKey}>
        {#each SEASONS as s, i (s.id)}
          <button class="relative rounded-full px-5 py-2.5 text-[15px] font-semibold" role="tab" data-season={i} tabindex={index === i ? 0 : -1} aria-selected={index === i} onclick={() => select(i)}>
            {#if index === i}
              <span class="absolute inset-0 rounded-full bg-ink" in:receiveTab={{ key: 'season' }} out:sendTab={{ key: 'season' }}></span>
            {/if}
            <span class={['relative flex items-center gap-2 transition-colors duration-500', index === i ? 'text-cream' : '']}>
              {s.name}
              {#if i === NOW}
                <span class="relative flex h-2 w-2" title="Aktuelle Jahreszeit">
                  <span class="absolute inset-0 animate-ping rounded-full bg-honey opacity-70"></span>
                  <span class="relative h-2 w-2 rounded-full bg-honey"></span>
                </span>
              {/if}
            </span>
          </button>
        {/each}
      </div>

      <div class="relative min-h-[150px]">
        {#key season.id}
          <div class="absolute inset-x-0 top-0" in:blurUp={{ duration: 800, delay: 150 }} out:fade={{ duration: 200 }}>
            <p class="eyebrow text-olive">{season.months}</p>
            <p class="display mt-3 text-[clamp(26px,2.6vw,36px)] leading-[1.15]">{season.text}</p>
          </div>
        {/key}
      </div>

      <!-- Kräuter-Chips: Gleiche Kräuter bleiben und gleiten (flip), neue wachsen herein -->
      <ul class="relative mt-10 flex flex-wrap gap-3">
        {#each season.herbs as id (id)}
          {@const p = product(id)}
          <li animate:flip={{ duration: 650, easing: quintOut }} in:scale={{ start: 0.6, duration: 600, delay: 200, easing: backOut }} out:scale={{ start: 0.6, duration: 250 }}>
            <button class="flex items-center gap-3 rounded-full border border-ink/20 bg-cream py-1.5 pr-5 pl-1.5 transition-colors hover:border-ink" onclick={() => openProduct(id)}>
              <span class="h-10 w-10 overflow-hidden rounded-full" style="background:{p.tint}"><Sprig kind={p.kind} seed={p.id} class="h-full w-full" /></span>
              <span class="text-[15px] font-semibold">{p.name}</span>
            </button>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>
