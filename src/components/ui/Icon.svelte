<script>
  import { draw } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';

  /**
   * Linien-Illustrationen (64 x 64). Mit animate zeichnen sie sich selbst (draw).
   * @type {{ name: string, animate?: boolean, delay?: number, class?: string }}
   */
  let { name, animate = false, delay = 0, class: className = '' } = $props();

  /** @type {Record<string, string[]>} */
  const PATHS = {
    basket: ['M10 28 H54 L48 54 H16 Z', 'M20 28 C20 10 44 10 44 28', 'M14 38 H50', 'M16 46 H48', 'M26 28 L28 54', 'M38 28 L36 54'],
    frame: ['M8 14 H56 V50 H8 Z', 'M8 26 H56', 'M8 38 H56', 'M16 20 C18 17 22 17 24 20', 'M34 32 C36 29 40 29 42 32', 'M22 44 C24 41 28 41 30 44', 'M12 50 V58', 'M52 50 V58'],
    bowl: ['M8 32 H56 C54 46 44 54 32 54 C20 54 10 46 8 32 Z', 'M22 26 C24 20 30 20 32 26', 'M34 24 C36 16 44 16 44 24', 'M16 22 C18 16 22 14 26 16'],
    jar: ['M18 8 H46 V15 H18 Z', 'M20 15 V20 C14 22 12 26 12 32 V52 C12 55 14 57 17 57 H47 C50 57 52 55 52 52 V32 C52 26 50 22 44 20 V15', 'M18 32 H46 V46 H18 Z', 'M24 39 H40'],
    cup: ['M12 26 H48 V40 C48 50 40 56 30 56 C20 56 12 50 12 40 Z', 'M48 30 C58 30 58 44 48 44', 'M24 18 C20 14 28 10 24 6', 'M34 18 C30 14 38 10 34 6'],
    peaks: ['M4 52 L22 24 L32 38 L42 20 L60 52 Z', 'M16 33 L22 24 L27 31', 'M38 26 L42 20 L47 28', 'M52 12 A5 5 0 1 0 52 12.1']
  };
</script>

<svg viewBox="0 0 64 64" class={className} fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#each PATHS[name] ?? [] as d, i (i)}
    <path {d} in:draw|global={{ duration: animate ? 1100 : 0, delay: animate ? delay + i * 140 : 0, easing: cubicOut }} />
  {/each}
</svg>
