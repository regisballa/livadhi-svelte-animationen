<script>
  import { fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import Icon from '../ui/Icon.svelte';
  import { STEPS } from '../../lib/data.js';
  import { scrollProgress, reveal } from '../../lib/scroll.js';
  import { maskUp } from '../../lib/transitions.js';

  /**
   * Horizontale Scroll-Sektion:
   * Die Sektion ist sehr hoch. Innen klebt (position: sticky) ein Bildschirm.
   * Der vertikale Scroll-Fortschritt verschiebt die Karten-Spur nach links.
   */
  let progress = $state(0);
  /** @type {HTMLElement | undefined} */
  let track = $state();
  /** @type {HTMLElement | undefined} */
  let viewport = $state();
  let distance = $state(0);

  // Wie weit muss die Spur wandern? (Breite der Spur minus sichtbare Breite)
  function measure() {
    if (track && viewport) distance = Math.max(0, track.scrollWidth - viewport.clientWidth);
  }

  $effect(() => {
    measure();
  });

  const active = $derived(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length * 0.999)));
  /** @type {Set<number>} */
  let seen = $state(new Set([0]));
  $effect(() => {
    if (!seen.has(active)) seen = new Set([...seen, active]);
  });
</script>

<svelte:window onresize={measure} />

<section id="herkunft" class="relative bg-cream-2" style="height: {STEPS.length * 85 + 40}vh" {@attach scrollProgress((p) => (progress = p), 'sticky')}>
  <div class="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden" bind:this={viewport}>
    <div class="mx-auto mb-10 flex w-full max-w-[1400px] items-end justify-between gap-6 px-5 md:px-10">
      <div>
        <p class="eyebrow mb-4 text-olive">Vom Hang in die Tasse</p>
        <h2 class="display text-[clamp(44px,6vw,96px)]">
          <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Fünf</span></span>
          <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 90 })}>langsame</span></span>
          <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 180 })}>Schritte.</span></span>
        </h2>
      </div>
      <!-- Zähler: neue Zahl fliegt von unten herein -->
      <div class="hidden items-baseline gap-2 md:flex">
        <span class="relative block h-[64px] w-[72px] overflow-hidden">
          {#key active}
            <span class="display absolute inset-0 text-[64px] leading-none" in:fly={{ y: 64, duration: 700, easing: quintOut }} out:fly={{ y: -64, duration: 700, easing: quintOut }}>{STEPS[active].no}</span>
          {/key}
        </span>
        <span class="text-[15px] text-ink-soft">/ 0{STEPS.length}</span>
      </div>
    </div>

    <div class="relative">
      <!-- Linie, die sich mit dem Scrollen zeichnet (stroke-dashoffset) -->
      <svg class="pointer-events-none absolute top-[38%] left-0 h-24 w-full" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 C120 10 220 90 340 50 S560 10 680 50 S880 90 1000 40" fill="none" stroke="var(--color-olive)" stroke-width="1.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset={1 - progress} vector-effect="non-scaling-stroke" />
      </svg>

      <ol bind:this={track} class="relative flex w-max gap-6 px-5 will-change-transform md:gap-10 md:px-10" style="transform: translate3d({-progress * distance}px, 0, 0)">
        {#each STEPS as step, i (step.no)}
          <li
            class={[
              'flex w-[78vw] max-w-[460px] flex-col rounded-[32px] border p-8 transition-[background-color,border-color,transform] duration-700 md:w-[38vw] md:p-10',
              i === active ? 'border-ink bg-cream' : 'border-ink/15 bg-cream-2'
            ]}
            style="transform: translateY({i === active ? -12 : 0}px)"
          >
            <div class="flex items-start justify-between">
              <span class="display text-[72px] leading-none text-terra">{step.no}</span>
              <span class="h-16 w-16 text-ink">
                {#if seen.has(i)}
                  <Icon name={step.icon} animate class="h-full w-full" />
                {/if}
              </span>
            </div>
            <h3 class="display mt-10 text-[44px] leading-none">{step.title}</h3>
            <p class="mt-4 text-[16px] leading-relaxed text-ink-soft">{step.text}</p>
            <p class="mt-auto pt-8 text-[13px] font-semibold tracking-[0.1em] uppercase">{step.meta}</p>
          </li>
        {/each}
      </ol>
    </div>

    <!-- Fortschritt -->
    <div class="mx-auto mt-12 w-full max-w-[1400px] px-5 md:px-10">
      <div class="h-px w-full bg-ink/15">
        <div class="h-px origin-left bg-ink" style="transform: scaleX({progress})"></div>
      </div>
    </div>
  </div>
</section>
