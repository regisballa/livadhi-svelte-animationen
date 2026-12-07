<script>
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { STATS } from '../../lib/data.js';
  import { inview, reveal } from '../../lib/scroll.js';
  import { blurUp } from '../../lib/transitions.js';

  // Ein Tween pro Zahl. Startet, sobald die Zahl sichtbar wird.
  const tweens = STATS.map(() => new Tween(0, { duration: 2200, easing: cubicOut }));

  /** @param {number} value @param {boolean} format */
  const show = (value, format) => (format ? Math.round(value).toLocaleString('de-AT') : String(Math.round(value)));

  /**
   * Linie wächst von links (eigene Mini-Transition für reveal).
   * @param {Element} node
   * @param {{ delay?: number }} params
   */
  function grow(node, { delay = 0 } = {}) {
    return { delay, duration: 1400, easing: cubicOut, css: (/** @type {number} */ t) => `transform: scaleX(${t}); transform-origin: left;` };
  }
</script>

<section class="mx-auto max-w-[1400px] px-5 py-[16vh] md:px-10">
  <div class="grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
    {#each STATS as stat, i (stat.label)}
      <div {@attach inview(() => (tweens[i].target = stat.value), 0.6)}>
        <div class="mb-6 h-px bg-ink" {@attach reveal(grow, { delay: i * 120 })}></div>
        <p class="display text-[clamp(56px,7vw,112px)] leading-none tabular-nums">
          {show(tweens[i].current, stat.format)}<span class="text-terra italic">{stat.suffix}</span>
        </p>
        <p class="mt-4 max-w-[220px] text-[16px] text-ink-soft" {@attach reveal(blurUp, { delay: 200 + i * 120 })}>{stat.label}</p>
      </div>
    {/each}
  </div>
</section>
