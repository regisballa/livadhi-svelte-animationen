<script>
  import { onMount } from 'svelte';
  import { Spring } from 'svelte/motion';

  /**
   * Laufband. Die Bewegung selbst ist eine CSS-Animation.
   * Zusätzlich neigt sich das Band je nach Scroll-Geschwindigkeit (Spring aus svelte/motion).
   */
  const ITEMS = ['Wild gesammelt', 'Im Schatten getrocknet', 'Ohne Plastik', 'Von Hand sortiert', 'Aus 38 Familien', 'Höhe 1.800 m'];

  const skew = new Spring(0, { stiffness: 0.08, damping: 0.4 });
  let onScreen = $state(false);
  /** @type {HTMLElement | undefined} */
  let band = $state();

  onMount(() => {
    let last = scrollY;
    let frame = 0;
    const loop = () => {
      const velocity = scrollY - last;
      last = scrollY;
      skew.target = Math.max(-8, Math.min(8, velocity * 0.25));
      frame = requestAnimationFrame(loop);
    };
    // Nur rechnen, wenn das Band sichtbar ist (spart Leistung)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (onScreen) {
        last = scrollY;
        frame = requestAnimationFrame(loop);
      }
    });
    if (band) observer.observe(band);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  });
</script>

<div bind:this={band} class="relative overflow-hidden border-y border-ink/15 bg-olive-deep py-6 text-cream" aria-label="Unsere Grundsätze">
  <!-- Feiner Glanz oben und unten -->
  <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream/25 to-transparent"></div>
  <div style="transform: skewX({skew.current}deg)">
    <div class="marquee-track flex w-max animate-[marquee_38s_linear_infinite] items-center" style="animation-play-state: {onScreen ? 'running' : 'paused'}">
      {#each [0, 1] as copy (copy)}
        <ul class="flex items-center" aria-hidden={copy === 1}>
          {#each ITEMS as item (item)}
            <li class="flex items-center gap-10 pr-10">
              <span class="display text-[clamp(30px,4vw,54px)] whitespace-nowrap">{item}</span>
              <svg viewBox="0 0 24 24" class="h-6 w-6 text-clay" fill="currentColor" aria-hidden="true"><path d="M12 2 C13 9 15 11 22 12 C15 13 13 15 12 22 C11 15 9 13 2 12 C9 11 11 9 12 2Z" /></svg>
            </li>
          {/each}
        </ul>
      {/each}
    </div>
  </div>
</div>
