<script>
  import { draw, scale } from 'svelte/transition';
  import { cubicOut, backOut } from 'svelte/easing';
  import { buildSprig } from '../../lib/sprig.js';

  /**
   * Gezeichneter Kräuterzweig.
   * animate = true: Stängel zeichnen sich mit draw(), Blätter wachsen mit scale().
   * |global, damit die Animation auch läuft, wenn ein äußerer Block den Zweig einfügt.
   * Bei animate = false ist die Dauer 0 und alles ist sofort da.
   * @type {{ kind: string, seed?: string, animate?: boolean, delay?: number, class?: string, stroke?: string }}
   */
  let { kind, seed = kind, animate = false, delay = 0, class: className = '', stroke = 'var(--color-line)' } = $props();

  const shape = $derived(buildSprig(kind, seed));

  /**
   * Dauer und Verzögerung nur, wenn animiert wird. Sonst ist alles sofort da.
   * Wichtig: Auch die Verzögerung muss 0 sein. Mit Verzögerung zeigt Svelte
   * bis zum Start den ersten Frame (unsichtbar) und die Blätter würden nachträglich aufploppen.
   * @param {number} ms
   */
  const dur = (ms) => (animate ? ms : 0);
</script>

<svg viewBox="0 0 200 280" class={className} fill="none" aria-hidden="true">
  {#each shape.stems as stem, i (i)}
    <path d={stem.d} stroke={stroke} stroke-width={stem.w} stroke-linecap="round" in:draw|global={{ duration: dur(1200), delay: dur(delay + i * 250), easing: cubicOut }} />
  {/each}
  {#each shape.leaves as leaf, i (i)}
    <g transform={leaf.transform}>
      <g class="grow" in:scale|global={{ duration: dur(800), delay: dur(delay + 250 + leaf.t * 1000), start: 0, opacity: 0, easing: backOut }}>
        <path d={leaf.d} fill={leaf.fill} stroke={stroke} stroke-width="0.9" />
        {#if leaf.rib}<path d={leaf.rib} stroke={stroke} stroke-width="0.6" opacity="0.55" />{/if}
      </g>
    </g>
  {/each}
  {#each shape.blooms as bloom, i (i)}
    <!-- Drehung am äußeren g: Das CSS-transform der Transition würde sonst das transform-Attribut überschreiben -->
    <g transform="rotate({bloom.rot} {bloom.cx} {bloom.cy})">
      <ellipse
        class="pop"
        cx={bloom.cx}
        cy={bloom.cy}
        rx={bloom.rx}
        ry={bloom.ry}
        fill={bloom.fill}
        stroke={stroke}
        stroke-width="0.5"
        in:scale|global={{ duration: dur(600), delay: dur(delay + 900 + bloom.t * 700 + (i % 6) * 40), start: 0, easing: backOut }}
      />
    </g>
  {/each}
</svg>

<style>
  /* Blätter wachsen aus ihrer Basis (links Mitte), Blüten aus ihrer Mitte */
  .grow {
    transform-box: fill-box;
    transform-origin: 0% 50%;
  }
  .pop {
    transform-box: fill-box;
    transform-origin: 50% 50%;
  }
</style>
